import { spawn, ChildProcess } from "child_process";
import chalk from "chalk";
import { benchmarkOptions, getBenchmarkByName } from "./benchmark-config";

interface ServerProcess {
  name: string;
  process: ChildProcess;
  port: number;
  type: "graphql" | "rest";
}

class ServerManager {
  private servers: Map<string, ServerProcess> = new Map();
  private isShuttingDown = false;

  constructor() {
    // Graceful shutdown handlers
    process.on("SIGINT", () => this.shutdown());
    process.on("SIGTERM", () => this.shutdown());
    process.on("exit", () => this.shutdown());
  }

  async startServer(serverName: string): Promise<boolean> {
    const option = getBenchmarkByName(serverName);
    if (!option) {
      console.log(chalk.red(`❌ Servidor não encontrado: ${serverName}`));
      return false;
    }

    if (this.servers.has(serverName)) {
      console.log(chalk.yellow(`⚠️  Servidor ${serverName} já está rodando`));
      return true;
    }

    console.log(
      chalk.cyan(`🚀 Iniciando ${serverName} na porta ${option.port}...`)
    );

    try {
      const serverFile = this.getServerFileName(option);
      let childProcess: ChildProcess;

      if (option.name === "Gqlgen" || option.name === "Gqlgen Persisted") {
        // Para gqlgen, executar o binário Go diretamente
        const path = require("path");
        // Se estamos no diretório node/, voltar para a raiz
        const currentDir = process.cwd();
        const isInNodeDir = currentDir.endsWith("/node");
        const rootDir = isInNodeDir
          ? path.resolve(currentDir, "..")
          : currentDir;
        const benchmarkPath = path.resolve(rootDir, "golang/graphql/benchmark");
        childProcess = spawn(benchmarkPath, [], {
          stdio: "pipe",
          detached: false,
          cwd: rootDir,
          env: { ...process.env, PORT: option.port.toString() },
        });
      } else if (option.name === "Gin REST") {
        // Para Gin REST, executar com go run
        const path = require("path");
        const currentDir = process.cwd();
        const isInNodeDir = currentDir.endsWith("/node");
        const rootDir = isInNodeDir
          ? path.resolve(currentDir, "..")
          : currentDir;
        childProcess = spawn("go", ["run", "main.go"], {
          stdio: "pipe",
          detached: false,
          cwd: path.resolve(rootDir, "golang/rest"),
          env: { ...process.env, REST_PORT: option.port.toString() },
        });
      } else if (option.name === "Apollo Router") {
        // Para Apollo Router, usar o servidor apollo-router
        childProcess = spawn(
          "tsx",
          ["watch", "./src/servers/server-apollo-router.ts"],
          {
            stdio: "pipe",
            detached: false,
          }
        );
      } else if (option.name === "WunderGraph") {
        // Para WunderGraph, usar o comando npm
        childProcess = spawn("npm", ["run", "federation:wundergraph"], {
          stdio: "pipe",
          detached: false,
          cwd: process.cwd().replace("/node", ""), // Voltar para a raiz do projeto
        });
      } else if (option.name === "Pylon GraphQL") {
        // Pylon não deve ser iniciado automaticamente - apenas consumir
        // O servidor Pylon deve ser iniciado manualmente antes do benchmark
        console.log(
          chalk.yellow(
            `⚠️  Pylon GraphQL não será iniciado automaticamente. Certifique-se de que está rodando na porta ${option.port}`
          )
        );
        return true; // Retorna true mas não inicia o servidor
      } else if (
        option.name.includes("Bun") ||
        option.name.includes("Elysia") ||
        option.name === "Apollo TypeGraphQL Bun" ||
        option.name === "Nest GraphQL Bun" ||
        option.name === "Apollo Bun" ||
        option.name === "Hono REST" ||
        option.name === "Hono GraphQL"
      ) {
        // Para servidores Bun (incluindo Elysia, Hono), usar bun run
        childProcess = spawn("bun", ["run", `./src/servers/${serverFile}`], {
          stdio: "pipe",
          detached: false,
        });
      } else {
        // Para outros servidores, usar tsx
        childProcess = spawn("tsx", ["watch", `./src/servers/${serverFile}`], {
          stdio: "pipe",
          detached: false,
        });
      }

      const serverProcess: ServerProcess = {
        name: serverName,
        process: childProcess,
        port: option.port,
        type: option.type,
      };

      this.servers.set(serverName, serverProcess);

      // Handle process output
      childProcess.stdout?.on("data", (data) => {
        const output = data.toString().trim();
        if (
          output.includes("running on") ||
          output.includes("rodando em") ||
          output.includes("connect to")
        ) {
          console.log(chalk.green(`✅ ${serverName} iniciado com sucesso!`));
        }
      });

      childProcess.stderr?.on("data", (data) => {
        const error = data.toString().trim();
        if (error && !error.includes("warn")) {
          console.log(chalk.red(`❌ Erro no ${serverName}:`, error));
        }
      });

      childProcess.on("exit", (code) => {
        if (!this.isShuttingDown) {
          console.log(
            chalk.red(
              `❌ ${serverName} parou inesperadamente (código: ${code})`
            )
          );
          this.servers.delete(serverName);
        }
      });

      // Wait a bit for the server to start
      await this.waitForServer(option.port, 5000);

      return true;
    } catch (error) {
      console.log(chalk.red(`❌ Erro ao iniciar ${serverName}:`, error));
      return false;
    }
  }

