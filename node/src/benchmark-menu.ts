#!/usr/bin/env node

import inquirer from "inquirer";
import chalk from "chalk";
import {
  benchmarkOptions,
  benchmarkPresets,
  getBenchmarkChoices,
  getBenchmarkByName,
  BenchmarkOption,
} from "./benchmark-config";
import * as benchmarkFunctions from "./benchmarks/benchmark";
import { serverManager } from "./server-manager";
import { BenchmarkConfig as UtilsBenchmarkConfig } from "./benchmark-utils";
import {
  runK6Benchmark,
  displayK6Results,
  K6Result,
} from "./benchmarks/k6-utils";

interface BenchmarkConfig {
  connections: number;
  duration: number;
  pipelining: number;
  selectedServers: string[];
}

async function showWelcome() {
  console.log(chalk.bold.blue("🚀 BENCHMARK GRAPHQL vs REST"));
  console.log(chalk.blue("=".repeat(50)));
  console.log(
    chalk.white("Escolha os servidores e configurações para benchmark")
  );
  console.log("");
}

async function selectBenchmarkType(): Promise<string> {
  const { benchmarkType } = await inquirer.prompt([
    {
      type: "list",
      name: "benchmarkType",
      message: "Qual tipo de benchmark você quer executar?",
      choices: [
        {
          name: "🎯 Benchmark Individual (escolher servidores)",
          value: "individual",
        },
        {
          name: "📊 Benchmark Completo (todos os servidores)",
          value: "complete",
        },
        {
          name: "⚡ Benchmark Medium (10k usuários - tempo total)",
          value: "medium",
        },
        {
          name: "🔧 Presets (grupos pré-definidos)",
          value: "presets",
        },
        {
          name: "🚀 Artillery (teste de carga avançado)",
          value: "artillery",
        },
        {
          name: "⚡ Artillery Quick (15s, 5000 req/s)",
          value: "artillery-quick",
        },
        {
          name: "🚀 K6 (teste de carga moderno)",
          value: "k6",
        },
        {
          name: "⚡ Elysia Comparison (REST vs GraphQL)",
          value: "elysia-comparison",
        },
        {
          name: "⚡ Node vs Bun Comparison (50k/250k requests)",
          value: "node-bun-comparison",
        },
      ],
    },
  ]);

  return benchmarkType;
}

async function selectPreset(): Promise<string[]> {
  const { preset } = await inquirer.prompt([
    {
      type: "list",
      name: "preset",
      message: "Escolha um preset:",
      choices: [
        { name: "📦 Todos os servidores", value: "all" },
        { name: "🔵 Apenas GraphQL", value: "graphql" },
        { name: "🔴 Apenas REST", value: "rest" },
        { name: "⚡ Servidores mais rápidos", value: "fast" },
        { name: "🚀 Servidores otimizados", value: "optimized" },
        { name: "🥟 Apenas servidores Bun", value: "bun" },
        { name: "💾 Servidores com Persisted Queries", value: "persisted" },
        {
          name: "🔄 GraphQL estilo REST (5 requisições)",
          value: "graphqlLikeRest",
        },
      ],
    },
  ]);

  switch (preset) {
    case "all":
      return benchmarkOptions.map((opt) => opt.name);
    case "graphql":
      return benchmarkOptions
        .filter((opt) => opt.type === "graphql")
        .map((opt) => opt.name);
    case "rest":
      return benchmarkOptions
        .filter((opt) => opt.type === "rest")
        .map((opt) => opt.name);
    case "fast":
      return ["HTTP Nativo", "Yoga JIT", "Yoga Bun", "Yoga Bun JIT", "Fastify"];
    case "optimized":
      return [
        "Yoga JIT",
        "Yoga Cache",
        "Yoga JIT Cache",
        "Yoga Bun JIT",
        "Yoga Bun JIT + Persisted",
        "Express Otimizado",
        "Express Super Otimizado",
      ];
    case "bun":
      return [
        "Yoga Bun",
        "Yoga Bun JIT",
        "Yoga Bun Persisted",
        "Yoga Bun JIT + Persisted",
      ];
    case "persisted":
      return [
        "Yoga Persisted",
        "Gqlgen Persisted",
        "Yoga Bun Persisted",
        "Yoga Bun JIT + Persisted",
        "Yoga Node JIT + Persisted",
      ];
    case "graphqlLikeRest":
      return benchmarkOptions
        .filter((opt) => opt.category === "GraphQL-REST")
        .map((opt) => opt.name);
    default:
      return [];
  }
}

