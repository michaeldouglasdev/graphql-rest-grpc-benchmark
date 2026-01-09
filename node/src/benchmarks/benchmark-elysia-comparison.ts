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

const REST_URL = "http://localhost:4026";
const GRAPHQL_URLS = {
  normal: "http://localhost:4028/graphql",
  jit: "http://localhost:4030/graphql",
  persisted: "http://localhost:4032/graphql",
  jitPersisted: "http://localhost:4034/graphql",
  superOptimized: "http://localhost:4035/graphql",
  apollo: "http://localhost:4036/graphql",
  apolloAPQ: "http://localhost:4037/graphql",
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
async function benchmarkElysiaRestFiveCalls(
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
async function benchmarkElysiaGraphQLBig(
  url: string,
  name: string,
  isPersisted: boolean = false,
  isAPQ: boolean = false
): Promise<BenchmarkResult> {
  console.log(
    `🕐 Medindo tempo total para processar ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} usuários: ${name}`
  );
  console.log(chalk.gray("   Simulando: Cada usuário faz 1 query grande (5 recursos)"));
  console.log(chalk.gray(`   Total de requests: ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} (${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} usuários × 1 query)`));

  let body;
  let queryHash: string | null = null;

  if (isAPQ) {
    // APQ: Gerar hash SHA256 da query (APQ usa hash direto, não cache)
    queryHash = generateQueryHash(queries.homeScreenQuery);
    
    // Primeira chamada: enviar query completa + hash para aprender
    await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: queries.homeScreenQuery, // Query completa na primeira vez
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: queryHash,
          },
        },
      }),
    });
    
    // Aguardar um pouco para garantir que foi aprendida
    await new Promise((resolve) => setTimeout(resolve, 100));
    
    // Chamadas subsequentes: apenas hash (sem query)
    body = JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
      // APQ: Não enviar query, apenas hash (servidor já aprendeu)
    });
  } else if (isPersisted) {
    // PQ tradicional: apenas hash (query já está pré-registrada)
    queryHash = getQueryHash(queries.homeScreenQuery);
    body = JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    });
  } else {
    // Query normal: enviar query completa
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
export async function runElysiaComparison() {
  console.log(chalk.bold.cyan("\n" + "=".repeat(80)));
  console.log(chalk.bold.cyan("🚀 BENCHMARK ELYSIA - COMPARAÇÃO REST vs GRAPHQL"));
  console.log(chalk.bold.cyan("=".repeat(80)));
  console.log(chalk.gray("\n📋 Cenário: 50.000 usuários abrindo uma home com 5 componentes"));
  console.log(chalk.gray("   Cada componente é um domínio diferente"));
  console.log(chalk.gray("\n📋 Cenários de teste:"));
  console.log(chalk.blue("   1. REST: 5 chamadas paralelas (uma para cada componente)"));
  console.log(chalk.blue(`      → ${REST_USERS_CONFIG.amount.toLocaleString()} usuários × 5 chamadas = ${(REST_USERS_CONFIG.amount * 5).toLocaleString()} requests totais`));
  console.log(chalk.green("   2. GraphQL Normal: 1 query grande (5 recursos) - homeScreenQuery"));
  console.log(chalk.green("   3. GraphQL JIT: 1 query grande com JIT compilation - homeScreenQuery"));
  console.log(chalk.green("   4. GraphQL Persisted: 1 query grande com persisted queries - homeScreenQuery"));
    console.log(chalk.green("   5. GraphQL JIT + Persisted: 1 query grande com JIT + Persisted - homeScreenQuery"));
    console.log(chalk.green("   6. GraphQL Super Otimizado: 1 query grande com JIT + Persisted + Caches - homeScreenQuery"));
    console.log(chalk.green("   7. GraphQL Apollo: 1 query grande com Apollo Server - homeScreenQuery"));
    console.log(chalk.green("   8. GraphQL Apollo APQ: 1 query grande com Apollo Server + APQ - homeScreenQuery"));
    console.log(chalk.green(`      → ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} usuários × 1 query = ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} requests totais`));
  console.log(chalk.gray("\n⚙️  Configuração:"));
  console.log(chalk.gray(`   • Usuários REST: ${REST_USERS_CONFIG.amount.toLocaleString()} (${(REST_USERS_CONFIG.amount * 5).toLocaleString()} requests totais)`));
  console.log(chalk.gray(`   • Usuários GraphQL: ${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} (${GRAPHQL_USERS_CONFIG.amount.toLocaleString()} requests totais)`));
  console.log(chalk.gray(`   • Conexões: ${REST_USERS_CONFIG.connections}`));
  console.log(chalk.gray(`   • REST URL: ${REST_URL}`));
  console.log(chalk.gray(`   • GraphQL URLs: ${Object.values(GRAPHQL_URLS).join(", ")}`));

  const results: BenchmarkResult[] = [];

  try {
    // 1. REST 5 Chamadas
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO REST (5 CHAMADAS)"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const restResult = await benchmarkElysiaRestFiveCalls(
      REST_URL,
      "Elysia REST"
    );
    results.push(restResult);

    // 2. GraphQL Normal
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL NORMAL"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlNormal = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.normal,
      "Elysia GraphQL Normal",
      false
    );
    results.push(graphqlNormal);

    // 3. GraphQL JIT
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL JIT"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlJIT = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.jit,
      "Elysia GraphQL JIT",
      false
    );
    results.push(graphqlJIT);

    // 4. GraphQL Persisted
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL PERSISTED"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlPersisted = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.persisted,
      "Elysia GraphQL Persisted",
      true
    );
    results.push(graphqlPersisted);

    // 5. GraphQL JIT + Persisted
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL JIT + PERSISTED"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlJITPersisted = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.jitPersisted,
      "Elysia GraphQL JIT + Persisted",
      true
    );
    results.push(graphqlJITPersisted);

    // 6. GraphQL Super Otimizado (APQ)
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL SUPER OTIMIZADO (APQ)"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlSuperOptimized = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.superOptimized,
      "Elysia GraphQL Super Otimizado (APQ)",
      false, // Não é PQ tradicional
      true   // É APQ
    );
    results.push(graphqlSuperOptimized);

    // 7. GraphQL Apollo
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL APOLLO"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlApollo = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.apollo,
      "Elysia GraphQL Apollo",
      false
    );
    results.push(graphqlApollo);

    // 8. GraphQL Apollo APQ
    console.log(chalk.bold.yellow("\n" + "=".repeat(80)));
    console.log(chalk.bold.yellow("📡 TESTANDO GRAPHQL APOLLO APQ"));
    console.log(chalk.bold.yellow("=".repeat(80)));
    const graphqlApolloAPQ = await benchmarkElysiaGraphQLBig(
      GRAPHQL_URLS.apolloAPQ,
      "Elysia GraphQL Apollo APQ",
      false, // Não é PQ tradicional
      true   // É APQ
    );
    results.push(graphqlApolloAPQ);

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

    const restTime = restResult.totalTimeMs;
    const graphqlNormalTime = graphqlNormal.totalTimeMs;
    const graphqlJITTime = graphqlJIT.totalTimeMs;
    const graphqlPersistedTime = graphqlPersisted.totalTimeMs;
    const graphqlJITPersistedTime = graphqlJITPersisted.totalTimeMs;
    const graphqlSuperOptimizedTime = graphqlSuperOptimized.totalTimeMs;

    // Encontrar o mais rápido
    const fastest = results.reduce((prev, current) =>
      prev.totalTimeMs < current.totalTimeMs ? prev : current
    );

    console.log(chalk.bold.white("\n🏆 RANKING (do mais rápido ao mais lento):"));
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
          `${emoji} ${index + 1}. ${result.name}: ${timeSeconds}s (${result.totalRequests} requests)`
        )
      );
    });

    console.log(chalk.bold.white("\n🔄 REST vs GraphQL Normal:"));
    const restVsNormal = ((restTime - graphqlNormalTime) / graphqlNormalTime) * 100;
    console.log(chalk.blue(`   REST: ${(restTime / 1000).toFixed(2)}s`));
    console.log(chalk.green(`   GraphQL Normal: ${(graphqlNormalTime / 1000).toFixed(2)}s`));
    if (restVsNormal > 0) {
      console.log(
        chalk.green(
          `   ✅ GraphQL Normal é ${restVsNormal.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.blue(
          `   ✅ REST é ${Math.abs(restVsNormal).toFixed(1)}% mais rápido`
        )
      );
    }

    console.log(chalk.bold.white("\n⚡ GraphQL Normal vs GraphQL JIT:"));
    const normalVsJIT = ((graphqlNormalTime - graphqlJITTime) / graphqlJITTime) * 100;
    console.log(chalk.green(`   GraphQL Normal: ${(graphqlNormalTime / 1000).toFixed(2)}s`));
    console.log(chalk.cyan(`   GraphQL JIT: ${(graphqlJITTime / 1000).toFixed(2)}s`));
    if (normalVsJIT > 0) {
      console.log(
        chalk.cyan(
          `   ✅ GraphQL JIT é ${normalVsJIT.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.green(
          `   ✅ GraphQL Normal é ${Math.abs(normalVsJIT).toFixed(1)}% mais rápido`
        )
      );
    }

    console.log(chalk.bold.white("\n💾 GraphQL Normal vs GraphQL Persisted:"));
    const normalVsPersisted = ((graphqlNormalTime - graphqlPersistedTime) / graphqlPersistedTime) * 100;
    console.log(chalk.green(`   GraphQL Normal: ${(graphqlNormalTime / 1000).toFixed(2)}s`));
    console.log(chalk.magenta(`   GraphQL Persisted: ${(graphqlPersistedTime / 1000).toFixed(2)}s`));
    if (normalVsPersisted > 0) {
      console.log(
        chalk.magenta(
          `   ✅ GraphQL Persisted é ${normalVsPersisted.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.green(
          `   ✅ GraphQL Normal é ${Math.abs(normalVsPersisted).toFixed(1)}% mais rápido`
        )
      );
    }

    console.log(chalk.bold.white("\n🚀 GraphQL Normal vs GraphQL JIT + Persisted:"));
    const normalVsJITPersisted = ((graphqlNormalTime - graphqlJITPersistedTime) / graphqlJITPersistedTime) * 100;
    console.log(chalk.green(`   GraphQL Normal: ${(graphqlNormalTime / 1000).toFixed(2)}s`));
    console.log(chalk.yellow(`   GraphQL JIT + Persisted: ${(graphqlJITPersistedTime / 1000).toFixed(2)}s`));
    if (normalVsJITPersisted > 0) {
      console.log(
        chalk.yellow(
          `   ✅ GraphQL JIT + Persisted é ${normalVsJITPersisted.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.green(
          `   ✅ GraphQL Normal é ${Math.abs(normalVsJITPersisted).toFixed(1)}% mais rápido`
        )
      );
    }

    console.log(chalk.bold.white("\n⚡ GraphQL JIT + Persisted vs GraphQL Super Otimizado:"));
    const jitPersistedVsSuper = ((graphqlJITPersistedTime - graphqlSuperOptimizedTime) / graphqlSuperOptimizedTime) * 100;
    console.log(chalk.yellow(`   GraphQL JIT + Persisted: ${(graphqlJITPersistedTime / 1000).toFixed(2)}s`));
    console.log(chalk.cyan(`   GraphQL Super Otimizado: ${(graphqlSuperOptimizedTime / 1000).toFixed(2)}s`));
    if (jitPersistedVsSuper > 0) {
      console.log(
        chalk.cyan(
          `   ✅ Super Otimizado é ${jitPersistedVsSuper.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.yellow(
          `   ✅ JIT + Persisted é ${Math.abs(jitPersistedVsSuper).toFixed(1)}% mais rápido`
        )
      );
    }

    console.log(chalk.bold.white("\n🎯 REST vs GraphQL JIT + Persisted (Melhor GraphQL):"));
    const restVsBestGraphQL = ((restTime - graphqlJITPersistedTime) / graphqlJITPersistedTime) * 100;
    console.log(chalk.blue(`   REST: ${(restTime / 1000).toFixed(2)}s`));
    console.log(chalk.yellow(`   GraphQL JIT + Persisted: ${(graphqlJITPersistedTime / 1000).toFixed(2)}s`));
    if (restVsBestGraphQL > 0) {
      console.log(
        chalk.yellow(
          `   ✅ GraphQL JIT + Persisted é ${restVsBestGraphQL.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.blue(
          `   ✅ REST é ${Math.abs(restVsBestGraphQL).toFixed(1)}% mais rápido`
        )
      );
    }

    console.log(chalk.bold.white("\n🏆 REST vs GraphQL Super Otimizado (Melhor de Todos):"));
    const restVsSuperOptimized = ((restTime - graphqlSuperOptimizedTime) / graphqlSuperOptimizedTime) * 100;
    console.log(chalk.blue(`   REST: ${(restTime / 1000).toFixed(2)}s`));
    console.log(chalk.cyan(`   GraphQL Super Otimizado: ${(graphqlSuperOptimizedTime / 1000).toFixed(2)}s`));
    if (restVsSuperOptimized > 0) {
      console.log(
        chalk.cyan(
          `   ✅ GraphQL Super Otimizado é ${restVsSuperOptimized.toFixed(1)}% mais rápido`
        )
      );
    } else {
      console.log(
        chalk.blue(
          `   ✅ REST é ${Math.abs(restVsSuperOptimized).toFixed(1)}% mais rápido`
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
  runElysiaComparison().catch(console.error);
}