  async startMultipleServers(serverNames: string[]): Promise<boolean[]> {
    console.log(chalk.bold.blue("\n🚀 Iniciando servidores..."));

    const results = await Promise.allSettled(
      serverNames.map((name) => this.startServer(name))
    );

    const success = results.map((result, index) => {
      const serverName = serverNames[index];
      if (result.status === "fulfilled" && result.value) {
        return true;
      } else {
        console.log(chalk.red(`❌ Falha ao iniciar ${serverName}`));
        return false;
      }
    });

    const successCount = success.filter(Boolean).length;
    console.log(
      chalk.green(
        `\n✅ ${successCount}/${serverNames.length} servidores iniciados com sucesso!`
      )
    );

    return success;
  }

  async stopServer(serverName: string): Promise<boolean> {
    const server = this.servers.get(serverName);
    if (!server) {
      console.log(chalk.yellow(`⚠️  Servidor ${serverName} não está rodando`));
      return false;
    }

    console.log(chalk.cyan(`🛑 Parando ${serverName}...`));

    try {
      server.process.kill("SIGTERM");
      this.servers.delete(serverName);
      console.log(chalk.green(`✅ ${serverName} parado com sucesso!`));
      return true;
    } catch (error) {
      console.log(chalk.red(`❌ Erro ao parar ${serverName}:`, error));
      return false;
    }
  }

  async stopAllServers(): Promise<void> {
    if (this.servers.size === 0) {
      return;
    }

    console.log(chalk.cyan("\n🛑 Parando todos os servidores..."));

    const stopPromises = Array.from(this.servers.keys()).map((name) =>
      this.stopServer(name)
    );

    await Promise.allSettled(stopPromises);
    this.servers.clear();
  }

  getRunningServers(): string[] {
    return Array.from(this.servers.keys());
  }

  isServerRunning(serverName: string): boolean {
    return this.servers.has(serverName);
  }

  private getServerFileName(option: any): string {
    const nameMap: Record<string, string> = {
      Apollo: "server-apollo.ts",
      "Yoga Normal": "server.ts",
      "Yoga JIT": "server-yoga-jit.ts",
      "Yoga Cache": "server-yoga-cache.ts",
      "Yoga Persisted": "server-yoga-persisted.ts",
      "Yoga JIT Cache": "server-yoga-jit-cache.ts",
      "Yoga + Fastify": "server-yoga-fastify.ts",
      "Yoga + uWebSockets": "server-yoga-uws.ts",
      Gqlgen: "gqlgen", // Executável Go
      "Gqlgen Persisted": "gqlgen", // Executável Go
      "Yoga Bun": "server-yoga-bun.ts",
      "Yoga Bun JIT": "server-yoga-bun-jit.ts",
      "Yoga Bun Persisted": "server-yoga-bun-persisted.ts",
      "Yoga Bun JIT + Persisted": "server-yoga-bun-jit-persisted.ts",
      "Yoga Node JIT + Persisted": "server-yoga-node-jit-persisted.ts",
      "Express Normal": "server-express.ts",
      "Express Otimizado": "server-express-optimized.ts",
      "Express Super Otimizado": "server-express-truly-optimized.ts",
      "HTTP Nativo": "server-http-native.ts",
      Fastify: "server-fastify.ts",
      "Gin REST": "main.go", // Arquivo Go
      "Elysia REST": "server-elysia-rest.ts",
      "Elysia Yoga": "server-elysia-yoga-bun.ts",
      "Elysia Yoga JIT": "server-elysia-yoga-jit-bun.ts",
      "Elysia Yoga Persisted": "server-elysia-yoga-persisted-bun.ts",
      "Elysia Yoga JIT + Persisted": "server-elysia-yoga-jit-persisted-bun.ts",
      "Elysia Yoga Super Otimizado":
        "server-elysia-yoga-super-optimized-bun.ts",
      "Elysia Apollo": "server-elysia-apollo-bun.ts",
      "Elysia Apollo APQ": "server-elysia-apollo-apq-bun.ts",
      "Elysia Apollo No AOT": "server-elysia-apollo-no-aot-bun.ts",
      "Apollo TypeGraphQL Node": "server-apollo-typegraphql-node.ts",
      "Nest GraphQL Node": "server-nest-graphql-node.ts",
      "Apollo TypeGraphQL Bun": "server-apollo-typegraphql-bun.ts",
      "Nest GraphQL Bun": "server-nest-graphql-bun.ts",
      "Elysia Custom Apollo": "server-apollo-bun.ts",
      "Hono REST": "server-hono-rest.ts",
      "Hono GraphQL": "server-hono-graphql.ts",
      "Pylon GraphQL": "server-pylon-graphql-bun.ts",
    };

    return (
      nameMap[option.name] ||
      `server-${option.name.toLowerCase().replace(/\s+/g, "-")}.ts`
    );
  }

  private async waitForServer(port: number, timeout: number): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        const response = await fetch(`http://localhost:${port}/health`);
        if (response.ok) {
          return true;
        }
      } catch (error) {
        // Server not ready yet, continue waiting
      }

      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    return false;
  }

  private async shutdown(): Promise<void> {
    if (this.isShuttingDown) return;

    this.isShuttingDown = true;
    console.log(chalk.yellow("\n🛑 Encerrando servidores..."));

    await this.stopAllServers();
    process.exit(0);
  }
}

export const serverManager = new ServerManager();
