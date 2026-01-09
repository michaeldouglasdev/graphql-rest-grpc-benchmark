import { exec } from "child_process";
import { promisify } from "util";
import chalk from "chalk";

const execAsync = promisify(exec);

export interface K6Result {
  name: string;
  rps: number;
  avgLatency: number;
  p95Latency: number;
  p99Latency: number;
  errors: number;
  errorRate: number;
  checks: {
    passed: number;
    failed: number;
    passRate: number;
  };
  dataReceived: number;
  dataSent: number;
}

export interface K6Config {
  vus: number;
  duration: string;
  script: string;
}

// Mapeamento de servidores para scripts K6
export const k6ServerMap: Record<string, string> = {
  "Yoga Normal": "yoga-normal.js",
  "Yoga JIT": "yoga-jit.js",
  "Yoga Cache": "yoga-cache.js",
  "Yoga Persisted": "yoga-persisted.js",
  "Yoga JIT Cache": "yoga-jit-cache.js",
  "Yoga + Fastify": "yoga-fastify.js",
  "Yoga Bun": "yoga-bun.js",
  "Yoga Bun JIT": "yoga-bun-jit.js",
  "Yoga Bun Persisted": "yoga-bun-persisted.js",
  "Yoga Bun JIT + Persisted": "yoga-bun-jit-persisted.js",
  "Yoga Node JIT + Persisted": "yoga-node-jit-persisted.js",
  Apollo: "apollo.js",
  "Apollo Router": "apollo-router.js",
  WunderGraph: "wundergraph.js",
  Gqlgen: "gqlgen.js",
  "Gqlgen Persisted": "gqlgen-persisted.js",
  "Express Normal": "express-normal.js",
  "Express Otimizado": "express-optimized.js",
  "Express Super Otimizado": "express-super-optimized.js",
  "HTTP Nativo": "http-native.js",
  Fastify: "fastify.js",
  "Gin REST": "gin-rest.js",
};

export async function runK6Benchmark(
  serverName: string,
  config: K6Config
): Promise<K6Result> {
  const scriptName = k6ServerMap[serverName];
  if (!scriptName) {
    throw new Error(`Script K6 não encontrado para servidor: ${serverName}`);
  }

  const scriptPath = `../k6-scripts/${scriptName}`;

  console.log(chalk.cyan(`🔄 Executando K6 para ${serverName}...`));
  console.log(chalk.blue(`📄 Script: ${scriptName}`));
  console.log(chalk.blue(`⚙️  Config: ${config.vus} VUs, ${config.duration}`));

  try {
    // Executar K6 com output JSON
    const { stdout, stderr } = await execAsync(
      `k6 run --out json=temp-k6-output.json ${scriptPath}`,
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          K6_VUS: config.vus.toString(),
          K6_DURATION: config.duration,
        },
      }
    );

    // Ler e parsear o output JSON
    const fs = await import("fs");
    const jsonContent = fs.readFileSync("temp-k6-output.json", "utf8");

    // K6 gera múltiplas linhas JSON, precisamos parsear cada linha
    const lines = jsonContent.trim().split("\n");
    const k6Output = lines
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch (e) {
          return null;
        }
      })
      .filter((item) => item !== null);

    // Limpar arquivo temporário
    fs.unlinkSync("temp-k6-output.json");

    // Parsear métricas do K6
    const result = parseK6Output(k6Output, serverName);

    console.log(chalk.green(`✅ ${serverName} concluído`));
    return result;
  } catch (error) {
    console.log(chalk.red(`❌ Erro executando K6 para ${serverName}:`));
    console.log(chalk.red(error.message));
    throw error;
  }
}

