import { runBenchmark, BenchmarkConfig } from "../benchmark-utils";
import { performance } from "perf_hooks";
import {
  queries,
  generateQueryHash,
  persistedQueries,
} from "../persisted-queries";

// Função para obter o hash de uma query específica (usando cache)
function getQueryHash(query: string): string {
  // Procurar o hash na lista de persisted queries
  for (const [hash, storedQuery] of Object.entries(persistedQueries)) {
    if (storedQuery === query) {
      return hash;
    }
  }
  // Se não encontrar, gerar o hash (fallback)
  return generateQueryHash(query);
}

interface QueryComparisonResult {
  server: string;
  simpleQuery: {
    name: string;
    requests: number;
    rps: number;
    latency: number;
    errors: number;
  };
  complexQuery: {
    name: string;
    requests: number;
    rps: number;
    latency: number;
    errors: number;
  };
  overhead: {
    rpsReduction: number; // % de redução no RPS
    latencyIncrease: number; // % de aumento na latência
    throughputReduction: number; // % de redução no throughput
  };
}

async function benchmarkQuery(
  serverName: string,
  url: string,
  query: string,
  config?: BenchmarkConfig,
  useHash: boolean = false
): Promise<{
  name: string;
  requests: number;
  rps: number;
  latency: number;
  errors: number;
}> {
  let body;
  if (useHash) {
    // Para persisted queries, usar o hash (otimizado com cache)
    const queryHash = getQueryHash(query);
    body = JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    });
  } else {
    // Para queries normais, usar a query completa
    body = JSON.stringify({
      query: query,
    });
  }

  const benchmarkConfig: BenchmarkConfig = {
    url: url,
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body,
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  };

  const result = await runBenchmark(benchmarkConfig, serverName);
  const duration = config?.duration || 10;
  const rps = result.requests.total / duration;

  return {
    name: `${serverName} Teste123`,
    requests: result.requests.total,
    rps: rps,
    latency: result.latency.average,
    errors: result.errors,
  };
}

// Função para calcular overhead
function calculateOverhead(simple: any, complex: any) {
  // Verificações de segurança para evitar divisão por zero ou valores undefined
  const simpleRps = simple?.rps || 0;
  const complexRps = complex?.rps || 0;
  const simpleLatency = simple?.latency || 0;
  const complexLatency = complex?.latency || 0;
  const simpleRequests = simple?.requests || 0;
  const complexRequests = complex?.requests || 0;

  const rpsReduction =
    simpleRps > 0 ? ((simpleRps - complexRps) / simpleRps) * 100 : 0;
  const latencyIncrease =
    simpleLatency > 0
      ? ((complexLatency - simpleLatency) / simpleLatency) * 100
      : 0;
  const throughputReduction =
    simpleRequests > 0
      ? ((simpleRequests - complexRequests) / simpleRequests) * 100
      : 0;

  return {
    rpsReduction: Math.max(0, rpsReduction),
    latencyIncrease: Math.max(0, latencyIncrease),
    throughputReduction: Math.max(0, throughputReduction),
  };
}

