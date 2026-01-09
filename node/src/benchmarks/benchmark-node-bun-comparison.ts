import { runBenchmark, BenchmarkConfig } from "../benchmark-utils";
import {
  queries,
  generateQueryHash,
  persistedQueries,
} from "../persisted-queries";
import { performance } from "perf_hooks";
import {
  createResultsTable,
  BenchmarkResult,
  printTableLegend,
} from "../table-utils";
import chalk from "chalk";

// Configuração para 50k usuários
const GRAPHQL_USERS_CONFIG = {
  connections: 100,
  duration: 0, // Sem limite de tempo - vamos medir até completar
  pipelining: 1,
  amount: 50000, // 50k usuários = 50k requests (1 query grande por usuário)
};

const REST_USERS_CONFIG = {
  connections: 100,
  duration: 0, // Sem limite de tempo - vamos medir até completar
  pipelining: 1,
  amount: 50000, // 50k usuários = 250k requests totais (5 chamadas por usuário)
};

// URLs dos servidores Node.js
const NODE_GRAPHQL_URLS = {
  normal: "http://localhost:4001/graphql",
  jit: "http://localhost:4002/graphql",
  persisted: "http://localhost:4004/graphql",
  jitPersisted: "http://localhost:4014/graphql",
};

const NODE_REST_URLS = {
  express: "http://localhost:4020",
  expressOptimized: "http://localhost:4021",
  fastify: "http://localhost:4024",
  httpNative: "http://localhost:4023",
};

// URLs dos servidores Bun
const BUN_GRAPHQL_URLS = {
  normal: "http://localhost:4010/graphql",
  jit: "http://localhost:4011/graphql",
  persisted: "http://localhost:4012/graphql",
  jitPersisted: "http://localhost:4013/graphql",
};

// Função para obter o hash de uma query específica
function getQueryHash(query: string): string {
  for (const [hash, storedQuery] of Object.entries(persistedQueries)) {
    if (storedQuery === query) {
      return hash;
    }
  }
  return generateQueryHash(query);
}

// Função para medir tempo total para processar 50k usuários (REST)
async function benchmarkRestFiveCalls(
  url: string,
  name: string
): Promise<BenchmarkResult> {
  console.log(
    `🕐 Medindo tempo total para processar ${REST_USERS_CONFIG.amount.toLocaleString()} usuários: ${name}`
  );
  console.log(chalk.gray("   Simulando: Cada usuário faz 5 chamadas REST paralelas"));
  console.log(chalk.gray(`   Total de requests: ${(REST_USERS_CONFIG.amount * 5).toLocaleString()} (${REST_USERS_CONFIG.amount.toLocaleString()} usuários × 5 chamadas)`));

  const endpoints = [
    "/me-with-address",
    "/services",
    "/categories",
    "/featured-products",
    "/offers",
  ];

  console.log(
    `🔄 Executando 5 benchmarks REST simultâneos para simular usuários...`
  );

  const startTime = performance.now();

  // Executar todos os endpoints simultaneamente
  const promises = endpoints.map(async (endpoint) => {
    const benchmarkConfig: BenchmarkConfig = {
      url: `${url}${endpoint}`,
      method: "GET",
      connections: REST_USERS_CONFIG.connections,
      duration: REST_USERS_CONFIG.duration,
      pipelining: REST_USERS_CONFIG.pipelining,
      amount: REST_USERS_CONFIG.amount,
    };

    try {
      return await runBenchmark(benchmarkConfig, `${name} - ${endpoint}`);
    } catch (error) {
      console.error(`❌ Erro no benchmark REST ${endpoint}:`, error);
      return null;
    }
  });

  // Aguardar todos os benchmarks terminarem
  const results = await Promise.all(promises);

  const endTime = performance.now();
  const totalTime = endTime - startTime;

  const validResults = results.filter((r) => r !== null);

  if (validResults.length === 0) {
    throw new Error("Nenhum resultado válido obtido para REST");
  }

  // Calcular métricas agregadas
  const totalRequests = validResults.reduce(
    (sum, r) => sum + r.requests.total,
    0
  );
  const totalErrors = validResults.reduce((sum, r) => sum + r.errors, 0);
  const totalTimeouts = validResults.reduce((sum, r) => sum + r.timeouts, 0);

  // Calcular média das latências
  const avgLatency = {
    average:
      validResults.reduce((sum, r) => sum + r.latency.average, 0) /
      validResults.length,
    p50:
      validResults.reduce((sum, r) => sum + r.latency.p50, 0) /
      validResults.length,
    p90:
      validResults.reduce((sum, r) => sum + r.latency.p90, 0) /
      validResults.length,
    p99:
      validResults.reduce((sum, r) => sum + r.latency.p99, 0) /
      validResults.length,
  };

  return {
    name: `${name} (REST)`,
    totalTimeMs: totalTime,
    totalRequests: totalRequests,
    latency: avgLatency,
    errors: totalErrors,
    timeouts: totalTimeouts,
  };
}

