import autocannon from "autocannon";
import { performance } from "perf_hooks";

export interface BenchmarkResult {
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

export interface BenchmarkConfig {
  url: string;
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
  connections?: number;
  duration?: number;
  pipelining?: number;
  amount?: number;
}

// Função utilitária para executar benchmark
export async function runBenchmark(
  config: BenchmarkConfig,
  name: string
): Promise<BenchmarkResult> {
  console.log(`🚀 Iniciando benchmark ${name}...`);

  const startTime = performance.now();

  const autocannonConfig: any = {
    url: config.url,
    method: config.method || "GET",
    headers: config.headers || {},
    body: config.body,
    connections: config.connections || 10,
    duration: config.duration || 10,
    pipelining: config.pipelining || 1,
  };

  // Adicionar amount se especificado
  if (config.amount) {
    autocannonConfig.amount = config.amount;
  }

  const result = await autocannon(autocannonConfig);

  const endTime = performance.now();

  return {
    name,
    requests: result.requests,
    throughput: result.throughput,
    latency: result.latency,
    errors: result.errors,
    timeouts: result.timeouts,
    duration: endTime - startTime,
  };
}

// Função para criar tabela de resultados
export function createResultsTable(results: BenchmarkResult[], title: string) {
  console.log(`\n📊 ${title}`);
  console.log("=".repeat(120));
  console.log(
    "| " +
      "Servidor".padEnd(20) +
      "| " +
      "Requests/s".padEnd(12) +
      "| " +
      "Latency (ms)".padEnd(12) +
      "| " +
      "Throughput".padEnd(12) +
      "| " +
      "Errors".padEnd(8) +
      "| " +
      "Timeouts".padEnd(8) +
      "|"
  );
  console.log(
    "|" +
      "-".repeat(20) +
      "|" +
      "-".repeat(12) +
      "|" +
      "-".repeat(12) +
      "|" +
      "-".repeat(12) +
      "|" +
      "-".repeat(8) +
      "|" +
      "-".repeat(8) +
      "|"
  );

  results.forEach((result) => {
    const requests = result.requests.average.toFixed(0);
    const latency = result.latency.average.toFixed(2);
    const throughput =
      (result.throughput.average / 1024 / 1024).toFixed(1) + " MB/s";
    const errors = result.errors.toString();
    const timeouts = result.timeouts.toString();

    console.log(
      "| " +
        result.name.padEnd(20) +
        "| " +
        requests.padEnd(12) +
        "| " +
        latency.padEnd(12) +
        "| " +
        throughput.padEnd(12) +
        "| " +
        errors.padEnd(8) +
        "| " +
        timeouts.padEnd(8) +
        "|"
    );
  });
  console.log("=".repeat(120));
}

// Função para criar tabela de comparação percentual
export function createComparisonTable(
  results: BenchmarkResult[],
  baselineName: string,
  httpNativeBaseline: number = 80000
) {
  console.log("\n📈 TABELA DE COMPARAÇÃO PERCENTUAL");
  console.log("=".repeat(80));
  console.log(
    "| " +
      "Servidor".padEnd(20) +
      "| " +
      `vs ${baselineName}`.padEnd(15) +
      "| " +
      "vs HTTP Nativo".padEnd(15) +
      "| " +
      "Performance".padEnd(12) +
      "|"
  );
  console.log(
    "|" +
      "-".repeat(20) +
      "|" +
      "-".repeat(15) +
      "|" +
      "-".repeat(15) +
      "|" +
      "-".repeat(12) +
      "|"
  );

  const baseline = results.find((r) => r.name === baselineName) || results[0];

  results.forEach((result) => {
    const vsBaseline =
      ((result.requests.average - baseline.requests.average) /
        baseline.requests.average) *
      100;
    const vsHttpNative =
      ((result.requests.average - httpNativeBaseline) / httpNativeBaseline) *
      100;
    const performance = (result.requests.average / httpNativeBaseline) * 100;

    const vsBaselineStr =
      (vsBaseline > 0 ? "+" : "") + vsBaseline.toFixed(1) + "%";
    const vsHttpStr =
      (vsHttpNative > 0 ? "+" : "") + vsHttpNative.toFixed(1) + "%";
    const perfStr = performance.toFixed(1) + "%";

    console.log(
      "| " +
        result.name.padEnd(20) +
        "| " +
        vsBaselineStr.padEnd(15) +
        "| " +
        vsHttpStr.padEnd(15) +
        "| " +
        perfStr.padEnd(12) +
        "|"
    );
  });
  console.log("=".repeat(80));
}

// Função para mostrar ranking
export function showRanking(results: BenchmarkResult[]) {
  console.log("\n🏅 RANKING DE PERFORMANCE");
  console.log("=".repeat(30));
  const sortedResults = results.sort(
    (a, b) => b.requests.average - a.requests.average
  );
  sortedResults.forEach((result, index) => {
    const medal =
      index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "🏅";
    console.log(
      `${medal} ${index + 1}. ${result.name}: ${result.requests.average.toFixed(
        2
      )} req/s`
    );
  });
}

// Função para mostrar análise de performance
export function showPerformanceAnalysis(results: BenchmarkResult[]) {
  console.log("\n📈 ANÁLISE DE PERFORMANCE");
  console.log("=".repeat(30));
  const sortedResults = results.sort(
    (a, b) => b.requests.average - a.requests.average
  );
  const fastest = sortedResults[0];
  const slowest = sortedResults[sortedResults.length - 1];
  const difference =
    ((fastest.requests.average - slowest.requests.average) /
      slowest.requests.average) *
    100;

  console.log(
    `🚀 Mais rápido: ${fastest.name} (${fastest.requests.average.toFixed(
      2
    )} req/s)`
  );
  console.log(
    `🐌 Mais lento: ${slowest.name} (${slowest.requests.average.toFixed(
      2
    )} req/s)`
  );
  console.log(`📊 Diferença: ${difference.toFixed(2)}%`);
}