// Benchmark para Yoga Normal
export async function benchmarkYogaQueryComparison(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando comparação de queries - Yoga Normal...");

  const url = config?.url || "http://localhost:4001/graphql";

  // Query simples (me)
  const simpleResult = await benchmarkQuery(
    "Yoga Normal",
    url,
    queries.me,
    config
  );

  // Query complexa (homeScreenQuery)
  const complexResult = await benchmarkQuery(
    "Yoga Normal",
    url,
    queries.homeScreenQuery,
    config
  );

  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Normal",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga JIT
export async function benchmarkYogaJITQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Yoga JIT...");

  const url = config?.url || "http://localhost:4002/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga JIT",
    url,
    queries.me,
    config
  );
  const complexResult = await benchmarkQuery(
    "Yoga JIT",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga JIT",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Cache
export async function benchmarkYogaCacheQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Yoga Cache...");

  const url = config?.url || "http://localhost:4003/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Cache",
    url,
    queries.me,
    config
  );
  const complexResult = await benchmarkQuery(
    "Yoga Cache",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Cache",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Persisted
export async function benchmarkYogaPersistedQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Yoga Persisted...");

  const url = config?.url || "http://localhost:4004/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Persisted",
    url,
    queries.me,
    config,
    true // useHash = true para persisted queries
  );
  const complexResult = await benchmarkQuery(
    "Yoga Persisted",
    url,
    queries.homeScreenQuery,
    config,
    true // useHash = true para persisted queries
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Persisted",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Apollo
export async function benchmarkApolloQueryComparison(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando comparação de queries - Apollo...");

  const url = config?.url || "http://localhost:4007/graphql";

  const simpleResult = await benchmarkQuery("Apollo", url, queries.me, config);
  const complexResult = await benchmarkQuery(
    "Apollo",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Apollo",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Gqlgen (Go)
export async function benchmarkGqlgenQueryComparison(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando comparação de queries - Gqlgen (Go)...");

  const url = config?.url || "http://localhost:4015/query";

  const simpleResult = await benchmarkQuery("Gqlgen", url, queries.me, config);
  const complexResult = await benchmarkQuery(
    "Gqlgen",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Gqlgen",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Bun
export async function benchmarkYogaBunQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Yoga Bun...");

  const url = config?.url || "http://localhost:4010/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Bun",
    url,
    queries.me,
    config
  );
  const complexResult = await benchmarkQuery(
    "Yoga Bun",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Bun",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Bun JIT
export async function benchmarkYogaBunJITQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Yoga Bun JIT...");

  const url = config?.url || "http://localhost:4011/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Bun JIT",
    url,
    queries.me,
    config
  );
  const complexResult = await benchmarkQuery(
    "Yoga Bun JIT",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Bun JIT",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Bun Persisted
export async function benchmarkYogaBunPersistedQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Yoga Bun Persisted...");

  const url = config?.url || "http://localhost:4012/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Bun Persisted",
    url,
    queries.me,
    config,
    true // useHash = true para persisted queries
  );
  const complexResult = await benchmarkQuery(
    "Yoga Bun Persisted",
    url,
    queries.homeScreenQuery,
    config,
    true // useHash = true para persisted queries
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Bun Persisted",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Bun JIT + Persisted
export async function benchmarkYogaBunJITPersistedQueryComparison(
  config?: BenchmarkConfig
) {
  console.log(
    "🚀 Iniciando comparação de queries - Yoga Bun JIT + Persisted..."
  );

  const url = config?.url || "http://localhost:4013/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Bun JIT + Persisted",
    url,
    queries.me,
    config,
    true // useHash = true para persisted queries
  );
  const complexResult = await benchmarkQuery(
    "Yoga Bun JIT + Persisted",
    url,
    queries.homeScreenQuery,
    config,
    true // useHash = true para persisted queries
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Bun JIT + Persisted",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Yoga Node JIT + Persisted
export async function benchmarkYogaNodeJITPersistedQueryComparison(
  config?: BenchmarkConfig
) {
  console.log(
    "🚀 Iniciando comparação de queries - Yoga Node JIT + Persisted..."
  );

  const url = config?.url || "http://localhost:4014/graphql";

  const simpleResult = await benchmarkQuery(
    "Yoga Node JIT + Persisted",
    url,
    queries.me,
    config,
    true // useHash = true para persisted queries
  );
  const complexResult = await benchmarkQuery(
    "Yoga Node JIT + Persisted",
    url,
    queries.homeScreenQuery,
    config,
    true // useHash = true para persisted queries
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Yoga Node JIT + Persisted",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Gqlgen Persisted
export async function benchmarkGqlgenPersistedQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Gqlgen Persisted...");

  const url = config?.url || "http://localhost:4016/query";

  const simpleResult = await benchmarkQuery(
    "Gqlgen Persisted",
    url,
    queries.me,
    config,
    true // useHash = true para persisted queries
  );
  const complexResult = await benchmarkQuery(
    "Gqlgen Persisted",
    url,
    queries.homeScreenQuery,
    config,
    true // useHash = true para persisted queries
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Gqlgen Persisted",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para Apollo Router
export async function benchmarkApolloRouterQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - Apollo Router...");

  const url = config?.url || "http://localhost:4000";

  const simpleResult = await benchmarkQuery(
    "Apollo Router",
    url,
    queries.me,
    config
  );
  const complexResult = await benchmarkQuery(
    "Apollo Router",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "Apollo Router",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Benchmark para WunderGraph
export async function benchmarkWunderGraphQueryComparison(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando comparação de queries - WunderGraph...");

  const url = config?.url || "http://localhost:3002";

  const simpleResult = await benchmarkQuery(
    "WunderGraph",
    url,
    queries.me,
    config
  );
  const complexResult = await benchmarkQuery(
    "WunderGraph",
    url,
    queries.homeScreenQuery,
    config
  );
  const overhead = calculateOverhead(simpleResult, complexResult);

  return {
    server: "WunderGraph",
    simpleQuery: simpleResult,
    complexQuery: complexResult,
    overhead: overhead,
  };
}

// Função principal que executa todos os benchmarks
export async function runAllQueryComparisons(config?: BenchmarkConfig) {
  console.log("🔍 BENCHMARK DE COMPARAÇÃO DE QUERIES");
  console.log("=".repeat(60));
  console.log("📊 Testando overhead de queries complexas vs simples");
  console.log(
    `⚙️  Configuração: ${config?.connections || 10} conexões, ${
      config?.duration || 10
    }s\n`
  );

  const results: QueryComparisonResult[] = [];

  // Lista de todos os benchmarks
  const benchmarks = [
    // Yoga Node.js
    benchmarkYogaQueryComparison,
    benchmarkYogaJITQueryComparison,
    benchmarkYogaCacheQueryComparison,
    benchmarkYogaPersistedQueryComparison,
    benchmarkYogaNodeJITPersistedQueryComparison,

    // Apollo
    benchmarkApolloQueryComparison,
    benchmarkApolloRouterQueryComparison,

    // Go
    benchmarkGqlgenQueryComparison,
    benchmarkGqlgenPersistedQueryComparison,

    // Bun
    benchmarkYogaBunQueryComparison,
    benchmarkYogaBunJITQueryComparison,
    benchmarkYogaBunPersistedQueryComparison,
    benchmarkYogaBunJITPersistedQueryComparison,

    // Federation
    benchmarkWunderGraphQueryComparison,
  ];

  for (const benchmark of benchmarks) {
    try {
      const result = await benchmark(config);
      if (result && result.server) {
        results.push(result);
        console.log(`✅ ${result.server} concluído`);
      } else {
        console.log(`⚠️  Resultado inválido para ${benchmark.name}`);
      }
    } catch (error) {
      console.log(`❌ Erro no ${benchmark.name}:`, error);
      console.log(`   Stack: ${error instanceof Error ? error.stack : "N/A"}`);
    }
  }

  // Exibir resultados
  displayResults(results);

  return results;
}

// Função para exibir resultados formatados organizados por implementação
function displayResults(results: QueryComparisonResult[]) {
  console.log("\n📊 RESULTADOS DA COMPARAÇÃO DE QUERIES");
  console.log("=".repeat(100));

  // Agrupar resultados por implementação
  const groupedResults = groupResultsByImplementation(results);

  // Exibir cada grupo
  Object.entries(groupedResults).forEach(([implementation, groupResults]) => {
    console.log(`\n🔧 ${implementation.toUpperCase()}`);
    console.log("-".repeat(100));
    console.log(
      "Variação".padEnd(20) +
        "Query Simples".padEnd(18) +
        "Query Complexa".padEnd(18) +
        "Overhead RPS".padEnd(15) +
        "Overhead Lat".padEnd(15) +
        "Overhead Thr".padEnd(15)
    );
    console.log("-".repeat(100));

    groupResults.forEach((result) => {
      // Debug: verificar se os dados estão corretos
      if (!result.simpleQuery || !result.complexQuery || !result.overhead) {
        console.log(`⚠️  Dados incompletos para ${result.server}:`, {
          simpleQuery: !!result.simpleQuery,
          complexQuery: !!result.complexQuery,
          overhead: !!result.overhead,
        });
        return;
      }

      // Verificações de segurança para evitar erros de undefined
      const simpleRPS = result.simpleQuery?.rps?.toFixed(0) || "0";
      const complexRPS = result.complexQuery?.rps?.toFixed(0) || "0";
      const simpleLat = result.simpleQuery?.latency?.toFixed(1) || "0.0";
      const complexLat = result.complexQuery?.latency?.toFixed(1) || "0.0";

      const overheadRPS = result.overhead?.rpsReduction?.toFixed(1) || "0.0";
      const overheadLat = result.overhead?.latencyIncrease?.toFixed(1) || "0.0";
      const overheadThr =
        result.overhead?.throughputReduction?.toFixed(1) || "0.0";

      // Extrair apenas a variação do nome do servidor
      const variation = result.server.replace(implementation, "").trim();
      let displayName = variation || "Normal";

      // Melhorar nomes das variações
      if (displayName.includes("JIT") && displayName.includes("Persisted")) {
        displayName = "JIT + Persisted";
      } else if (displayName.includes("JIT")) {
        displayName = "JIT";
      } else if (displayName.includes("Persisted")) {
        displayName = "Persisted";
      } else if (displayName.includes("Cache")) {
        displayName = "Cache";
      } else if (displayName.includes("Router")) {
        displayName = "Router";
      }

      console.log(
        displayName.padEnd(20) +
          `${simpleRPS} req/s`.padEnd(18) +
          `${complexRPS} req/s`.padEnd(18) +
          overheadRPS.padEnd(15) +
          overheadLat.padEnd(15) +
          overheadThr.padEnd(15)
      );
    });
  });

  console.log("\n🏆 RANKING GERAL POR OVERHEAD (menor overhead = melhor)");
  console.log("-".repeat(100));
  console.log(
    "Posição".padEnd(10) +
      "Servidor".padEnd(25) +
      "RPS Redução".padEnd(15) +
      "Latência +".padEnd(15) +
      "Throughput -".padEnd(15) +
      "Score Total"
  );
  console.log("-".repeat(100));

  // Ordenar por overhead total (soma dos percentuais)
  const sortedResults = results.sort((a, b) => {
    const scoreA =
      a.overhead.rpsReduction +
      a.overhead.latencyIncrease +
      a.overhead.throughputReduction;
    const scoreB =
      b.overhead.rpsReduction +
      b.overhead.latencyIncrease +
      b.overhead.throughputReduction;
    return scoreA - scoreB;
  });

  sortedResults.forEach((result, index) => {
    const rpsRed = result.overhead.rpsReduction.toFixed(1);
    const latInc = result.overhead.latencyIncrease.toFixed(1);
    const thrRed = result.overhead.throughputReduction.toFixed(1);
    const score = (
      result.overhead.rpsReduction +
      result.overhead.latencyIncrease +
      result.overhead.throughputReduction
    ).toFixed(1);

    console.log(
      `${index + 1}.`.padEnd(10) +
        result.server.padEnd(25) +
        `${rpsRed}%`.padEnd(15) +
        `${latInc}%`.padEnd(15) +
        `${thrRed}%`.padEnd(15) +
        `${score}`
    );
  });

  console.log("\n💡 INTERPRETAÇÃO:");
  console.log(
    "   - Menor overhead = servidor mais eficiente com queries complexas"
  );
  console.log("   - RPS Redução = quanto o RPS cai com query complexa");
  console.log("   - Latência + = quanto a latência aumenta");
  console.log("   - Throughput - = quanto o throughput diminui");
  console.log("   - Score Total = soma de todos os overheads (menor é melhor)");
}

// Função para agrupar resultados por implementação
function groupResultsByImplementation(results: QueryComparisonResult[]) {
  const groups: { [key: string]: QueryComparisonResult[] } = {};

  results.forEach((result) => {
    let implementation = "";

    if (result.server.includes("Yoga")) {
      if (result.server.includes("Bun")) {
        implementation = "Yoga Bun";
      } else {
        implementation = "Yoga Node";
      }
    } else if (result.server.includes("Apollo")) {
      implementation = "Apollo";
    } else if (result.server.includes("Gqlgen")) {
      implementation = "Gqlgen";
    } else if (result.server.includes("WunderGraph")) {
      implementation = "WunderGraph";
    }

    if (!groups[implementation]) {
      groups[implementation] = [];
    }
    groups[implementation].push(result);
  });

  return groups;
}