// Função para medir tempo total para processar 50k usuários (GraphQL)
async function benchmarkGraphQLBig(
  url: string,
  name: string,
  isPersisted: boolean = false
): Promise<BenchmarkResult> {
  console.log(
    `🕐 Medindo tempo total para processar ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} usuários: ${name}`
  );
  console.log(chalk.gray("   Simulando: Cada usuário faz 1 query grande (5 recursos)"));
  console.log(chalk.gray(`   Total de requests: ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} (${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} usuários × 1 query)`));

  let body;
  if (isPersisted) {
    const queryHash = getQueryHash(queries.homeScreenQuery);
    body = JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    });
  } else {
    body = JSON.stringify({
      query: queries.homeScreenQuery,
    });
  }

  const benchmarkConfig: BenchmarkConfig = {
    url: url,
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: body,
    connections: GRAPHQL_USERS_CONFIG.connections,
    duration: GRAPHQL_USERS_CONFIG.duration,
    pipelining: GRAPHQL_USERS_CONFIG.pipelining,
    amount: GRAPHQL_USERS_CONFIG.amount,
  };

  const startTime = performance.now();

  const result = await runBenchmark(benchmarkConfig, name);
  const endTime = performance.now();
  const totalTime = endTime - startTime;

  return {
    name: name,
    totalTimeMs: totalTime,
    totalRequests: result.requests.total,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
  };
}

