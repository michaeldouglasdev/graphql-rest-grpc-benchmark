import autocannon from "autocannon";
import { performance } from "perf_hooks";
import { queries, generateQueryHash } from "../persisted-queries";
import { BenchmarkConfig } from "../benchmark-utils";

// Queries individuais para simular REST (5 requisições separadas)
const restLikeQueries = [
  { name: "meWithAddress", query: queries.meWithAddressQuery },
  { name: "services", query: queries.servicesQuery },
  { name: "categories", query: queries.categoriesQuery },
  { name: "featuredProducts", query: queries.featuredProductsQuery },
  { name: "offers", query: queries.offersQuery },
];

// Função utilitária para padronizar o retorno de benchmarks
function createBenchmarkResult(
  result: any,
  name: string,
  startTime: number,
  config?: BenchmarkConfig
): BenchmarkResult {
  const endTime = performance.now();
  const duration = config?.duration || 10;

  return {
    name,
    requests: {
      average: result.requests.average,
      p50: result.requests.p50,
      p90: result.requests.p90,
      p99: result.requests.p99,
      total: result.requests.total,
    },
    throughput: {
      average: result.throughput.average, // Throughput real em bytes/s do autocannon
      p50: result.throughput.p50,
      p90: result.throughput.p90,
      p99: result.throughput.p99,
    },
    latency: {
      average: result.latency.average,
      p50: result.latency.p50,
      p90: result.latency.p90,
      p99: result.latency.p99,
    },
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

interface BenchmarkResult {
  name: string;
  requests: {
    average: number;
    p50: number;
    p90: number;
    p99: number;
    total: number;
  };
  throughput: {
    average: number;
    p50: number;
    p90: number;
    p99: number;
  };
  latency: {
    average: number;
    p50: number;
    p90: number;
    p99: number;
  };
  errors: number;
  timeouts: number;
  duration: number;
}

export async function benchmarkGraphQLYoga(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark GraphQL...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4001/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkGraphQLYogaPersisted(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark GraphQL Yoga (Persisted Queries)...");

  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4014/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });
  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4004/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "GraphQL Yoga Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkGraphQLYogaJIT(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark GraphQL Yoga JIT...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4002/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "GraphQL Yoga JIT",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkGraphQLYogaCache(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark GraphQL Yoga Cache...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4003/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "GraphQL Yoga Cache",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkGraphQLYogaJITCache(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark GraphQL Yoga JIT Cache...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4002/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "GraphQL Yoga JIT Cache",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkGraphQLApollo(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Apollo GraphQL...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4015/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Apollo GraphQL",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkExpress(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Express...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4020/me-with-address",
    method: "GET",
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Express Normal",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkExpressOptimized(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Express Otimizado...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4021/me-with-address",
    method: "GET",
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Express Otimizado",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkHTTPNative(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark HTTP Nativo...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4023/me-with-address",
    method: "GET",
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "HTTP Nativo",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkExpressTrulyOptimized(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Express Verdadeiramente Otimizado...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4022/me-with-address",
    method: "GET",
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Express Super Otimizado",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkFastify(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Fastify...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4024/me-with-address",
    method: "GET",
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Fastify",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkYogaFastify(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Yoga + Fastify...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4006/graphql",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga + Fastify",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkGqlgen(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Gqlgen...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4007/query",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Gqlgen",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

function printResults(results: BenchmarkResult[]) {
  console.log("\n📊 RESULTADOS DO BENCHMARK\n");
  console.log("=".repeat(80));

  results.forEach((result) => {
    console.log(`\n🏆 ${result.name.toUpperCase()}`);
    console.log("-".repeat(40));

    console.log(`📈 REQUESTS:`);
    console.log(`   Média: ${result.requests.average.toFixed(2)} req/s`);
    console.log(`   P50: ${result.requests.p50.toFixed(2)} req/s`);
    console.log(`   P90: ${result.requests.p90.toFixed(2)} req/s`);
    console.log(`   P99: ${result.requests.p99.toFixed(2)} req/s`);
    console.log(`   Total: ${result.requests.total} requests`);

    console.log(`\n⚡ THROUGHPUT:`);
    console.log(`   Média: ${result.throughput.average.toFixed(2)} bytes/s`);
    console.log(`   P50: ${result.throughput.p50.toFixed(2)} bytes/s`);
    console.log(`   P90: ${result.throughput.p90.toFixed(2)} bytes/s`);
    console.log(`   P99: ${result.throughput.p99.toFixed(2)} bytes/s`);

    console.log(`\n⏱️  LATENCY:`);
    console.log(`   Média: ${result.latency.average.toFixed(2)} ms`);
    console.log(`   P50: ${result.latency.p50.toFixed(2)} ms`);
    console.log(`   P90: ${result.latency.p90.toFixed(2)} ms`);
    console.log(`   P99: ${result.latency.p99.toFixed(2)} ms`);

    console.log(`\n❌ ERROS: ${result.errors}`);
    console.log(`⏰ TIMEOUTS: ${result.timeouts}`);
    console.log(`⏱️  DURAÇÃO: ${result.duration.toFixed(2)} ms`);
  });

  // Comparação entre todas as implementações
  if (results.length >= 2) {
    const gql = results.find((r) => r.name === "GraphQL");
    const gqlPersisted = results.find(
      (r) => r.name === "GraphQL Yoga (Persisted)"
    );
    const rest = results.find((r) => r.name === "REST");

    console.log("\n🔍 COMPARAÇÃO DETALHADA");
    console.log("=".repeat(50));

    if (gql && rest) {
      const reqDiff =
        ((gql.requests.average - rest.requests.average) /
          rest.requests.average) *
        100;
      console.log(
        `📊 Yoga Normal vs REST: Yoga é ${
          reqDiff > 0 ? "+" : ""
        }${reqDiff.toFixed(2)}% ${reqDiff > 0 ? "mais rápido" : "mais lento"}`
      );
    }

    if (gqlPersisted && rest) {
      const reqDiff =
        ((gqlPersisted.requests.average - rest.requests.average) /
          rest.requests.average) *
        100;
      console.log(
        `📊 Yoga Persisted vs REST: Yoga é ${
          reqDiff > 0 ? "+" : ""
        }${reqDiff.toFixed(2)}% ${reqDiff > 0 ? "mais rápido" : "mais lento"}`
      );
    }

    if (gql && gqlPersisted) {
      const reqDiff =
        ((gql.requests.average - gqlPersisted.requests.average) /
          gqlPersisted.requests.average) *
        100;
      console.log(
        `📊 Yoga Normal vs Persisted: Normal é ${
          reqDiff > 0 ? "+" : ""
        }${reqDiff.toFixed(2)}% ${reqDiff > 0 ? "mais rápido" : "mais lento"}`
      );
    }
  }
}

// Benchmark Gqlgen com Persisted Queries
export async function benchmarkGqlgenPersisted(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Gqlgen Persisted...");

  // Primeiro, registrar a query
  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4008/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });

  const startTime = performance.now();

  // Agora fazer o benchmark usando apenas o hash
  const result = await autocannon({
    url: "http://localhost:4008/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Gqlgen Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Benchmark Yoga Bun
export async function benchmarkYogaBun() {
  console.log("🚀 Iniciando benchmark Yoga Bun...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4010/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga Bun",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Benchmark Yoga Bun JIT
export async function benchmarkYogaBunJIT() {
  console.log("🚀 Iniciando benchmark Yoga Bun JIT...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4011/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga Bun JIT",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Benchmark Yoga Bun Persisted
export async function benchmarkYogaBunPersisted() {
  console.log("🚀 Iniciando benchmark Yoga Bun Persisted...");

  // Primeiro, registrar a query
  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4012/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });

  const startTime = performance.now();

  // Agora fazer o benchmark usando apenas o hash
  const result = await autocannon({
    url: "http://localhost:4012/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga Bun Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Benchmark Yoga Bun JIT + Persisted
export async function benchmarkYogaBunJITPersisted() {
  console.log("🚀 Iniciando benchmark Yoga Bun JIT + Persisted...");

  // Primeiro, registrar a query
  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4013/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });

  const startTime = performance.now();

  // Agora fazer o benchmark usando apenas o hash
  const result = await autocannon({
    url: "http://localhost:4013/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga Bun JIT + Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Benchmark Yoga Node JIT + Persisted
export async function benchmarkYogaNodeJITPersisted() {
  console.log("🚀 Iniciando benchmark Yoga Node JIT + Persisted...");

  // Primeiro, registrar a query
  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4014/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });

  const startTime = performance.now();

  // Agora fazer o benchmark usando apenas o hash
  const result = await autocannon({
    url: "http://localhost:4014/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga Node JIT + Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Benchmark Gin REST
export async function benchmarkGinRest() {
  console.log("🚀 Iniciando benchmark Gin REST...");

  const startTime = performance.now();

  const result = await autocannon({
    url: "http://localhost:4025/api/v1/me",
    method: "GET",
    headers: {
      "content-type": "application/json",
    },
    connections: 10,
    duration: 10,
    pipelining: 1,
  });

  const endTime = performance.now();

  return {
    name: "Gin REST",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaRest(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Elysia REST...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4026/me-with-address",
    method: "GET",
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia REST",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaYogaBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Elysia Yoga (Bun)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4028/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Yoga",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaYogaJITBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Elysia Yoga JIT (Bun)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4030/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Yoga JIT",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaYogaPersistedBun(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando benchmark Elysia Yoga Persisted (Bun)...");

  // Primeiro, registrar a query
  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4032/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4032/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Yoga Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaYogaJITPersistedBun(
  config?: BenchmarkConfig
) {
  console.log("🚀 Iniciando benchmark Elysia Yoga JIT + Persisted (Bun)...");

  // Primeiro, registrar a query
  const queryHash = generateQueryHash(queries.fullUser);
  await fetch("http://localhost:4034/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
  });

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4034/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Yoga JIT + Persisted",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaYogaSuperOptimizedBun(
  config?: BenchmarkConfig
) {
  console.log(
    "🚀 Iniciando benchmark Elysia Yoga Super Otimizado (APQ) (Bun)..."
  );

  const url = config?.url || "http://localhost:4035/graphql";

  // APQ: Primeira chamada envia query completa para aprender
  const queryHash = generateQueryHash(queries.fullUser);

  try {
    const firstResponse = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: queries.fullUser, // Query completa na primeira vez
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: queryHash,
          },
        },
      }),
    });

    if (!firstResponse.ok) {
      const errorText = await firstResponse.text();
      console.error(
        `❌ Erro na primeira chamada APQ: ${firstResponse.status} - ${errorText}`
      );
      throw new Error(`APQ learning failed: ${firstResponse.status}`);
    }

    const firstResult = await firstResponse.json();
    if (firstResult.errors) {
      console.error(`❌ Erros na primeira chamada APQ:`, firstResult.errors);
      throw new Error(
        `APQ learning failed: ${JSON.stringify(firstResult.errors)}`
      );
    }

    console.log(
      `✅ Query APQ aprendida com sucesso (hash: ${queryHash.substring(
        0,
        16
      )}...)`
    );
  } catch (error) {
    console.error("❌ Erro ao aprender query APQ:", error);
    throw error;
  }

  // Aguardar um pouco para garantir que foi aprendida
  await new Promise((resolve) => setTimeout(resolve, 200));

  const startTime = performance.now();

  // APQ: Chamadas subsequentes usam apenas o hash
  const result = await autocannon({
    url: url,
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
      // APQ: Não enviar query, apenas hash (servidor já aprendeu)
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Yoga Super Otimizado (APQ)",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaApolloBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Elysia Apollo (Bun)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4036/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Apollo",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaApolloNoAOTBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Elysia Apollo No AOT (Bun)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4038/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Apollo No AOT",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkElysiaApolloAPQBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Elysia Apollo APQ (Bun)...");

  const url = config?.url || "http://localhost:4037/graphql";

  // APQ: Primeira chamada envia query completa para aprender
  const queryHash = generateQueryHash(queries.fullUser);

  try {
    const firstResponse = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: queries.fullUser, // Query completa na primeira vez
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: queryHash,
          },
        },
      }),
    });

    if (!firstResponse.ok) {
      const errorText = await firstResponse.text();
      console.error(
        `❌ Erro na primeira chamada APQ: ${firstResponse.status} - ${errorText}`
      );
      throw new Error(`APQ learning failed: ${firstResponse.status}`);
    }

    const firstResult = await firstResponse.json();
    if (firstResult.errors) {
      console.error(`❌ Erros na primeira chamada APQ:`, firstResult.errors);
      throw new Error(
        `APQ learning failed: ${JSON.stringify(firstResult.errors)}`
      );
    }

    console.log(
      `✅ Query APQ aprendida com sucesso (hash: ${queryHash.substring(
        0,
        16
      )}...)`
    );
  } catch (error) {
    console.error("❌ Erro ao aprender query APQ:", error);
    throw error;
  }

  // Aguardar um pouco para garantir que foi aprendida
  await new Promise((resolve) => setTimeout(resolve, 200));

  const startTime = performance.now();

  // APQ: Chamadas subsequentes usam apenas o hash
  const result = await autocannon({
    url: url,
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
      // APQ: Não enviar query, apenas hash (servidor já aprendeu)
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Apollo APQ",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkApolloTypeGraphQLNode(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Apollo TypeGraphQL (Node)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4038/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Apollo TypeGraphQL Node",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkNestGraphQLNode(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Nest GraphQL (Node)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4039/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Nest GraphQL Node",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkApolloTypeGraphQLBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Apollo TypeGraphQL (Bun)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4040/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Apollo TypeGraphQL Bun",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkApolloBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Apollo Bun (APQ - sem plugin Elysia)...");

  const url = config?.url || "http://localhost:4042/graphql";

  // APQ: Primeira chamada envia query completa para aprender
  const queryHash = generateQueryHash(queries.fullUser);

  try {
    const firstResponse = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: queries.fullUser, // Query completa na primeira vez
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: queryHash,
          },
        },
      }),
    });

    if (!firstResponse.ok) {
      const errorText = await firstResponse.text();
      console.error(
        `❌ Erro na primeira chamada APQ: ${firstResponse.status} - ${errorText}`
      );
      throw new Error(`APQ learning failed: ${firstResponse.status}`);
    }

    const firstResult = await firstResponse.json();
    if (firstResult.errors) {
      console.error(`❌ Erros na primeira chamada APQ:`, firstResult.errors);
      throw new Error(
        `APQ learning failed: ${JSON.stringify(firstResult.errors)}`
      );
    }

    console.log(
      `✅ Query APQ aprendida com sucesso (hash: ${queryHash.substring(
        0,
        16
      )}...)`
    );
  } catch (error) {
    console.error("❌ Erro ao aprender query APQ:", error);
    throw error;
  }

  // Aguardar um pouco para garantir que foi aprendida
  await new Promise((resolve) => setTimeout(resolve, 200));

  const startTime = performance.now();

  // APQ: Chamadas subsequentes usam apenas o hash
  const result = await autocannon({
    url: url,
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: queryHash,
        },
      },
      // APQ: Não enviar query, apenas hash (servidor já aprendeu)
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Elysia Custom Apollo (APQ)",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkNestGraphQLBun(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Nest GraphQL (Bun)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4041/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Nest GraphQL Bun",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkYogaUWS(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Yoga + uWebSockets...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4016/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Yoga + uWebSockets",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Função genérica para benchmark GraphQL estilo REST (5 requisições separadas)
async function benchmarkGraphQLLikeRest(
  baseUrl: string,
  serverName: string,
  config?: BenchmarkConfig,
  usePersisted: boolean = false
): Promise<BenchmarkResult> {
  console.log(
    `🚀 Iniciando benchmark ${serverName} (GraphQL como REST - 5 requisições)...`
  );

  const startTime = performance.now();

  // Executar 5 benchmarks simultâneos, um para cada query
  const promises = restLikeQueries.map(async ({ name, query }) => {
    let body;
    if (usePersisted) {
      const queryHash = generateQueryHash(query);
      body = JSON.stringify({
        extensions: {
          persistedQuery: {
            version: 1,
            sha256Hash: queryHash,
          },
        },
      });
    } else {
      body = JSON.stringify({ query });
    }

    const benchmarkConfig = {
      url: baseUrl,
      method: "POST" as const,
      headers: {
        "content-type": "application/json",
      },
      body,
      connections: config?.connections || 10,
      duration: config?.duration || 10,
      pipelining: config?.pipelining || 1,
    };

    try {
      return await autocannon(benchmarkConfig);
    } catch (error) {
      console.error(`❌ Erro no benchmark ${serverName} - ${name}:`, error);
      return null;
    }
  });

  // Aguardar todos os benchmarks terminarem
  const results = await Promise.all(promises);
  const validResults = results.filter((r) => r !== null);

  if (validResults.length === 0) {
    throw new Error(`Nenhum resultado válido obtido para ${serverName}`);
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

  // Calcular média de requests
  const avgRequests = {
    average: totalRequests / (config?.duration || 10),
    p50:
      validResults.reduce((sum, r) => sum + r.requests.p50, 0) /
      validResults.length,
    p90:
      validResults.reduce((sum, r) => sum + r.requests.p90, 0) /
      validResults.length,
    p99:
      validResults.reduce((sum, r) => sum + r.requests.p99, 0) /
      validResults.length,
    total: totalRequests,
  };

  const endTime = performance.now();

  return {
    name: `${serverName} (5 requests)`,
    requests: avgRequests,
    throughput: {
      average: avgRequests.average,
      p50: avgRequests.p50,
      p90: avgRequests.p90,
      p99: avgRequests.p99,
    },
    latency: avgLatency,
    errors: totalErrors,
    timeouts: totalTimeouts,
    duration: endTime - startTime,
  };
}

// Benchmarks GraphQL estilo REST para cada servidor
export async function benchmarkGraphQLYogaLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4001/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga Normal", config);
}

export async function benchmarkGraphQLYogaJITLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4002/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga JIT", config);
}

export async function benchmarkGraphQLYogaCacheLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4003/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga Cache", config);
}

export async function benchmarkGraphQLYogaPersistedLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4004/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga Persisted", config, true);
}

export async function benchmarkGraphQLYogaJITCacheLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4005/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga JIT Cache", config);
}

export async function benchmarkYogaFastifyLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4006/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga + Fastify", config);
}

export async function benchmarkGraphQLApolloLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4015/graphql";
  return benchmarkGraphQLLikeRest(url, "Apollo", config);
}

export async function benchmarkGqlgenLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4007/query";
  return benchmarkGraphQLLikeRest(url, "Gqlgen", config);
}

export async function benchmarkGqlgenPersistedLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4008/query";
  return benchmarkGraphQLLikeRest(url, "Gqlgen Persisted", config, true);
}

export async function benchmarkYogaBunLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4010/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga Bun", config);
}

export async function benchmarkYogaBunJITLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4011/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga Bun JIT", config);
}

export async function benchmarkYogaBunPersistedLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4012/graphql";
  return benchmarkGraphQLLikeRest(url, "Yoga Bun Persisted", config, true);
}

export async function benchmarkYogaBunJITPersistedLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4013/graphql";
  return benchmarkGraphQLLikeRest(
    url,
    "Yoga Bun JIT + Persisted",
    config,
    true
  );
}