async function selectIndividualServers(): Promise<string[]> {
  const choices = getBenchmarkChoices();

  const { selectedServers } = await inquirer.prompt([
    {
      type: "checkbox",
      name: "selectedServers",
      message: "Selecione os servidores para benchmark:",
      choices: choices,
      validate(answer: string[]) {
        if (answer.length < 1) {
          return "Você deve escolher pelo menos um servidor.";
        }
        return true;
      },
    } as any,
  ]);

  return selectedServers;
}

async function getBenchmarkConfiguration(): Promise<BenchmarkConfig> {
  const { connections, duration, pipelining } = await inquirer.prompt([
    {
      type: "input",
      name: "connections",
      message: "Quantas conexões simultâneas?",
      default: 10,
      validate(value: string) {
        const num = parseFloat(value);
        return (
          (!isNaN(num) && num > 0) ||
          "Por favor, digite um número válido maior que 0"
        );
      },
      filter: (value: string) => parseInt(value),
    },
    {
      type: "input",
      name: "duration",
      message: "Duração do teste (segundos)?",
      default: 10,
      validate(value: string) {
        const num = parseFloat(value);
        return (
          (!isNaN(num) && num > 0) ||
          "Por favor, digite um número válido maior que 0"
        );
      },
      filter: (value: string) => parseInt(value),
    },
    {
      type: "input",
      name: "pipelining",
      message: "Quantos pipelines?",
      default: 1,
      validate(value: string) {
        const num = parseFloat(value);
        return (
          (!isNaN(num) && num >= 1) ||
          "Por favor, digite um número válido maior ou igual a 1"
        );
      },
      filter: (value: string) => parseInt(value),
    },
  ] as any);

  return { connections, duration, pipelining, selectedServers: [] };
}

async function runIndividualBenchmark(
  config: BenchmarkConfig,
  selectedServers: string[]
) {
  console.log(chalk.bold.green("\n🚀 Iniciando benchmarks individuais..."));
  console.log(
    chalk.blue(
      `📊 Configuração: ${config.connections} conexões, ${config.duration}s, ${config.pipelining} pipelines`
    )
  );
  console.log(
    chalk.yellow(`🎯 Servidores selecionados: ${selectedServers.join(", ")}`)
  );
  console.log("");

  // Iniciar servidores automaticamente
  console.log(chalk.cyan("🔧 Iniciando servidores necessários..."));
  const startResults = await serverManager.startMultipleServers(
    selectedServers
  );

  // Aguardar um pouco para os servidores estabilizarem
  console.log(chalk.blue("⏳ Aguardando servidores estabilizarem..."));
  await new Promise((resolve) => setTimeout(resolve, 3000));

  const results: any[] = [];

  for (const serverName of selectedServers) {
    const option = getBenchmarkByName(serverName);
    if (!option) {
      console.log(chalk.red(`❌ Servidor não encontrado: ${serverName}`));
      continue;
    }

    console.log(chalk.cyan(`🔄 Testando ${option.name}...`));

    try {
      // Criar configuração para a função de benchmark
      const benchmarkConfig: UtilsBenchmarkConfig = {
        url: `http://localhost:${option.port}${
          option.type === "graphql" &&
          !option.name.includes("Router") &&
          !option.name.includes("WunderGraph")
            ? "/graphql"
            : ""
        }`,
        connections: config.connections,
        duration: config.duration,
        pipelining: config.pipelining,
      };

      // @ts-ignore - Dynamic function call
      const result = await benchmarkFunctions[
        option.function as keyof typeof benchmarkFunctions
      ](benchmarkConfig);
      results.push(result);
      console.log(chalk.green(`✅ ${option.name} concluído`));
    } catch (error) {
      console.log(chalk.red(`❌ Erro no ${option.name}:`, error));
    }
  }

  if (results.length > 0) {
    console.log(chalk.bold.blue("\n📊 RESULTADOS DOS BENCHMARKS"));
    console.log("=".repeat(80));

    results.forEach((result) => {
      console.log(`\n🏆 ${result.name.toUpperCase()}`);
      console.log("-".repeat(40));
      console.log(`📈 REQUESTS: ${result.requests.average.toFixed(2)} req/s`);
      console.log(
        `⚡ THROUGHPUT: ${(result.throughput.average / 1024 / 1024).toFixed(
          2
        )} MB/s`
      );
      console.log(`⏱️  LATENCY: ${result.latency.average.toFixed(2)} ms`);
      console.log(`❌ ERROS: ${result.errors}`);
    });
  }

  // Perguntar se quer manter os servidores rodando
  const { keepServers } = await inquirer.prompt([
    {
      type: "confirm",
      name: "keepServers",
      message: "Manter os servidores rodando?",
      default: false,
    },
  ]);

  if (!keepServers) {
    console.log(chalk.cyan("🛑 Parando servidores..."));
    await serverManager.stopAllServers();
  } else {
    console.log(chalk.green("✅ Servidores mantidos rodando"));
    console.log(chalk.blue("💡 Use Ctrl+C para parar todos os servidores"));
  }
}

