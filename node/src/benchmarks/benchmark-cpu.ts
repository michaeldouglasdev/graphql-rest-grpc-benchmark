import autocannon from "autocannon";
import chalk from "chalk";
import {
  CPUMonitor,
  CPUBenchmarkResult,
  generateCPUReport,
} from "./cpu-monitor";

// Configurações para diferentes tipos de testes CPU
const CPU_BENCHMARK_CONFIGS = {
  light: {
    connections: 10,
    duration: 10,
    pipelining: 1,
  },
  medium: {
    connections: 20,
    duration: 30,
    pipelining: 1,
  },
  heavy: {
    connections: 50,
    duration: 60,
    pipelining: 1,
  },
  saturation: {
    connections: 1, // Uma conexão por vez para saturar CPU
    duration: 30,
    pipelining: 1,
  },
};

// Queries CPU-intensivas para testar
const CPU_QUERIES = {
  fibonacci: {
    name: "Fibonacci 30",
    query: "{ fibonacci(n: 30) { input result type } }",
    description: "Cálculo recursivo de Fibonacci (CPU intensivo)",
  },
  primes: {
    name: "Números Primos 1000",
    query: "{ primeNumbers(limit: 1000) { limit count primes type } }",
    description: "Geração de números primos (CPU + memória)",
  },
  matrix: {
    name: "Matriz 20x20",
    query:
      "{ matrixMultiplication(size: 20) { size matrixA matrixB result type } }",
    description: "Multiplicação de matrizes (CPU + memória intensivo)",
  },
  cpuLoop: {
    name: "Loop CPU 50k",
    query:
      "{ cpuIntensive(iterations: 50000) { iterations result duration type } }",
    description: "Loop CPU intensivo com 50k iterações",
  },
  sorting: {
    name: "Ordenação 5k",
    query:
      '{ sortArray(size: 5000, algorithm: "quick") { size algorithm original sorted duration type } }',
    description: "Ordenação rápida de 5k elementos",
  },
  stringProcessing: {
    name: "Processamento String",
    query:
      '{ stringProcessing(text: "Hello World Test String Processing", operations: ["reverse", "uppercase", "removeSpaces"]) { originalLength resultLength operationsPerformed result type } }',
    description: "Processamento de strings com múltiplas operações",
  },
  dataProcessing: {
    name: "Processamento Dados 1k",
    query:
      "{ dataProcessing(records: 1000) { records processed { id value category processedValue categoryName isRecent } grouped { category count } stats { total recent categories averageValue } duration type } }",
    description: "Processamento de 1k registros de dados",
  },
};

interface CPUBenchmarkConfig {
  server: string;
  url: string;
  query: string;
  queryName: string;
  connections: number;
  duration: number;
  pipelining: number;
}

async function runCPUBenchmark(
  config: CPUBenchmarkConfig
): Promise<CPUBenchmarkResult> {
  console.log(
    chalk.blue(`\n🧮 Testando ${config.server} - ${config.queryName}`)
  );
  console.log(chalk.gray(`URL: ${config.url}`));
  console.log(chalk.gray(`Query: ${config.query.substring(0, 100)}...`));

  // Iniciar monitoramento de CPU
  const cpuMonitor = new CPUMonitor(50); // Amostra a cada 50ms
  cpuMonitor.start();

  try {
    const result = await autocannon({
      url: config.url,
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: config.query,
      }),
      connections: config.connections,
      duration: config.duration,
      pipelining: config.pipelining,
    });

    // Parar monitoramento e obter métricas
    const cpuResult = cpuMonitor.stop();

    const rps = result.requests.average;
    const efficiency = rps / cpuResult.cpuUsage.percentage;

    const benchmarkResult: CPUBenchmarkResult = {
      server: config.server,
      query: config.queryName,
      duration: result.duration,
      requests: result.requests.total,
      rps: rps,
      cpuUsage: cpuResult.cpuUsage,
      memoryUsage: cpuResult.memoryUsage,
      gcStats: cpuResult.gcStats,
      efficiency: efficiency,
    };

    // Exibir resultados
    console.log(chalk.green(`✅ ${config.server} - ${config.queryName}`));
    console.log(chalk.white(`   RPS: ${rps.toFixed(2)}`));
    console.log(
      chalk.white(`   CPU: ${cpuResult.cpuUsage.percentage.toFixed(2)}%`)
    );
    console.log(
      chalk.white(
        `   Memória: ${(cpuResult.memoryUsage.heapUsed / 1024 / 1024).toFixed(
          2
        )}MB`
      )
    );
    console.log(
      chalk.white(`   Eficiência: ${efficiency.toFixed(2)} RPS/CPU%`)
    );
    console.log(
      chalk.white(
        `   GC Major: ${cpuResult.gcStats.major}, Minor: ${cpuResult.gcStats.minor}`
      )
    );

    return benchmarkResult;
  } catch (error) {
    cpuMonitor.stop();
    console.error(
      chalk.red(`❌ Erro no benchmark ${config.server} - ${config.queryName}:`),
      error
    );
    throw error;
  }
}