export async function benchmarkYogaNodeJITPersistedLikeRest(
  config?: BenchmarkConfig
) {
  const url = config?.url || "http://localhost:4014/graphql";
  return benchmarkGraphQLLikeRest(
    url,
    "Yoga Node JIT + Persisted",
    config,
    true
  );
}

export async function benchmarkApolloRouterLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:4000";
  return benchmarkGraphQLLikeRest(url, "Apollo Router", config);
}

export async function benchmarkWunderGraphLikeRest(config?: BenchmarkConfig) {
  const url = config?.url || "http://localhost:3002/graphql";
  return benchmarkGraphQLLikeRest(url, "WunderGraph", config);
}

export async function main() {
  console.log("🎯 BENCHMARK GRAPHQL vs REST COMPLETO");
  console.log("=".repeat(60));
  console.log("Certifique-se de que os servidores estão rodando:");
  console.log("- GraphQL Yoga: http://localhost:4001");
  console.log("- GraphQL Yoga JIT: http://localhost:4002");
  console.log("- GraphQL Yoga Cache: http://localhost:4003");
  console.log("- GraphQL Yoga Persisted: http://localhost:4004");
  console.log("- GraphQL Yoga JIT Cache: http://localhost:4005");
  console.log("- GraphQL Yoga Node JIT + Persisted: http://localhost:4014");
  console.log("- GraphQL Yoga + Fastify: http://localhost:4006");
  console.log("- GraphQL Yoga + uWebSockets: http://localhost:4016");
  console.log("- GraphQL Gqlgen: http://localhost:4007");
  console.log("- GraphQL Gqlgen Persisted: http://localhost:4008");
  console.log("- GraphQL Yoga Bun: http://localhost:4010");
  console.log("- GraphQL Yoga Bun JIT: http://localhost:4011");
  console.log("- GraphQL Yoga Bun Persisted: http://localhost:4012");
  console.log("- GraphQL Yoga Bun JIT + Persisted: http://localhost:4013");
  console.log("- GraphQL Apollo: http://localhost:4015");

  console.log("- Express: http://localhost:4020");
  console.log("- Express Otimizado: http://localhost:4021");
  console.log("- Express Super Otimizado: http://localhost:4022");
  console.log("- HTTP Nativo: http://localhost:4023");
  console.log("- Fastify: http://localhost:4024");
  console.log("- Gin REST: http://localhost:4025");
  console.log("- Elysia REST: http://localhost:4026");
  console.log("- Elysia Yoga (Bun): http://localhost:4028");
  console.log("- Elysia Yoga JIT (Bun): http://localhost:4030");
  console.log("- Elysia Yoga Persisted (Bun): http://localhost:4032");
  console.log("- Elysia Yoga JIT + Persisted (Bun): http://localhost:4034");
  console.log("- Apollo Router (Federation): http://localhost:4000");
  console.log("- WunderGraph Cosmo Router (Federation): http://localhost:3002");
  console.log("");

  try {
    const results: BenchmarkResult[] = [];

    // Teste REST Básico
    try {
      const restResult = await benchmarkExpress();
      results.push(restResult);
    } catch (error) {
      console.error("❌ Erro no benchmark REST:", error);
    }

    // Teste Express Otimizado
    try {
      const restOptimizedResult = await benchmarkExpressOptimized();
      results.push(restOptimizedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Express Otimizado:", error);
    }

    // Teste HTTP Nativo
    try {
      const httpNativeResult = await benchmarkHTTPNative();
      results.push(httpNativeResult);
    } catch (error) {
      console.error("❌ Erro no benchmark HTTP Nativo:", error);
    }

    // Teste REST Super Otimizado
    try {
      const restSuperOptimizedResult = await benchmarkExpressTrulyOptimized();
      results.push(restSuperOptimizedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark REST Super Otimizado:", error);
    }

    // Teste GraphQL Yoga Normal
    try {
      const gqlResult = await benchmarkGraphQLYoga();
      results.push(gqlResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL Yoga:", error);
    }

    // Teste GraphQL Yoga JIT
    try {
      const gqlJitResult = await benchmarkGraphQLYogaJIT();
      results.push(gqlJitResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL Yoga JIT:", error);
    }

    // Teste GraphQL Yoga Cache
    try {
      const gqlJitResult = await benchmarkGraphQLYogaCache();
      results.push(gqlJitResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL Yoga Cache:", error);
    }

    // Teste GraphQL Yoga JIT Cache
    try {
      const gqlJitResult = await benchmarkGraphQLYogaJITCache();
      results.push(gqlJitResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL Yoga JIT Cache:", error);
    }
    // Teste GraphQL Yoga com Persisted Queries
    try {
      const gqlPersistedResult = await benchmarkGraphQLYogaPersisted();
      results.push(gqlPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL Yoga (Persisted):", error);
    }

    // Teste GraphQL Apollo
    try {
      const apolloResult = await benchmarkGraphQLApollo();
      results.push(apolloResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL Apollo:", error);
    }

    // Teste GraphQL Yoga + Fastify
    try {
      const yogaFastifyResult = await benchmarkYogaFastify();
      results.push(yogaFastifyResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga + Fastify:", error);
    }

    // Teste GraphQL Yoga + uWebSockets
    try {
      const yogaUWSResult = await benchmarkYogaUWS();
      results.push(yogaUWSResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga + uWebSockets:", error);
    }

    // Teste GraphQL Gqlgen
    try {
      const gqlgenResult = await benchmarkGqlgen();
      results.push(gqlgenResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Gqlgen:", error);
    }

    // Teste GraphQL Gqlgen Persisted
    try {
      const gqlgenPersistedResult = await benchmarkGqlgenPersisted();
      results.push(gqlgenPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Gqlgen Persisted:", error);
    }

    // Teste Yoga Bun
    try {
      const yogaBunResult = await benchmarkYogaBun();
      results.push(yogaBunResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun:", error);
    }

    // Teste Yoga Bun JIT
    try {
      const yogaBunJitResult = await benchmarkYogaBunJIT();
      results.push(yogaBunJitResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun JIT:", error);
    }

    // Teste Yoga Bun Persisted
    try {
      const yogaBunPersistedResult = await benchmarkYogaBunPersisted();
      results.push(yogaBunPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun Persisted:", error);
    }

    // Teste Yoga Bun JIT + Persisted
    try {
      const yogaBunJitPersistedResult = await benchmarkYogaBunJITPersisted();
      results.push(yogaBunJitPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun JIT + Persisted:", error);
    }

    // Teste Yoga Node JIT + Persisted
    try {
      const yogaNodeJitPersistedResult = await benchmarkYogaNodeJITPersisted();
      results.push(yogaNodeJitPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Node JIT + Persisted:", error);
    }

    // Teste Fastify REST
    try {
      const fastifyResult = await benchmarkFastify();
      results.push(fastifyResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Fastify:", error);
    }

    // Teste Gin REST
    try {
      const ginRestResult = await benchmarkGinRest();
      results.push(ginRestResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Gin REST:", error);
    }

    // Teste Elysia REST
    try {
      const elysiaRestResult = await benchmarkElysiaRest();
      results.push(elysiaRestResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia REST:", error);
    }

    // Teste Elysia Yoga (Bun)
    try {
      const elysiaYogaResult = await benchmarkElysiaYogaBun();
      results.push(elysiaYogaResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Yoga:", error);
    }

    // Teste Elysia Yoga JIT (Bun)
    try {
      const elysiaYogaJITResult = await benchmarkElysiaYogaJITBun();
      results.push(elysiaYogaJITResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Yoga JIT:", error);
    }

    // Teste Elysia Yoga Persisted (Bun)
    try {
      const elysiaYogaPersistedResult = await benchmarkElysiaYogaPersistedBun();
      results.push(elysiaYogaPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Yoga Persisted:", error);
    }

    // Teste Elysia Yoga JIT + Persisted (Bun)
    try {
      const elysiaYogaJITPersistedResult =
        await benchmarkElysiaYogaJITPersistedBun();
      results.push(elysiaYogaJITPersistedResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Yoga JIT + Persisted:", error);
    }

    // Teste Elysia Apollo (Bun)
    try {
      const elysiaApolloResult = await benchmarkElysiaApolloBun();
      results.push(elysiaApolloResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Apollo:", error);
    }

    // Teste Elysia Apollo APQ (Bun)
    try {
      const elysiaApolloAPQResult = await benchmarkElysiaApolloAPQBun();
      results.push(elysiaApolloAPQResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Apollo APQ:", error);
    }

    // Teste Elysia Apollo No AOT (Bun)
    try {
      const elysiaApolloNoAOTResult = await benchmarkElysiaApolloNoAOTBun();
      results.push(elysiaApolloNoAOTResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Apollo No AOT:", error);
    }

    // Teste Apollo TypeGraphQL (Node)
    try {
      const apolloTypeGraphQLNodeResult =
        await benchmarkApolloTypeGraphQLNode();
      results.push(apolloTypeGraphQLNodeResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Apollo TypeGraphQL Node:", error);
    }

    // Teste Nest GraphQL (Node)
    try {
      const nestGraphQLNodeResult = await benchmarkNestGraphQLNode();
      results.push(nestGraphQLNodeResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Nest GraphQL Node:", error);
    }

    // Teste Apollo TypeGraphQL (Bun)
    try {
      const apolloTypeGraphQLBunResult = await benchmarkApolloTypeGraphQLBun();
      results.push(apolloTypeGraphQLBunResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Apollo TypeGraphQL Bun:", error);
    }

    // Teste Nest GraphQL (Bun)
    try {
      const nestGraphQLBunResult = await benchmarkNestGraphQLBun();
      results.push(nestGraphQLBunResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Nest GraphQL Bun:", error);
    }

    // Teste Hono REST
    try {
      const honoRestResult = await benchmarkHonoRest();
      results.push(honoRestResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Hono REST:", error);
    }

    // Teste Hono GraphQL
    try {
      const honoGraphQLResult = await benchmarkHonoGraphQL();
      results.push(honoGraphQLResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Hono GraphQL:", error);
    }

    // Teste Pylon GraphQL
    try {
      const pylonGraphQLResult = await benchmarkPylonGraphQL();
      results.push(pylonGraphQLResult);
    } catch (error) {
      console.error("❌ Erro no benchmark Pylon GraphQL:", error);
    }

    if (results.length > 0) {
      printResults(results);
    } else {
      console.error("❌ Nenhum benchmark foi executado com sucesso");
    }
  } catch (error) {
    console.error("❌ Erro geral:", error);
  }
}

export async function benchmarkApolloRouter(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Apollo Router (Federation)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4000",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.homeScreenQuery,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Apollo Router (Federation)",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkWunderGraph(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark WunderGraph (Federation)...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:3002", // WunderGraph
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.homeScreenQuery,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "WunderGraph Cosmo Router (Federation)",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkHonoRest(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Hono REST...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4043/me-with-address",
    method: "GET",
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Hono REST",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkHonoGraphQL(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Hono GraphQL...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:4044/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Hono GraphQL",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

export async function benchmarkPylonGraphQL(config?: BenchmarkConfig) {
  console.log("🚀 Iniciando benchmark Pylon GraphQL...");

  const startTime = performance.now();

  const result = await autocannon({
    url: config?.url || "http://localhost:3000/graphql",
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      query: queries.fullUser,
    }),
    connections: config?.connections || 10,
    duration: config?.duration || 10,
    pipelining: config?.pipelining || 1,
  });

  const endTime = performance.now();

  return {
    name: "Pylon GraphQL",
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}