function parseK6Output(k6Output: any, serverName: string): K6Result {
  // K6 output é um array de métricas
  const metrics = k6Output;

  // Encontrar métricas específicas
  const httpReqs = metrics.find((m: any) => m.metric === "http_reqs");
  const httpReqDuration = metrics.find(
    (m: any) => m.metric === "http_req_duration"
  );
  const httpReqFailed = metrics.find(
    (m: any) => m.metric === "http_req_failed"
  );
  const dataReceived = metrics.find((m: any) => m.metric === "data_received");
  const dataSent = metrics.find((m: any) => m.metric === "data_sent");
  const checks = metrics.find((m: any) => m.metric === "checks");

  // Calcular RPS (requests per second)
  const totalRequests = httpReqs?.data?.values?.length || 0;
  const duration = parseDuration(process.env.K6_DURATION || "10s");
  const rps = totalRequests / duration;

  // Calcular latências
  const durations = httpReqDuration?.data?.values || [];
  const avgLatency =
    durations.length > 0
      ? durations.reduce((sum: number, val: any) => sum + val.value, 0) /
        durations.length
      : 0;

  const sortedDurations = durations
    .map((d: any) => d.value)
    .sort((a: number, b: number) => a - b);
  const p95Index = Math.floor(sortedDurations.length * 0.95);
  const p99Index = Math.floor(sortedDurations.length * 0.99);

  const p95Latency = sortedDurations[p95Index] || 0;
  const p99Latency = sortedDurations[p99Index] || 0;

  // Calcular erros
  const failedRequests =
    httpReqFailed?.data?.values?.reduce(
      (sum: number, val: any) => sum + val.value,
      0
    ) || 0;
  const errorRate =
    totalRequests > 0 ? (failedRequests / totalRequests) * 100 : 0;

  // Calcular checks
  const checkData = checks?.data?.values || [];
  const passedChecks = checkData.filter(
    (c: any) => c.tags?.status === "ok"
  ).length;
  const failedChecks = checkData.filter(
    (c: any) => c.tags?.status === "fail"
  ).length;
  const totalChecks = passedChecks + failedChecks;
  const passRate = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 100;

  // Calcular dados
  const totalDataReceived =
    dataReceived?.data?.values?.reduce(
      (sum: number, val: any) => sum + val.value,
      0
    ) || 0;
  const totalDataSent =
    dataSent?.data?.values?.reduce(
      (sum: number, val: any) => sum + val.value,
      0
    ) || 0;

  return {
    name: serverName,
    rps: Math.round(rps * 100) / 100,
    avgLatency: Math.round(avgLatency * 100) / 100,
    p95Latency: Math.round(p95Latency * 100) / 100,
    p99Latency: Math.round(p99Latency * 100) / 100,
    errors: Math.round(failedRequests),
    errorRate: Math.round(errorRate * 100) / 100,
    checks: {
      passed: passedChecks,
      failed: failedChecks,
      passRate: Math.round(passRate * 100) / 100,
    },
    dataReceived: Math.round(totalDataReceived),
    dataSent: Math.round(totalDataSent),
  };
}

function parseDuration(duration: string): number {
  const match = duration.match(/(\d+)([smh])/);
  if (!match) return 10;

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "s":
      return value;
    case "m":
      return value * 60;
    case "h":
      return value * 3600;
    default:
      return 10;
  }
}

export function displayK6Results(results: K6Result[]): void {
  console.log(chalk.bold.blue("\n📊 RESULTADOS K6 BENCHMARKS"));
  console.log("=".repeat(100));

  // Cabeçalho da tabela
  console.log(
    chalk.bold(
      "Servidor".padEnd(25) +
        "RPS".padEnd(12) +
        "Avg Lat".padEnd(12) +
        "P95 Lat".padEnd(12) +
        "P99 Lat".padEnd(12) +
        "Erros".padEnd(10) +
        "Checks".padEnd(12) +
        "Data (MB)".padEnd(15)
    )
  );
  console.log("-".repeat(100));

  // Dados dos resultados
  results.forEach((result) => {
    const dataMB = (
      (result.dataReceived + result.dataSent) /
      1024 /
      1024
    ).toFixed(2);

    console.log(
      result.name.padEnd(25) +
        `${result.rps} req/s`.padEnd(12) +
        `${result.avgLatency}ms`.padEnd(12) +
        `${result.p95Latency}ms`.padEnd(12) +
        `${result.p99Latency}ms`.padEnd(12) +
        `${result.errors}`.padEnd(10) +
        `${result.checks.passRate}%`.padEnd(12) +
        `${dataMB} MB`.padEnd(15)
    );
  });

  console.log("\n" + "=".repeat(100));
}
