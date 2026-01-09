import { spawn } from "child_process";
import { join } from "path";

const FEDERATION_PORT = 4000;

let federationProcess: any = null;

export async function startFederationServer(): Promise<boolean> {
  return new Promise((resolve) => {
    console.log("🚀 Iniciando Apollo Router (Federation)...");

    // Iniciar todos os subgraphs primeiro
    const subgraphProcesses = [
      spawn("npm", ["run", "federation:customers"], {
        cwd: join(__dirname, "../../.."),
        stdio: "pipe",
      }),
      spawn("npm", ["run", "federation:products"], {
        cwd: join(__dirname, "../../.."),
        stdio: "pipe",
      }),
      spawn("npm", ["run", "federation:services"], {
        cwd: join(__dirname, "../../.."),
        stdio: "pipe",
      }),
      spawn("npm", ["run", "federation:offers"], {
        cwd: join(__dirname, "../../.."),
        stdio: "pipe",
      }),
      spawn("npm", ["run", "federation:categories"], {
        cwd: join(__dirname, "../../.."),
        stdio: "pipe",
      }),
    ];

    // Aguardar subgraphs estarem prontos
    setTimeout(() => {
      console.log("📡 Subgraphs iniciados, iniciando Apollo Router...");

      // Iniciar Apollo Router
      federationProcess = spawn("npm", ["run", "federation:router"], {
        cwd: join(__dirname, "../../.."),
        stdio: "pipe",
      });

      federationProcess.stdout?.on("data", (data: Buffer) => {
        const output = data.toString();
        if (
          output.includes("Apollo Router started") ||
          output.includes("listening")
        ) {
          console.log("✅ Apollo Router iniciado com sucesso!");
          resolve(true);
        }
      });

      federationProcess.stderr?.on("data", (data: Buffer) => {
        console.error("Router Error:", data.toString());
      });

      federationProcess.on("close", (code: number) => {
        console.log(`Apollo Router process exited with code ${code}`);
        resolve(false);
      });

      // Timeout de segurança
      setTimeout(() => {
        console.log("✅ Apollo Router assumido como iniciado (timeout)");
        resolve(true);
      }, 10000);
    }, 15000); // Aguardar 15 segundos para subgraphs
  });
}

export async function stopFederationServer(): Promise<void> {
  return new Promise((resolve) => {
    console.log("🛑 Parando Apollo Router...");

    if (federationProcess) {
      federationProcess.kill("SIGTERM");
      federationProcess = null;
    }

    // Parar todos os processos Go
    const killProcess = spawn("pkill", ["-f", "server.go"], { stdio: "pipe" });
    killProcess.on("close", () => {
      console.log("✅ Apollo Router e subgraphs parados");
      resolve();
    });
  });
}

export function getFederationPort(): number {
  return FEDERATION_PORT;
}