async function runCompleteBenchmark() {
  console.log(chalk.bold.green("\n🚀 Iniciando benchmark completo..."));
  console.log(chalk.yellow("Executando todos os servidores disponíveis"));

  // Iniciar todos os servidores
  const allServerNames = benchmarkOptions.map((opt) => opt.name);
  console.log(chalk.cyan("🔧 Iniciando todos os servidores..."));
  await serverManager.startMultipleServers(allServerNames);

  // Aguardar servidores estabilizarem
  console.log(chalk.blue("⏳ Aguardando servidores estabilizarem..."));
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // Importar e executar o benchmark completo
  const benchmarkModule = await import("./benchmarks/benchmark");
  if (benchmarkModule.main) {
    await benchmarkModule.main();
  } else {
    console.log(chalk.red("❌ Função main não encontrada no benchmark"));
  }

  // Perguntar se quer manter os servidores rodando
  const { keepServers } = await inquirer.prompt([
    {
      type: "confirm",
      name: "keepServers",
      message: "Manter os servidores rodando?",
      default: false,
    },
  ]);

  if (!keepServers) {
    console.log(chalk.cyan("🛑 Parando servidores..."));
    await serverManager.stopAllServers();
  } else {
    console.log(chalk.green("✅ Servidores mantidos rodando"));
    console.log(chalk.blue("💡 Use Ctrl+C para parar todos os servidores"));
  }
}

async function runMediumBenchmark() {
  console.log(chalk.bold.green("\n🚀 Iniciando benchmark medium..."));
  console.log(chalk.yellow("Testando tempo total para processar usuários"));

  // Importar e executar o benchmark medium (que agora tem o menu de configurações)
  const benchmarkMediumModule = await import("./benchmarks/benchmark-medium");
  if (benchmarkMediumModule.main) {
    await benchmarkMediumModule.main();
  } else {
    console.log(chalk.red("❌ Função main não encontrada no benchmark medium"));
  }

  // Perguntar se quer manter os servidores rodando
  const { keepServers } = await inquirer.prompt([
    {
      type: "confirm",
      name: "keepServers",
      message: "Manter os servidores rodando?",
      default: false,
    },
  ]);

  if (!keepServers) {
    console.log(chalk.cyan("🛑 Parando servidores..."));
    await serverManager.stopAllServers();
  } else {
    console.log(chalk.green("✅ Servidores mantidos rodando"));
    console.log(chalk.blue("💡 Use Ctrl+C para parar todos os servidores"));
  }
}

async function runArtilleryBenchmark() {
  console.log(chalk.bold.green("\n🚀 Iniciando Artillery Benchmark..."));
  console.log(chalk.yellow("Teste de carga avançado com Artillery"));
  console.log(chalk.blue("Este benchmark testa APIs Node.js e Go"));

  try {
    // Executar o script do Artillery na raiz do projeto
    const { exec } = await import("child_process");
    const { promisify } = await import("util");
    const execAsync = promisify(exec);

    console.log(chalk.cyan("🔧 Executando Artillery..."));
    const { stdout, stderr } = await execAsync(
      "cd .. && node artillery-benchmark.js",
      {
        cwd: process.cwd(),
      }
    );

    console.log(stdout);
    if (stderr) {
      console.log(chalk.yellow("⚠️  Warnings/Info:"));
      console.log(stderr);
    }

    console.log(chalk.green("✅ Artillery benchmark concluído!"));
  } catch (error) {
    console.log(chalk.red("❌ Erro executando Artillery:"));
    console.log(chalk.red(error.message));
    console.log(
      chalk.yellow("💡 Certifique-se de que os servidores estão rodando")
    );
  }
}

