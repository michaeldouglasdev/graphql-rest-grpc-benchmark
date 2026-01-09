import { exec } from "child_process";
import { promisify } from "util";
import { queries } from "../persisted-queries";

const execAsync = promisify(exec);

interface ABResult {
  name: string;
  requestsPerSecond: number;
  timePerRequest: number;
  transferRate: number;
  failedRequests: number;
  totalRequests: number;
  totalTime: number;
}

async function runAB(
  url: string,
  name: string,
  method: "GET" | "POST",
  body?: string
): Promise<ABResult> {
  console.log(`🚀 Executando Apache Bench para ${name}...`);

  let command = `ab -n 1000 -c 10 -t 10`;

  if (method === "POST") {
    command += ` -m POST -H "Content-Type: application/json"`;
    if (body) {
      command += ` -p <(echo '${body}')`;
    }
  }

  command += ` ${url}`;

  try {
    const { stdout } = await execAsync(command);

    // Parse AB output
    const requestsPerSecond = parseFloat(
      stdout.match(/Requests per second:\s+([\d.]+)/)?.[1] || "0"
    );
    const timePerRequest = parseFloat(
      stdout.match(/Time per request:\s+([\d.]+)/)?.[1] || "0"
    );
    const transferRate = parseFloat(
      stdout.match(/Transfer rate:\s+([\d.]+)/)?.[1] || "0"
    );
    const failedRequests = parseInt(
      stdout.match(/Failed requests:\s+(\d+)/)?.[1] || "0"
    );
    const totalRequests = parseInt(
      stdout.match(/Complete requests:\s+(\d+)/)?.[1] || "0"
    );
    const totalTime = parseFloat(
      stdout.match(/Time taken for tests:\s+([\d.]+)/)?.[1] || "0"
    );

    return {
      name,
      requestsPerSecond,
      timePerRequest,
      transferRate,
      failedRequests,
      totalRequests,
      totalTime,
    };
  } catch (error) {
    console.error(`❌ Erro executando AB para ${name}:`, error);
    throw error;
  }
}

async function benchmarkGraphQLAB(): Promise<ABResult> {
  const body = JSON.stringify({
    query: queries.fullUser,
  });

  return runAB("http://localhost:4001/graphql", "GraphQL", "POST", body);
}

async function benchmarkRESTAB(): Promise<ABResult> {
  return runAB("http://localhost:4010/me-with-address", "REST", "GET");
}

function printABResults(results: ABResult[]) {
  console.log("\n📊 RESULTADOS APACHE BENCH (AB)");
  console.log("=".repeat(60));

  results.forEach((result) => {
    console.log(`\n🏆 ${result.name.toUpperCase()}`);
    console.log("-".repeat(30));
    console.log(`📈 Requests/s: ${result.requestsPerSecond.toFixed(2)}`);
    console.log(
      `⏱️  Tempo por request: ${result.timePerRequest.toFixed(2)} ms`
    );
    console.log(
      `⚡ Taxa de transferência: ${result.transferRate.toFixed(2)} KB/s`
    );
    console.log(`❌ Requests falharam: ${result.failedRequests}`);
    console.log(`📊 Total de requests: ${result.totalRequests}`);
    console.log(`⏱️  Tempo total: ${result.totalTime.toFixed(2)} s`);
  });

  // Comparação
  if (results.length === 2) {
    const [gql, rest] = results;
    console.log("\n🔍 COMPARAÇÃO GRAPHQL vs REST");
    console.log("=".repeat(40));

    const reqDiff =
      ((gql.requestsPerSecond - rest.requestsPerSecond) /
        rest.requestsPerSecond) *
      100;
    const timeDiff =
      ((gql.timePerRequest - rest.timePerRequest) / rest.timePerRequest) * 100;

    console.log(
      `📊 Requests/s: GraphQL é ${reqDiff > 0 ? "+" : ""}${reqDiff.toFixed(
        2
      )}% ${reqDiff > 0 ? "mais rápido" : "mais lento"}`
    );
    console.log(
      `⏱️  Tempo por request: GraphQL é ${
        timeDiff > 0 ? "+" : ""
      }${timeDiff.toFixed(2)}% ${timeDiff > 0 ? "mais lento" : "mais rápido"}`
    );
  }
}

async function main() {
  console.log("🎯 APACHE BENCH - GRAPHQL vs REST");
  console.log("=".repeat(50));
  console.log("Certifique-se de que ambos os servidores estão rodando:");
  console.log("- GraphQL: http://localhost:4001");
  console.log("- REST: http://localhost:4010");
  console.log("");
  console.log("⚠️  Nota: Este script requer o Apache Bench (ab) instalado");
  console.log("   No macOS, ele já vem instalado por padrão");
  console.log("");

  try {
    const results: ABResult[] = [];

    // Teste GraphQL
    try {
      const gqlResult = await benchmarkGraphQLAB();
      results.push(gqlResult);
    } catch (error) {
      console.error("❌ Erro no benchmark GraphQL:", error);
    }

    // Teste REST
    try {
      const restResult = await benchmarkRESTAB();
      results.push(restResult);
    } catch (error) {
      console.error("❌ Erro no benchmark REST:", error);
    }

    if (results.length > 0) {
      printABResults(results);
    } else {
      console.error("❌ Nenhum benchmark foi executado com sucesso");
    }
  } catch (error) {
    console.error("❌ Erro geral:", error);
  }
}

main();
