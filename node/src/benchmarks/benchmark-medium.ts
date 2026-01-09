import { runBenchmark, BenchmarkConfig } from "../benchmark-utils";
import {
  queries,
  generateQueryHash,
  persistedQueries,
} from "../persisted-queries";
import { performance } from "perf_hooks";
import {
  createResultsTable,
  createComparisonTable,
  createAnalysisSection,
  printTableLegend,
  BenchmarkResult,
} from "../table-utils";
import inquirer from "inquirer";
import chalk from "chalk";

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

// Nova metodologia: medir tempo total para processar 10k usuários
const TEN_K_USERS_CONFIG = {
  connections: 100, // 200 conexões simultâneas (valor otimizado)
  // Nota: 1000+ conexões causam muitos erros devido a limites do Node.js/sistema
  // 200 é um bom equilíbrio entre concorrência e estabilidade
  duration: 0, // Sem limite de tempo - vamos medir até completar
  pipelining: 1,
  amount: 10000, // Garantir exatamente 10k requests
};

// Nova função para medir tempo total de processamento de usuários
async function benchmarkTimeToProcessUsers(
  url: string,
  name: string,
  isGraphQL: boolean,
  config: BenchmarkMediumConfig
): Promise<{
  name: string;
  totalTimeMs: number;
  totalRequests: number;
  latency: { average: number; p50: number; p90: number; p99: number };
  errors: number;
  timeouts: number;
  cpuUsage?: number;
  memoryUsage?: number;
}> {
  console.log(
    `🕐 Medindo tempo total para processar ${config.amount.toLocaleString()} usuários: ${name}`
  );

  // Verificar se é GraphQL estilo REST (5 requisições)
  const isGraphQLLikeRest = name.includes("(5 req)");

  if (isGraphQL && isGraphQLLikeRest) {
    // GraphQL estilo REST: Simular usuários fazendo 5 chamadas GraphQL simultâneas
    // Cada usuário faz 5 requests GraphQL paralelos (comportamento similar ao REST)

    // Queries individuais para simular REST (5 requisições separadas)
    const graphqlQueries = [
      { name: "meWithAddress", query: queries.meWithAddressQuery },
      { name: "services", query: queries.servicesQuery },
      { name: "categories", query: queries.categoriesQuery },
      { name: "featuredProducts", query: queries.featuredProductsQuery },
      { name: "offers", query: queries.offersQuery },
    ];

    // Para gqlgen, usar /query em vez de /graphql
    // Para gateways de federation, não usar endpoint
    const endpoint = name.includes("Gqlgen")
      ? "/query"
      : name.includes("Router") || name.includes("WunderGraph")
      ? ""
      : "/graphql";

    // Verificar se é um servidor persisted
    const isPersisted = name.includes("Persisted");

    console.log(
      `🔄 Executando 5 benchmarks GraphQL simultâneos para simular usuários...`
    );

    const startTime = performance.now();

    // Executar todos as queries simultaneamente
    const promises = graphqlQueries.map(async ({ name: queryName, query }) => {
      let body;
      if (isPersisted) {
        // Para persisted queries, usar o hash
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
        body = JSON.stringify({ query });
      }

      const benchmarkConfig: BenchmarkConfig = {
        url: `${url}${endpoint}`,
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: body,
        connections: config.connections,
        duration: config.duration,
        pipelining: config.pipelining,
        amount: config.amount,
      };

      try {
        return await runBenchmark(benchmarkConfig, `${name} - ${queryName}`);
      } catch (error) {
        console.error(`❌ Erro no benchmark GraphQL ${queryName}:`, error);
        return null;
      }
    });

    // Aguardar todos os benchmarks terminarem
    const results = await Promise.all(promises);

    const endTime = performance.now();
    const totalTime = endTime - startTime;

    const validResults = results.filter((r) => r !== null);

    if (validResults.length === 0) {
      throw new Error(
        "Nenhum resultado válido obtido para GraphQL estilo REST"
      );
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

    // Log detalhado para debug
    console.log(`📊 ${name} - Detalhes das queries:`);
    validResults.forEach((result, index) => {
      const queryName = graphqlQueries[index].name;
      console.log(
        `  ${queryName}: ${result.requests.total} requests, ${result.errors} erros, ${result.timeouts} timeouts`
      );
    });
    console.log(
      `📊 ${name} - Total: ${totalRequests} requests, ${totalErrors} erros, ${totalTimeouts} timeouts`
    );

    return {
      name: `${name} (5 req)`,
      totalTimeMs: totalTime,
      totalRequests: totalRequests,
      latency: avgLatency,
      errors: totalErrors,
      timeouts: totalTimeouts,
      // TODO: Implementar coleta de CPU e memória
      cpuUsage: undefined,
      memoryUsage: undefined,
    };
  } else if (isGraphQL) {
    // GraphQL: 1 query por usuário (comportamento normal)
    // Para gqlgen, usar /query em vez de /graphql
    // Para gateways de federation, não usar endpoint
    const endpoint =
      name === "Gqlgen" || name === "Gqlgen Persisted"
        ? "/query"
        : name.includes("Router") || name.includes("WunderGraph")
        ? ""
        : "/graphql";
    // Verificar se é um servidor persisted ou APQ
    const isPersisted = name.includes("Persisted");
    const isAPQ = name.includes("APQ");

    // Para APQ, primeira chamada aprende a query
    if (isAPQ) {
      const queryHash = generateQueryHash(queries.homeScreenQuery);
      try {
        const firstResponse = await fetch(`${url}${endpoint}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            query: queries.homeScreenQuery,
            extensions: {
              persistedQuery: {
                version: 1,
                sha256Hash: queryHash,
              },
            },
          }),
        });
        if (!firstResponse.ok) {
          throw new Error(`APQ learning failed: ${firstResponse.status}`);
        }
        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (error) {
        console.error("❌ Erro ao aprender query APQ:", error);
        throw error;
      }
    }

    let body;
    if (isPersisted || isAPQ) {
      // Para persisted queries ou APQ, usar o hash
      const queryHash = isAPQ
        ? generateQueryHash(queries.homeScreenQuery)
        : getQueryHash(queries.homeScreenQuery);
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
        query: queries.homeScreenQuery,
      });
    }

    const benchmarkConfig: BenchmarkConfig = {
      url: `${url}${endpoint}`,
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: body,
      connections: config.connections,
      duration: config.duration,
      pipelining: config.pipelining,
      amount: config.amount,
    };

    const startTime = performance.now();

    const result = await runBenchmark(benchmarkConfig, name);
    const endTime = performance.now();
    const totalTime = endTime - startTime;

    return {
      name: `${name}`,
      totalTimeMs: totalTime,
      totalRequests: result.requests.total,
      latency: result.latency,
      errors: result.errors,
      timeouts: result.timeouts,
      // TODO: Implementar coleta de CPU e memória
      cpuUsage: undefined,
      memoryUsage: undefined,
    };
  } else {
    // REST: Simular usuários fazendo 5 chamadas simultâneas
    // Cada usuário faz 5 requests paralelo
    // Para simular o comportamento real, vamos fazer 5 benchmarks simultâneos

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
        connections: config.connections,
        duration: config.duration,
        pipelining: config.pipelining,
        amount: config.amount,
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
    const maxDuration = Math.max(...validResults.map((r) => r.duration));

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

    // Log detalhado para debug
    console.log(`📊 ${name} - Detalhes dos endpoints:`);
    validResults.forEach((result, index) => {
      const endpoint = endpoints[index];
      console.log(
        `  ${endpoint}: ${result.requests.total} requests, ${result.errors} erros, ${result.timeouts} timeouts`
      );
    });
    console.log(
      `📊 ${name} - Total: ${totalRequests} requests, ${totalErrors} erros, ${totalTimeouts} timeouts`
    );

    return {
      name: `${name} (REST)`,
      totalTimeMs: totalTime,
      totalRequests: totalRequests,
      latency: avgLatency,
      errors: totalErrors,
      timeouts: totalTimeouts,
      // TODO: Implementar coleta de CPU e memória
      cpuUsage: undefined,
      memoryUsage: undefined,
    };
  }
}

// Interface para configurações do benchmark
interface BenchmarkMediumConfig {
  connections: number;
  pipelining: number;
  amount: number;
  duration: number;
}

// Função para configurar parâmetros do benchmark
async function configureBenchmark(): Promise<BenchmarkMediumConfig> {
  console.log(chalk.bold.blue("⚙️  CONFIGURAÇÕES DO BENCHMARK MÉDIO"));
  console.log(chalk.blue("=".repeat(50)));
  console.log(chalk.white("Configure os parâmetros do benchmark:"));
  console.log("");

  const { connections } = await inquirer.prompt([
    {
      type: "list",
      name: "connections",
      message: "Número de conexões simultâneas:",
      choices: [
        { name: "50 conexões (conservador)", value: 50 },
        { name: "100 conexões (padrão)", value: 100 },
        { name: "200 conexões (agressivo)", value: 200 },
        { name: "500 conexões (muito agressivo)", value: 500 },
        { name: "1000 conexões (extremo)", value: 1000 },
      ],
      default: 100,
    },
  ]);

  const { pipelining } = await inquirer.prompt([
    {
      type: "list",
      name: "pipelining",
      message: "Pipelining (requests por conexão):",
      choices: [
        { name: "1 request por conexão (padrão)", value: 1 },
        { name: "2 requests por conexão", value: 2 },
        { name: "5 requests por conexão", value: 5 },
        { name: "10 requests por conexão", value: 10 },
      ],
      default: 1,
    },
  ]);

  const { amount } = await inquirer.prompt([
    {
      type: "list",
      name: "amount",
      message: "Número total de usuários para processar:",
      choices: [
        { name: "1.000 usuários (teste rápido)", value: 1000 },
        { name: "5.000 usuários (teste médio)", value: 5000 },
        { name: "10.000 usuários (padrão)", value: 10000 },
        { name: "20.000 usuários (teste pesado)", value: 20000 },
        { name: "50.000 usuários (teste extremo)", value: 50000 },
      ],
      default: 10000,
    },
  ]);

  const { duration } = await inquirer.prompt([
    {
      type: "list",
      name: "duration",
      message: "Duração máxima (0 = sem limite):",
      choices: [
        { name: "Sem limite de tempo (recomendado)", value: 0 },
        { name: "30 segundos máximo", value: 30 },
        { name: "60 segundos máximo", value: 60 },
        { name: "120 segundos máximo", value: 120 },
      ],
      default: 0,
    },
  ]);

  console.log(chalk.green("\n✅ Configurações selecionadas:"));
  console.log(chalk.cyan(`   • Conexões: ${connections}`));
  console.log(chalk.cyan(`   • Pipelining: ${pipelining}`));
  console.log(chalk.cyan(`   • Usuários: ${amount.toLocaleString()}`));
  console.log(
    chalk.cyan(
      `   • Duração: ${duration === 0 ? "Sem limite" : duration + "s"}`
    )
  );
  console.log("");

  return {
    connections,
    pipelining,
    amount,
    duration,
  };
}

export async function main() {
  // Configurar parâmetros do benchmark
  const config = await configureBenchmark();

  // Iniciar todos os servidores necessários
  console.log(chalk.cyan("🔧 Iniciando todos os servidores..."));

  // Importar o server manager
  const { serverManager } = await import("../server-manager");

  // Lista de todos os servidores necessários
  const allServerNames = [
    "Apollo",
    "Apollo Router",
    "WunderGraph",
    "Yoga Normal",
    "Yoga JIT",
    "Yoga Cache",
    "Yoga Persisted",
    "Yoga JIT Cache",
    "Yoga + Fastify",
    "Yoga + uWebSockets",
    "Gqlgen",
    "Gqlgen Persisted",
    "Yoga Bun",
    "Yoga Bun JIT",
    "Yoga Bun Persisted",
    "Yoga Bun JIT + Persisted",
    "Yoga Node JIT + Persisted",
    // GraphQL Estilo REST (5 requisições) - Apenas principais
    "Yoga Normal (5 req)",
    "Yoga JIT (5 req)",
    "Yoga Persisted (5 req)",
    // REST
    "Express Normal",
    "Express Otimizado",
    "Express Super Otimizado",
    "HTTP Nativo",
    "Fastify",
    "Gin REST",
    "Elysia REST",
    // GraphQL
    "Elysia Yoga",
    "Elysia Yoga JIT",
    "Elysia Yoga Persisted",
    "Elysia Yoga JIT + Persisted",
    "Elysia Apollo",
    "Elysia Apollo APQ",
    "Elysia Apollo No AOT",
    "Apollo TypeGraphQL Node",
    "Nest GraphQL Node",
    "Apollo TypeGraphQL Bun",
    "Nest GraphQL Bun",
    "Hono REST",
    "Hono GraphQL",
    // Pylon GraphQL - não iniciar automaticamente, apenas consumir
    // "Pylon GraphQL",
  ];

  await serverManager.startMultipleServers(allServerNames);

  // Aguardar servidores estabilizarem
  console.log(chalk.blue("⏳ Aguardando servidores estabilizarem..."));
  await new Promise((resolve) => setTimeout(resolve, 5000));

  console.log(chalk.bold.blue("🎯 BENCHMARK MÉDIO - RD SAÚDE (5 RECURSOS)"));
  console.log(chalk.blue("=".repeat(60)));
  console.log(chalk.white("Simulando usuários acessando:"));
  console.log(chalk.white("• Dados do usuário + endereço"));
  console.log(chalk.white("• Serviços farmacêuticos"));
  console.log(chalk.white("• Categorias de produtos"));
  console.log(chalk.white("• Produtos em destaque"));
  console.log(chalk.white("• Ofertas especiais"));
  console.log("");
  console.log(
    chalk.yellow(
      "📌 NOTA: GraphQL estilo REST faz 5 requisições separadas (como REST)"
    )
  );
  console.log("");
  console.log(
    chalk.yellow("Certifique-se de que todos os servidores estão rodando:")
  );
  console.log(chalk.cyan("- Apollo: http://localhost:4015"));
  console.log(chalk.cyan("- Apollo Router: http://localhost:4000"));
  console.log(chalk.cyan("- WunderGraph: http://localhost:3002"));
  console.log(chalk.cyan("- Yoga Normal: http://localhost:4001"));
  console.log(chalk.cyan("- Yoga JIT: http://localhost:4002"));
  console.log(chalk.cyan("- Yoga Cache: http://localhost:4003"));
  console.log(chalk.cyan("- Yoga Persisted: http://localhost:4004"));
  console.log(chalk.cyan("- Yoga + Fastify: http://localhost:4006"));
  console.log(chalk.cyan("- Yoga + uWebSockets: http://localhost:4016"));
  console.log(chalk.cyan("- Gqlgen: http://localhost:4007"));
  console.log(chalk.cyan("- Gqlgen Persisted: http://localhost:4008"));
  console.log(chalk.cyan("- Yoga Bun: http://localhost:4010"));
  console.log(chalk.cyan("- Yoga Bun JIT: http://localhost:4011"));
  console.log(chalk.cyan("- Yoga Bun Persisted: http://localhost:4012"));
  console.log(chalk.cyan("- Yoga Bun JIT + Persisted: http://localhost:4013"));
  console.log(chalk.cyan("- Yoga Node JIT + Persisted: http://localhost:4014"));
  console.log(chalk.cyan("- Express: http://localhost:4020"));
  console.log(chalk.cyan("- Express Otimizado: http://localhost:4021"));
  console.log(chalk.cyan("- Express Super Otimizado: http://localhost:4022"));
  console.log(chalk.cyan("- HTTP Nativo: http://localhost:4023"));
  console.log(chalk.cyan("- Fastify: http://localhost:4024"));
  console.log(chalk.cyan("- Gin REST (GOLANG): http://localhost:4025"));
  console.log(chalk.cyan("- Elysia REST: http://localhost:4026"));
  console.log(chalk.cyan("- Elysia Yoga (Bun): http://localhost:4028"));
  console.log(chalk.cyan("- Elysia Yoga JIT (Bun): http://localhost:4030"));
  console.log(
    chalk.cyan("- Elysia Yoga Persisted (Bun): http://localhost:4032")
  );
  console.log(
    chalk.cyan("- Elysia Yoga JIT + Persisted (Bun): http://localhost:4034")
  );
  console.log(chalk.cyan("- Elysia Apollo (Bun): http://localhost:4036"));
  console.log(chalk.cyan("- Elysia Apollo APQ (Bun): http://localhost:4037"));
  console.log(
    chalk.cyan("- Elysia Apollo No AOT (Bun): http://localhost:4038")
  );
  console.log(chalk.cyan("- Apollo TypeGraphQL (Node): http://localhost:4038"));
  console.log(chalk.cyan("- Nest GraphQL (Node): http://localhost:4039"));
  console.log(chalk.cyan("- Apollo TypeGraphQL (Bun): http://localhost:4040"));
  console.log(chalk.cyan("- Nest GraphQL (Bun): http://localhost:4041"));
  console.log(chalk.cyan("- Hono REST: http://localhost:4043"));
  console.log(chalk.cyan("- Hono GraphQL: http://localhost:4044"));
  console.log(chalk.cyan("- Pylon GraphQL: http://localhost:3000"));
  console.log("");

  try {
    // Benchmark: Tempo total para processar usuários
    console.log(
      chalk.bold.blue(
        `\n\n📊 BENCHMARK: TEMPO TOTAL PARA PROCESSAR ${config.amount.toLocaleString()} USUÁRIOS`
      )
    );
    console.log(chalk.blue("=".repeat(60)));
    console.log(chalk.white("Metodologia:"));
    console.log(
      chalk.white(
        `• GraphQL Normal: ${config.amount.toLocaleString()} usuários × 1 query = ${config.amount.toLocaleString()} requests`
      )
    );
    console.log(
      chalk.white(
        `• GraphQL Estilo REST (5 req): ${config.amount.toLocaleString()} usuários × 5 queries simultâneas = ${(
          config.amount * 5
        ).toLocaleString()} requests`
      )
    );
    console.log(
      chalk.white(
        `• REST: ${config.amount.toLocaleString()} usuários × 5 chamadas simultâneas = ${(
          config.amount * 5
        ).toLocaleString()} requests`
      )
    );
    console.log(
      chalk.white(
        "• Cada usuário REST/GraphQL(5 req) faz 5 chamadas paralelas (comportamento real)"
      )
    );
    console.log(chalk.white("• Medir tempo total de processamento"));
    console.log(
      chalk.green(
        `• Configuração: ${config.connections} conexões, pipelining ${config.pipelining}`
      )
    );
    console.log("");

    const timeResults: BenchmarkResult[] = [];

    // GraphQL Yoga Normal - 10k usuários
    try {
      const yogaTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4001",
        "Yoga Normal",
        true,
        config
      );
      timeResults.push(yogaTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Normal (tempo):", error);
    }

    // GraphQL Yoga JIT - 10k usuários
    try {
      const yogaJitTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4002",
        "Yoga JIT",
        true,
        config
      );
      timeResults.push(yogaJitTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga JIT (tempo):", error);
    }

    // GraphQL Yoga Cache - 10k usuários
    try {
      const yogaCacheTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4003",
        "Yoga Cache",
        true,
        config
      );
      timeResults.push(yogaCacheTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Cache (tempo):", error);
    }

    // GraphQL Yoga JIT Cache - 10k usuários
    try {
      const yogaJitCacheTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4005",
        "Yoga JIT Cache",
        true,
        config
      );
      timeResults.push(yogaJitCacheTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga JIT Cache (tempo):", error);
    }

    // GraphQL Yoga Persisted - 10k usuários
    try {
      const yogaPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4004",
        "Yoga Persisted",
        true,
        config
      );
      timeResults.push(yogaPersistedTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Persisted (tempo):", error);
    }

    // GraphQL Apollo - 10k usuários
    try {
      const apolloTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4015",
        "Apollo",
        true,
        config
      );
      timeResults.push(apolloTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Apollo (tempo):", error);
    }

    // GraphQL Yoga + Fastify - 10k usuários
    try {
      const yogaFastifyTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4006",
        "Yoga + Fastify",
        true,
        config
      );
      timeResults.push(yogaFastifyTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga + Fastify (tempo):", error);
    }

    // GraphQL Yoga + uWebSockets - 10k usuários
    try {
      const yogaUWSTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4016",
        "Yoga + uWebSockets",
        true,
        config
      );
      timeResults.push(yogaUWSTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga + uWebSockets (tempo):", error);
    }

    // GraphQL
    //  - 10k usuários
    try {
      const gqlgenTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4007",
        "Gqlgen",
        true,
        config
      );
      timeResults.push(gqlgenTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Gqlgen (tempo):", error);
    }

    // Gqlgen Persisted - 10k usuários
    try {
      const gqlgenPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4008",
        "Gqlgen Persisted",
        true,
        config
      );
      timeResults.push(gqlgenPersistedTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Gqlgen Persisted (tempo):", error);
    }

    // Express - 10k usuários (5 chamadas cada)
    try {
      const restTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4020",
        "Express",
        false,
        config
      );
      timeResults.push(restTime);
    } catch (error) {
      console.error("❌ Erro no benchmark REST (tempo):", error);
    }

    // Express Otimizado - 10k usuários (5 chamadas cada)
    try {
      const restOptimizedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4021",
        "Express Otimizado",
        false,
        config
      );
      timeResults.push(restOptimizedTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Express Otimizado (tempo):", error);
    }

    // HTTP Nativo - 10k usuários (5 chamadas cada)
    try {
      const httpNativeTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4023",
        "HTTP Nativo",
        false,
        config
      );
      timeResults.push(httpNativeTime);
    } catch (error) {
      console.error("❌ Erro no benchmark HTTP Nativo (tempo):", error);
    }

    // Fastify REST - 10k usuários (5 chamadas cada)
    try {
      const fastifyTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4024",
        "Fastify",
        false,
        config
      );
      timeResults.push(fastifyTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Fastify (tempo):", error);
    }

    // Gin REST - 10k usuários (5 chamadas cada)
    try {
      const ginTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4025",
        "Gin REST",
        false,
        config
      );
      timeResults.push(ginTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Gin REST (tempo):", error);
    }

    // Elysia REST - 10k usuários (5 chamadas cada)
    try {
      const elysiaRestTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4026",
        "Elysia REST",
        false,
        config
      );
      timeResults.push(elysiaRestTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia REST (tempo):", error);
    }

    // Elysia Yoga (Bun) - 10k usuários
    try {
      const elysiaYogaTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4028",
        "Elysia Yoga",
        true,
        config
      );
      timeResults.push(elysiaYogaTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Yoga (tempo):", error);
    }

    // Elysia Yoga JIT (Bun) - 10k usuários
    try {
      const elysiaYogaJITTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4030",
        "Elysia Yoga JIT",
        true,
        config
      );
      timeResults.push(elysiaYogaJITTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Yoga JIT (tempo):", error);
    }

    // Elysia Yoga Persisted (Bun) - 10k usuários
    try {
      const elysiaYogaPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4032",
        "Elysia Yoga Persisted",
        true,
        config
      );
      timeResults.push(elysiaYogaPersistedTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Elysia Yoga Persisted (tempo):",
        error
      );
    }

    // Elysia Yoga JIT + Persisted (Bun) - 10k usuários
    try {
      const elysiaYogaJITPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4034",
        "Elysia Yoga JIT + Persisted",
        true,
        config
      );
      timeResults.push(elysiaYogaJITPersistedTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Elysia Yoga JIT + Persisted (tempo):",
        error
      );
    }

    // Elysia Apollo (Bun) - 10k usuários
    try {
      const elysiaApolloTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4036/graphql",
        "Elysia Apollo",
        true,
        config
      );
      timeResults.push(elysiaApolloTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Apollo (tempo):", error);
    }

    // Elysia Apollo APQ (Bun) - 10k usuários
    try {
      const elysiaApolloAPQTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4037",
        "Elysia Apollo APQ",
        true,
        config
      );
      timeResults.push(elysiaApolloAPQTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Elysia Apollo APQ (tempo):", error);
    }

    // Elysia Apollo No AOT (Bun) - 10k usuários
    try {
      const elysiaApolloNoAOTTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4038/graphql",
        "Elysia Apollo No AOT",
        true,
        config
      );
      timeResults.push(elysiaApolloNoAOTTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Elysia Apollo No AOT (tempo):",
        error
      );
    }

    // Apollo TypeGraphQL (Node) - 10k usuários
    try {
      const apolloTypeGraphQLNodeTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4038/graphql",
        "Apollo TypeGraphQL Node",
        true,
        config
      );
      timeResults.push(apolloTypeGraphQLNodeTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Apollo TypeGraphQL Node (tempo):",
        error
      );
    }

    // Nest GraphQL (Node) - 10k usuários
    try {
      const nestGraphQLNodeTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4039/graphql",
        "Nest GraphQL Node",
        true,
        config
      );
      timeResults.push(nestGraphQLNodeTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Nest GraphQL Node (tempo):", error);
    }

    // Apollo TypeGraphQL (Bun) - 10k usuários
    try {
      const apolloTypeGraphQLBunTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4040/graphql",
        "Apollo TypeGraphQL Bun",
        true,
        config
      );
      timeResults.push(apolloTypeGraphQLBunTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Apollo TypeGraphQL Bun (tempo):",
        error
      );
    }

    // Nest GraphQL (Bun) - 10k usuários
    try {
      const nestGraphQLBunTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4041/graphql",
        "Nest GraphQL Bun",
        true,
        config
      );
      timeResults.push(nestGraphQLBunTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Nest GraphQL Bun (tempo):", error);
    }

    // Hono REST - 10k usuários (5 chamadas cada)
    try {
      const honoRestTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4043",
        "Hono REST",
        false,
        config
      );
      timeResults.push(honoRestTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Hono REST (tempo):", error);
    }

    // Hono GraphQL - 10k usuários
    try {
      const honoGraphQLTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4044",
        "Hono GraphQL",
        true,
        config
      );
      timeResults.push(honoGraphQLTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Hono GraphQL (tempo):", error);
    }

    // Pylon GraphQL - 10k usuários
    try {
      const pylonGraphQLTime = await benchmarkTimeToProcessUsers(
        "http://localhost:3000",
        "Pylon GraphQL",
        true,
        config
      );
      timeResults.push(pylonGraphQLTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Pylon GraphQL (tempo):", error);
    }

    // Apollo Router (Federation) - 10k usuários
    try {
      const federationTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4000",
        "Apollo Router (Federation)",
        true,
        config
      );
      timeResults.push(federationTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Apollo Router (tempo):", error);
    }

    // WunderGraph (Federation) - 10k usuários
    try {
      const wundergraphTime = await benchmarkTimeToProcessUsers(
        "http://localhost:3002",
        "WunderGraph (Federation)",
        true,
        config
      );
      timeResults.push(wundergraphTime);
    } catch (error) {
      console.error("❌ Erro no benchmark WunderGraph (tempo):", error);
    }

    // Yoga Bun - 10k usuários
    try {
      const yogaBunTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4010",
        "Yoga Bun",
        true,
        config
      );
      timeResults.push(yogaBunTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun (tempo):", error);
    }

    // Yoga Bun JIT - 10k usuários
    try {
      const yogaBunJitTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4011",
        "Yoga Bun JIT",
        true,
        config
      );
      timeResults.push(yogaBunJitTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun JIT (tempo):", error);
    }

    // Yoga Bun Persisted - 10k usuários
    try {
      const yogaBunPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4012",
        "Yoga Bun Persisted",
        true,
        config
      );
      timeResults.push(yogaBunPersistedTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Bun Persisted (tempo):", error);
    }

    // Yoga Bun JIT + Persisted - 10k usuários
    try {
      const yogaBunJitPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4013",
        "Yoga Bun JIT + Persisted",
        true,
        config
      );
      timeResults.push(yogaBunJitPersistedTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Yoga Bun JIT + Persisted (tempo):",
        error
      );
    }

    // Yoga Node JIT + Persisted - 10k usuários
    try {
      const yogaNodeJitPersistedTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4014",
        "Yoga Node JIT + Persisted",
        true,
        config
      );
      timeResults.push(yogaNodeJitPersistedTime);
    } catch (error) {
      console.error(
        "❌ Erro no benchmark Yoga Node JIT + Persisted (tempo):",
        error
      );
    }

    // ===== GRAPHQL ESTILO REST (5 REQUISIÇÕES) =====
    console.log(
      chalk.bold.yellow(
        "\n\n🔄 INICIANDO BENCHMARKS GRAPHQL ESTILO REST (5 REQUISIÇÕES)..."
      )
    );
    console.log(chalk.yellow("=".repeat(60)));

    // GraphQL Yoga Normal (5 req) - 10k usuários
    try {
      const yogaNormalLikeRestTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4001",
        "Yoga Normal (5 req)",
        true,
        config
      );
      timeResults.push(yogaNormalLikeRestTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Normal (5 req):", error);
    }

    // GraphQL Yoga JIT (5 req) - 10k usuários
    try {
      const yogaJitLikeRestTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4002",
        "Yoga JIT (5 req)",
        true,
        config
      );
      timeResults.push(yogaJitLikeRestTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga JIT (5 req):", error);
    }

    // GraphQL Yoga Persisted (5 req) - 10k usuários
    try {
      const yogaPersistedLikeRestTime = await benchmarkTimeToProcessUsers(
        "http://localhost:4004",
        "Yoga Persisted (5 req)",
        true,
        config
      );
      timeResults.push(yogaPersistedLikeRestTime);
    } catch (error) {
      console.error("❌ Erro no benchmark Yoga Persisted (5 req):", error);
    }

    // Exibir resultados de tempo
    if (timeResults.length > 0) {
      printTableLegend();
      createResultsTable(
        timeResults,
        "📊 RESULTADOS - TEMPO TOTAL PARA 10K USUÁRIOS"
      );

      // Comparação GraphQL vs GraphQL (5 req) vs REST
      const graphqlResults = timeResults.filter(
        (r) => !r.name.includes("(5 req)") && !r.name.includes("(REST)")
      );
      const graphqlLikeRestResults = timeResults.filter((r) =>
        r.name.includes("(5 req)")
      );
      const restResults = timeResults.filter((r) => r.name.includes("(REST)"));

      if (graphqlResults.length > 0 && restResults.length > 0) {
        createComparisonTable(
          graphqlResults,
          restResults,
          "🔍 COMPARAÇÃO GRAPHQL (1 query) vs REST (5 requests):"
        );
      }

      if (graphqlLikeRestResults.length > 0 && restResults.length > 0) {
        createComparisonTable(
          graphqlLikeRestResults,
          restResults,
          "🔄 COMPARAÇÃO GRAPHQL ESTILO REST (5 queries) vs REST (5 requests):"
        );
      }

      if (graphqlResults.length > 0 && graphqlLikeRestResults.length > 0) {
        createComparisonTable(
          graphqlResults,
          graphqlLikeRestResults,
          "⚡ COMPARAÇÃO GRAPHQL (1 query) vs GRAPHQL ESTILO REST (5 queries):"
        );
      }
    }

    // Análise final
    createAnalysisSection();
  } catch (error) {
    console.error("❌ Erro geral:", error);
  }
}