// Função principal
export async function runNodeBunComparison() {
  console.log(chalk.bold.cyan("\n" + "=".repeat(80)));
  console.log(chalk.bold.cyan("🚀 BENCHMARK NODE.JS vs BUN - COMPARAÇÃO REST vs GRAPHQL"));
  console.log(chalk.bold.cyan("=".repeat(80)));
  console.log(chalk.gray("\n📋 Cenário: 50.000 usuários abrindo uma home com 5 componentes"));
  console.log(chalk.gray("   Cada componente é um domínio diferente"));
  console.log(chalk.gray("\n📋 Servidores testados:"));
  console.log(chalk.blue("\n   NODE.JS:"));
  console.log(chalk.blue("     REST: Express Normal, Express Otimizado, Fastify, HTTP Nativo"));
  console.log(chalk.blue("     GraphQL: Yoga Normal, Yoga JIT, Yoga Persisted, Yoga JIT + Persisted"));
  console.log(chalk.yellow("\n   BUN:"));
  console.log(chalk.yellow("     REST: (não há servidor REST nativo Bun sem framework)"));
  console.log(chalk.yellow("     GraphQL: Yoga Bun, Yoga Bun JIT, Yoga Bun Persisted, Yoga Bun JIT + Persisted"));
  console.log(chalk.gray("\n⚙️  Configuração:"));
  console.log(chalk.gray(`   • Usuários REST: ${REST_USERS_CONFIG.amount.toLocaleString()} (${(REST_USERS_CONFIG.amount * 5).toLocaleString()} requests totais)`));
  console.log(chalk.gray(`   • Usuários GraphQL: ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} (${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} requests totais)`));
  console.log(chalk.gray(`   • Conexões: ${REST_USERS_CONFIG.connections}`));

  const results: BenchmarkResult[] = [];

  try {
    // ===== NODE.JS REST =====
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO NODE.JS REST"));
    console.log(chalk.bold.yellow("=".repeat(80)));

    // Express Normal
    const nodeExpress = await benchmarkRestFiveCalls(
      NODE_REST_URLS.express,
      "Node Express Normal"
    );
    results.push(nodeExpress);

    // Express Otimizado
    const nodeExpressOptimized = await benchmarkRestFiveCalls(
      NODE_REST_URLS.expressOptimized,
      "Node Express Otimizado"
    );
    results.push(nodeExpressOptimized);

    // Fastify
    const nodeFastify = await benchmarkRestFiveCalls(
      NODE_REST_URLS.fastify,
      "Node Fastify"
    );
    results.push(nodeFastify);

    // HTTP Nativo
    const nodeHttpNative = await benchmarkRestFiveCalls(
      NODE_REST_URLS.httpNative,
      "Node HTTP Nativo"
    );
    results.push(nodeHttpNative);

    // ===== NODE.JS GRAPHQL =====
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO NODE.JS GRAPHQL"));
    console.log(chalk.bold.yellow("=".repeat(80)));

    // Yoga Normal
    const nodeYogaNormal = await benchmarkGraphQLBig(
      NODE_GRAPHQL_URLS.normal,
      "Node Yoga Normal",
      false
    );
    results.push(nodeYogaNormal);

    // Yoga JIT
    const nodeYogaJIT = await benchmarkGraphQLBig(
      NODE_GRAPHQL_URLS.jit,
      "Node Yoga JIT",
      false
    );
    results.push(nodeYogaJIT);

    // Yoga Persisted
    const nodeYogaPersisted = await benchmarkGraphQLBig(
      NODE_GRAPHQL_URLS.persisted,
      "Node Yoga Persisted",
      true
    );
    results.push(nodeYogaPersisted);

    // Yoga JIT + Persisted
    const nodeYogaJITPersisted = await benchmarkGraphQLBig(
      NODE_GRAPHQL_URLS.jitPersisted,
      "Node Yoga JIT + Persisted",
      true
    );
    results.push(nodeYogaJITPersisted);

    // ===== BUN GRAPHQL =====
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO BUN GRAPHQL"));
    console.log(chalk.bold.yellow("=".repeat(80)));

    // Yoga Bun Normal
    const bunYogaNormal = await benchmarkGraphQLBig(
      BUN_GRAPHQL_URLS.normal,
      "Bun Yoga Normal",
      false
    );
    results.push(bunYogaNormal);

    // Yoga Bun JIT
    const bunYogaJIT = await benchmarkGraphQLBig(
      BUN_GRAPHQL_URLS.jit,
      "Bun Yoga JIT",
      false
    );
    results.push(bunYogaJIT);

    // Yoga Bun Persisted
    const bunYogaPersisted = await benchmarkGraphQLBig(
      BUN_GRAPHQL_URLS.persisted,
      "Bun Yoga Persisted",
      true
    );
    results.push(bunYogaPersisted);

    // Yoga Bun JIT + Persisted
    const bunYogaJITPersisted = await benchmarkGraphQLBig(
      BUN_GRAPHQL_URLS.jitPersisted,
      "Bun Yoga JIT + Persisted",
      true
    );
    results.push(bunYogaJITPersisted);

    // Exibir resultados
    printTableLegend();
    createResultsTable(
      results,
      "📊 RESULTADOS - TEMPO TOTAL PARA PROCESSAR USUÁRIOS"
    );

    // Análise comparativa
    console.log(chalk.bold.cyan("\n" + "=".repeat(80)));
    console.log(chalk.bold.cyan("📈 ANÁLISE COMPARATIVA"));
    console.log(chalk.bold.cyan("=".repeat(80)));

    // Encontrar o mais rápido
    const fastest = results.reduce((prev, current) =>
      prev.totalTimeMs < current.totalTimeMs ? prev : current
    );

    console.log(chalk.bold.white("\n🏆 RANKING GERAL (do mais rápido ao mais lento):"));
    const sortedResults = [...results].sort(
      (a, b) => a.totalTimeMs - b.totalTimeMs
    );
    sortedResults.forEach((result, index) => {
      const isFastest = index === 0;
      const timeSeconds = (result.totalTimeMs / 1000).toFixed(2);
      const emoji = isFastest ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
      const color = isFastest ? chalk.green : chalk.blue;
      console.log(
        color(
          `${emoji} ${index + 1}. ${result.name}: ${timeSeconds}s (${result.totalRequests.toLocaleString()} requests)`
        )
      );
    });

    // Comparação Node REST
    console.log(chalk.bold.white("\n🔄 NODE.JS REST - Comparação:"));
    const nodeRestResults = [
      nodeExpress,
      nodeExpressOptimized,
      nodeFastify,
      nodeHttpNative,
    ];
    const fastestNodeRest = nodeRestResults.reduce((prev, current) =>
      prev.totalTimeMs < current.totalTimeMs ? prev : current
    );
    nodeRestResults.forEach((result) => {
      const timeSeconds = (result.totalTimeMs / 1000).toFixed(2);
      const isFastest = result.name === fastestNodeRest.name;
      const color = isFastest ? chalk.green : chalk.blue;
      console.log(
        color(`   ${isFastest ? "✅" : "  "} ${result.name}: ${timeSeconds}s`)
      );
    });

    // Comparação Node GraphQL
    console.log(chalk.bold.white("\n📊 NODE.JS GRAPHQL - Comparação:"));
    const nodeGraphQLResults = [
      nodeYogaNormal,
      nodeYogaJIT,
      nodeYogaPersisted,
      nodeYogaJITPersisted,
    ];
    const fastestNodeGraphQL = nodeGraphQLResults.reduce((prev, current) =>
      prev.totalTimeMs < current.totalTimeMs ? prev : current
    );
    nodeGraphQLResults.forEach((result) => {
      const timeSeconds = (result.totalTimeMs / 1000).toFixed(2);
      const isFastest = result.name === fastestNodeGraphQL.name;
      const color = isFastest ? chalk.green : chalk.blue;
      console.log(
        color(`   ${isFastest ? "✅" : "  "} ${result.name}: ${timeSeconds}s`)
      );
    });

    // Comparação Bun GraphQL
    console.log(chalk.bold.white("\n🚀 BUN GRAPHQL - Comparação:"));
    const bunGraphQLResults = [
      bunYogaNormal,
      bunYogaJIT,
      bunYogaPersisted,
      bunYogaJITPersisted,
    ];
    const fastestBunGraphQL = bunGraphQLResults.reduce((prev, current) =>
      prev.totalTimeMs < current.totalTimeMs ? prev : current
    );
    bunGraphQLResults.forEach((result) => {
      const timeSeconds = (result.totalTimeMs / 1000).toFixed(2);
      const isFastest = result.name === fastestBunGraphQL.name;
      const color = isFastest ? chalk.green : chalk.yellow;
      console.log(
        color(`   ${isFastest ? "✅" : "  "} ${result.name}: ${timeSeconds}s`)
      );
    });

    // Comparação Node vs Bun (melhor de cada)
    console.log(chalk.bold.white("\n⚡ NODE.JS vs BUN (Melhor de cada):"));
    console.log(chalk.blue(`   Node REST (${fastestNodeRest.name}): ${(fastestNodeRest.totalTimeMs / 1000).toFixed(2)}s`));
    console.log(chalk.blue(`   Node GraphQL (${fastestNodeGraphQL.name}): ${(fastestNodeGraphQL.totalTimeMs / 1000).toFixed(2)}s`));
    console.log(chalk.yellow(`   Bun GraphQL (${fastestBunGraphQL.name}): ${(fastestBunGraphQL.totalTimeMs / 1000).toFixed(2)}s`));

    // Node GraphQL vs Bun GraphQL
    const nodeVsBunGraphQL = ((fastestNodeGraphQL.totalTimeMs - fastestBunGraphQL.totalTimeMs) / fastestBunGraphQL.totalTimeMs) * 100;
    if (nodeVsBunGraphQL > 0) {
      console.log(
        chalk.yellow(
          `   ✅ Bun GraphQL é ${nodeVsBunGraphQL.toFixed(1)}% mais rápido que Node GraphQL`
        )
      );
    } else {
      console.log(
        chalk.blue(
          `   ✅ Node GraphQL é ${Math.abs(nodeVsBunGraphQL).toFixed(1)}% mais rápido que Bun GraphQL`
        )
      );
    }

    // Node REST vs Node GraphQL
    const nodeRestVsGraphQL = ((fastestNodeRest.totalTimeMs - fastestNodeGraphQL.totalTimeMs) / fastestNodeGraphQL.totalTimeMs) * 100;
    if (nodeRestVsGraphQL > 0) {
      console.log(
        chalk.blue(
          `   ✅ Node GraphQL é ${nodeRestVsGraphQL.toFixed(1)}% mais rápido que Node REST`
        )
      );
    } else {
      console.log(
        chalk.blue(
          `   ✅ Node REST é ${Math.abs(nodeRestVsGraphQL).toFixed(1)}% mais rápido que Node GraphQL`
        )
      );
    }

    console.log(chalk.bold.cyan("\n" + "=".repeat(80)));
    console.log(chalk.bold.green("✅ Benchmark concluído com sucesso!"));
    console.log(chalk.bold.cyan("=".repeat(80) + "\n"));
  } catch (error) {
    console.error(chalk.red("\n❌ Erro durante o benchmark:"), error);
    throw error;
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  runNodeBunComparison().catch(console.error);
}