async function runArtilleryQuickBenchmark() {
  console.log(chalk.bold.green("\n⚡ Iniciando Artillery Quick Benchmark..."));
  console.log(chalk.yellow("Teste rápido: 15s, 5000 req/s por servidor"));
  console.log(chalk.blue("Tempo total estimado: ~5 minutos"));

  try {
    // Executar o script do Artillery Quick na raiz do projeto
    const { exec } = await import("child_process");
    const { promisify } = await import("util");
    const execAsync = promisify(exec);

    console.log(chalk.cyan("🔧 Executando Artillery Quick..."));
    const { stdout, stderr } = await execAsync(
      "cd .. && node artillery-quick-simple.js",
      {
        cwd: process.cwd(),
      }
    );

    console.log(stdout);
    if (stderr) {
      console.log(chalk.yellow("⚠️  Warnings/Info:"));
      console.log(stderr);
    }

    console.log(chalk.green("✅ Artillery Quick benchmark concluído!"));
  } catch (error) {
    console.log(chalk.red("❌ Erro executando Artillery Quick:"));
    console.log(chalk.red(error.message));
    console.log(
      chalk.yellow("💡 Certifique-se de que os servidores estão rodando")
    );
  }
}

async function runElysiaComparisonBenchmark() {
  console.log(chalk.bold.green("\n⚡ Iniciando Elysia Comparison Benchmark..."));
  console.log(chalk.yellow("Comparação REST vs GraphQL no Elysia"));
  console.log(chalk.blue("Cenário: 50.000 usuários abrindo uma home com 5 componentes"));
  console.log(chalk.blue("Testa: REST (5 chamadas), GraphQL Normal, JIT, Persisted, JIT + Persisted, Super Otimizado, Apollo, Apollo APQ"));

  // Iniciar servidores Elysia necessários
  const elysiaServers = [
    "Elysia REST",
    "Elysia Yoga",
    "Elysia Yoga JIT",
    "Elysia Yoga Persisted",
    "Elysia Yoga JIT + Persisted",
    "Elysia Yoga Super Otimizado",
    "Elysia Apollo",
    "Elysia Apollo APQ",
  ];
  console.log(chalk.cyan("🔧 Iniciando servidores Elysia..."));
  await serverManager.startMultipleServers(elysiaServers);

  // Aguardar servidores estabilizarem
  console.log(chalk.blue("⏳ Aguardando servidores estabilizarem..."));
  await new Promise((resolve) => setTimeout(resolve, 3000));

  // Importar e executar o benchmark Elysia
  const elysiaComparisonModule = await import("./benchmarks/benchmark-elysia-comparison");
  if (elysiaComparisonModule.runElysiaComparison) {
    await elysiaComparisonModule.runElysiaComparison();
  } else {
    console.log(chalk.red("❌ Função runElysiaComparison não encontrada"));
  }

  // Perguntar se quer manter os servidores rodando
  const { keepServers } = await inquirer.prompt([
    {
      type: "confirm",
      name: "keepServers",
      message: "Manter os servidores rodando?",
      default: false,
    },
  ]);

  if (!keepServers) {
    console.log(chalk.cyan("🛑 Parando servidores..."));
    await serverManager.stopAllServers();
  } else {
    console.log(chalk.green("✅ Servidores mantidos rodando"));
    console.log(chalk.blue("💡 Use Ctrl+C para parar todos os servidores"));
  }
}

async function runNodeBunComparisonBenchmark() {
  console.log(chalk.bold.green("\n⚡ Iniciando Node vs Bun Comparison Benchmark..."));
  console.log(chalk.yellow("Comparação Node.js vs Bun (sem Elysia)"));
  console.log(chalk.blue("Cenário: 50.000 usuários abrindo uma home com 5 componentes"));
  console.log(chalk.blue("REST: 50k usuários × 5 chamadas = 250k requests"));
  console.log(chalk.blue("GraphQL: 50k usuários × 1 query = 50k requests"));

  // Iniciar servidores necessários
  const servers = [
    // Node REST
    "Express Normal",
    "Express Otimizado",
    "Fastify",
    "HTTP Nativo",
    // Node GraphQL
    "Yoga Normal",
    "Yoga JIT",
    "Yoga Persisted",
    "Yoga Node JIT + Persisted",
    // Bun GraphQL
    "Yoga Bun",
    "Yoga Bun JIT",
    "Yoga Bun Persisted",
    "Yoga Bun JIT + Persisted",
  ];
  console.log(chalk.cyan("🔧 Iniciando servidores Node.js e Bun..."));
  await serverManager.startMultipleServers(servers);

  // Aguardar servidores estabilizarem
  console.log(chalk.blue("⏳ Aguardando servidores estabilizarem..."));
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // Importar e executar o benchmark Node vs Bun
  const nodeBunComparisonModule = await import("./benchmarks/benchmark-node-bun-comparison");
  if (nodeBunComparisonModule.runNodeBunComparison) {
    await nodeBunComparisonModule.runNodeBunComparison();
  } else {
    console.log(chalk.red("❌ Função runNodeBunComparison não encontrada"));
  }

  // Perguntar se quer manter os servidores rodando
  const { keepServers } = await inquirer.prompt([
    {
      type: "confirm",
      name: "keepServers",
      message: "Manter os servidores rodando?",
      default: false,
    },
  ]);

  if (!keepServers) {
    console.log(chalk.cyan("🛑 Parando servidores..."));
    await serverManager.stopAllServers();
  } else {
    console.log(chalk.green("✅ Servidores mantidos rodando"));
    console.log(chalk.blue("💡 Use Ctrl+C para parar todos os servidores"));
  }
}