export async function benchmarkCPUServers(
  servers: Array<{ name: string; url: string }>,
  testType: keyof typeof CPU_BENCHMARK_CONFIGS = "medium"
) {
  const config = CPU_BENCHMARK_CONFIGS[testType];
  const results: CPUBenchmarkResult[] = [];

  console.log(
    chalk.bold.blue(`\n🧮 BENCHMARK DE CPU - ${testType.toUpperCase()}`)
  );
  console.log(chalk.blue("=".repeat(60)));
  console.log(
    chalk.white(
      `Configuração: ${config.connections} conexões, ${config.duration}s, pipelining ${config.pipelining}`
    )
  );
  console.log(
    chalk.white(
      `Testando ${Object.keys(CPU_QUERIES).length} queries em ${
        servers.length
      } servidores`
    )
  );
  console.log("");

  for (const server of servers) {
    for (const [queryKey, queryConfig] of Object.entries(CPU_QUERIES)) {
      try {
        const result = await runCPUBenchmark({
          server: server.name,
          url: server.url,
          query: queryConfig.query,
          queryName: queryConfig.name,
          ...config,
        });
        results.push(result);
      } catch (error) {
        console.error(
          chalk.red(`❌ Falha no teste ${server.name} - ${queryConfig.name}`)
        );
      }
    }
  }

  return results;
}

export async function benchmarkCPUSaturation(
  servers: Array<{ name: string; url: string }>
) {
  console.log(chalk.bold.yellow("\n🔥 TESTE DE SATURAÇÃO DE CPU"));
  console.log(chalk.yellow("=".repeat(50)));
  console.log(
    chalk.white("Testando quantos RPS cada servidor consegue com 100% de CPU")
  );
  console.log("");

  const results: CPUBenchmarkResult[] = [];
  const config = CPU_BENCHMARK_CONFIGS.saturation;

  // Usar apenas a query mais CPU-intensiva para saturação
  const saturationQuery = CPU_QUERIES.cpuLoop;

  for (const server of servers) {
    try {
      const result = await runCPUBenchmark({
        server: server.name,
        url: server.url,
        query: saturationQuery.query,
        queryName: `${saturationQuery.name} (Saturação)`,
        ...config,
      });
      results.push(result);
    } catch (error) {
      console.error(chalk.red(`❌ Falha no teste de saturação ${server.name}`));
    }
  }

  return results;
}

export async function benchmarkCPUComparison() {
  const servers = [
    { name: "Yoga Normal", url: "http://localhost:4001/graphql" },
    { name: "Yoga JIT", url: "http://localhost:4002/graphql" },
    { name: "Yoga Cache", url: "http://localhost:4003/graphql" },
    { name: "Apollo", url: "http://localhost:4015/graphql" },
    { name: "Express Otimizado", url: "http://localhost:4011" },
    { name: "HTTP Nativo", url: "http://localhost:4012" },
  ];

  console.log(chalk.bold.blue("\n🚀 BENCHMARK COMPLETO DE CPU"));
  console.log(chalk.blue("=".repeat(60)));

  // Teste 1: Benchmarks normais
  console.log(chalk.bold.white("\n📊 Teste 1: Benchmarks Normais"));
  const normalResults = await benchmarkCPUServers(servers, "medium");

  // Teste 2: Teste de saturação
  console.log(chalk.bold.white("\n🔥 Teste 2: Saturação de CPU"));
  const saturationResults = await benchmarkCPUSaturation(servers);

  // Combinar resultados
  const allResults = [...normalResults, ...saturationResults];

  // Gerar relatório
  console.log(generateCPUReport(allResults));

  // Análise por tipo de query
  console.log(chalk.bold.white("\n📈 ANÁLISE POR TIPO DE QUERY"));
  console.log(chalk.white("=".repeat(50)));

  const queryTypes = [
    "Fibonacci",
    "Números Primos",
    "Matriz",
    "Loop CPU",
    "Ordenação",
    "Processamento String",
    "Processamento Dados",
  ];

  for (const queryType of queryTypes) {
    const queryResults = allResults.filter((r) => r.query.includes(queryType));
    if (queryResults.length > 0) {
      console.log(chalk.bold.white(`\n${queryType}:`));
      const sorted = queryResults.sort((a, b) => b.efficiency - a.efficiency);
      sorted.forEach((result, index) => {
        console.log(
          chalk.white(
            `  ${index + 1}. ${result.server}: ${result.efficiency.toFixed(
              2
            )} RPS/CPU%`
          )
        );
      });
    }
  }

  return allResults;
}

// Função para testar uma query específica em todos os servidores
export async function benchmarkSpecificQuery(
  queryKey: keyof typeof CPU_QUERIES,
  servers: Array<{ name: string; url: string }>
) {
  const query = CPU_QUERIES[queryKey];
  const results: CPUBenchmarkResult[] = [];

  console.log(chalk.bold.blue(`\n🎯 BENCHMARK ESPECÍFICO: ${query.name}`));
  console.log(chalk.blue("=".repeat(60)));
  console.log(chalk.white(query.description));
  console.log("");

  for (const server of servers) {
    try {
      const result = await runCPUBenchmark({
        server: server.name,
        url: server.url,
        query: query.query,
        queryName: query.name,
        ...CPU_BENCHMARK_CONFIGS.medium,
      });
      results.push(result);
    } catch (error) {
      console.error(chalk.red(`❌ Falha no teste ${server.name}`));
    }
  }

  console.log(generateCPUReport(results));
  return results;
}

// Função principal para execução
export async function main() {
  try {
    await benchmarkCPUComparison();
  } catch (error) {
    console.error(chalk.red("❌ Erro no benchmark de CPU:"), error);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}