async function runK6BenchmarkMenu() {
  console.log(chalk.bold.green("\n🚀 Iniciando K6 Benchmark..."));
  console.log(chalk.yellow("Teste de carga moderno com K6"));
  console.log(chalk.blue("Escolha os servidores e configurações"));

  // Selecionar servidores
  const selectedServers = await selectIndividualServers();

  // Configuração K6
  const { vus, duration } = await inquirer.prompt([
    {
      type: "input",
      name: "vus",
      message: "Quantos usuários virtuais (VUs)?",
      default: 10,
      validate(value: string) {
        const num = parseFloat(value);
        return (
          (!isNaN(num) && num > 0) ||
          "Por favor, digite um número válido maior que 0"
        );
      },
      filter: (value: string) => parseInt(value),
    },
    {
      type: "input",
      name: "duration",
      message: "Duração do teste (ex: 10s, 1m, 30s)?",
      default: "10s",
      validate(value: string) {
        return (
          /^\d+[smh]$/.test(value) || "Formato inválido. Use: 10s, 1m, 30s"
        );
      },
    },
  ] as any);

  console.log(chalk.cyan("🔧 Iniciando servidores necessários..."));
  const startResults = await serverManager.startMultipleServers(
    selectedServers
  );

  // Aguardar servidores estabilizarem
  console.log(chalk.blue("⏳ Aguardando servidores estabilizarem..."));
  await new Promise((resolve) => setTimeout(resolve, 3000));

  const results: K6Result[] = [];

  for (const serverName of selectedServers) {
    try {
      const result = await runK6Benchmark(serverName, {
        vus,
        duration,
        script: serverName, // Será mapeado internamente
      });
      results.push(result);
    } catch (error) {
      console.log(chalk.red(`❌ Erro no ${serverName}:`, error.message));
    }
  }

  if (results.length > 0) {
    displayK6Results(results);
  }

  // Perguntar se quer manter os servidores rodando
  const { keepServers } = await inquirer.prompt([
    {
      type: "confirm",
      name: "keepServers",
      message: "Manter os servidores rodando?",
      default: false,
    },
  ]);

  if (!keepServers) {
    console.log(chalk.cyan("🛑 Parando servidores..."));
    await serverManager.stopAllServers();
  } else {
    console.log(chalk.green("✅ Servidores mantidos rodando"));
    console.log(chalk.blue("💡 Use Ctrl+C para parar todos os servidores"));
  }
}

async function main() {
  try {
    await showWelcome();

    const benchmarkType = await selectBenchmarkType();

    if (benchmarkType === "complete") {
      await runCompleteBenchmark();
      return;
    }

    if (benchmarkType === "medium") {
      await runMediumBenchmark();
      return;
    }

    if (benchmarkType === "artillery") {
      await runArtilleryBenchmark();
      return;
    }

    if (benchmarkType === "artillery-quick") {
      await runArtilleryQuickBenchmark();
      return;
    }

    if (benchmarkType === "k6") {
      await runK6BenchmarkMenu();
      return;
    }

    if (benchmarkType === "elysia-comparison") {
      await runElysiaComparisonBenchmark();
      return;
    }

    if (benchmarkType === "node-bun-comparison") {
      await runNodeBunComparisonBenchmark();
      return;
    }

    let selectedServers: string[] = [];

    if (benchmarkType === "presets") {
      selectedServers = await selectPreset();
    } else {
      selectedServers = await selectIndividualServers();
    }

    const config = await getBenchmarkConfiguration();

    if (benchmarkType === "individual" || benchmarkType === "presets") {
      await runIndividualBenchmark(config, selectedServers);
    }
  } catch (error) {
    console.error(chalk.red("❌ Erro:", error));
    process.exit(1);
  }
}

// Executar apenas se for chamado diretamente
if (require.main === module) {
  main();
}

export { main };
