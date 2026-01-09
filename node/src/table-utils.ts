import Table from "cli-table";
import chalk from "chalk";

export interface BenchmarkResult {
  name: string;
  totalTimeMs: number;
  totalRequests: number;
  latency: { average: number; p50: number; p90: number; p99: number };
  errors: number;
  timeouts: number;
  cpuUsage?: number;
  memoryUsage?: number;
}

export interface ComparisonResult {
  name: string;
  totalTimeMs: number;
  totalRequests: number;
  errors: number;
  timeouts: number;
}

export function createResultsTable(
  results: BenchmarkResult[],
  title: string
): void {
  console.log(chalk.bold.blue(`\n${title}`));

  // Calcular largura dinâmica da coluna Servidor
  const maxNameLength = Math.max(
    ...results.map(r => r.name.length),
    25 // mínimo de 25 caracteres
  );
  const serverColWidth = Math.min(maxNameLength + 5, 50); // máximo de 50 caracteres

  // Criar tabela usando cli-table
  const table = new Table({
    head: [
      chalk.bold("Servidor"),
      chalk.bold("Tempo Total"),
      chalk.bold("Requests"),
      chalk.bold("Erros"),
      chalk.bold("Timeouts"),
      chalk.bold("Latência P50"),
      chalk.bold("Latência P99"),
    ],
    colWidths: [serverColWidth, 15, 12, 8, 10, 15, 15],
  });

  // Ordenar resultados por tempo total (mais rápido primeiro)
  const sortedResults = [...results].sort(
    (a, b) => a.totalTimeMs - b.totalTimeMs
  );

  sortedResults.forEach((result, index) => {
    const timeSeconds = (result.totalTimeMs / 1000).toFixed(2) + "s";
    const latencyP50 = result.latency.p50.toFixed(0) + "ms";
    const latencyP99 = result.latency.p99.toFixed(0) + "ms";

    // Destacar o mais rápido
    const isFastest = index === 0;
    
    // Formatar nome do servidor com indicador visual para (5 req)
    let displayName = result.name;
    const isFiveReq = result.name.includes("(5 req)");
    if (isFiveReq) {
      // Adicionar emoji e destacar
      displayName = chalk.yellow("🔄 ") + displayName;
    }
    
    const serverName = isFastest
      ? chalk.green.bold(displayName)
      : isFiveReq
      ? chalk.yellow(displayName)
      : chalk.blue(displayName);
    const timeDisplay = isFastest ? chalk.green.bold(timeSeconds) : timeSeconds;

    // Destacar erros se houver
    const errorsDisplay =
      result.errors > 0
        ? chalk.red(result.errors.toString())
        : chalk.green(result.errors.toString());
    const timeoutsDisplay =
      result.timeouts > 0
        ? chalk.red(result.timeouts.toString())
        : chalk.green(result.timeouts.toString());

    table.push([
      serverName,
      timeDisplay,
      result.totalRequests.toString(),
      errorsDisplay,
      timeoutsDisplay,
      latencyP50,
      latencyP99,
    ]);
  });

  console.log(table.toString());
}

export function createComparisonTable(
  graphqlResults: ComparisonResult[],
  restResults: ComparisonResult[],
  title: string
): void {
  console.log(chalk.bold.yellow(`\n${title}`));

  const comparisonTable = new Table({
    head: [
      chalk.bold("Tipo"),
      chalk.bold("Tempo Médio"),
      chalk.bold("Requests Total"),
      chalk.bold("Erros Total"),
    ],
    colWidths: [20, 20, 20, 20],
  });

  const avgGraphQLTime =
    graphqlResults.reduce((sum, r) => sum + r.totalTimeMs, 0) /
    graphqlResults.length;
  const avgRESTTime =
    restResults.reduce((sum, r) => sum + r.totalTimeMs, 0) / restResults.length;

  const graphqlTotalRequests = graphqlResults.reduce(
    (sum, r) => sum + r.totalRequests,
    0
  );
  const graphqlTotalErrors = graphqlResults.reduce(
    (sum, r) => sum + r.errors,
    0
  );
  const restTotalRequests = restResults.reduce(
    (sum, r) => sum + r.totalRequests,
    0
  );
  const restTotalErrors = restResults.reduce((sum, r) => sum + r.errors, 0);

  comparisonTable.push([
    chalk.blue("GraphQL"),
    chalk.green((avgGraphQLTime / 1000).toFixed(2) + "s"),
    graphqlTotalRequests.toString(),
    graphqlTotalErrors > 0
      ? chalk.red(graphqlTotalErrors.toString())
      : chalk.green(graphqlTotalErrors.toString()),
  ]);

  comparisonTable.push([
    chalk.blue("REST"),
    chalk.yellow((avgRESTTime / 1000).toFixed(2) + "s"),
    restTotalRequests.toString(),
    restTotalErrors > 0
      ? chalk.red(restTotalErrors.toString())
      : chalk.green(restTotalErrors.toString()),
  ]);

  console.log(comparisonTable.toString());

  const speedup = (avgRESTTime / avgGraphQLTime).toFixed(2);
  console.log(
    chalk.bold.green(
      `\n🏆 GraphQL é ${speedup}x mais rápido para processar 10k usuários!`
    )
  );
}

export function printTableLegend(): void {
  console.log(chalk.gray("\n📋 Legenda:"));
  console.log(chalk.blue("  • Nome normal = GraphQL com 1 query grande (5 recursos)"));
  console.log(chalk.yellow("  🔄 (5 req) = GraphQL estilo REST (5 queries separadas)"));
  console.log(chalk.green("  • (REST) = REST API (5 chamadas separadas)"));
}

export function createAnalysisSection(): void {
  console.log(chalk.bold.blue("\n\n🎯 ANÁLISE FINAL - RD SAÚDE"));
  console.log(chalk.blue("=".repeat(50)));
  console.log(chalk.bold.white("📊 Comparação GraphQL vs REST:"));
  console.log(chalk.green("• GraphQL: 1 query para 5 recursos"));
  console.log(chalk.yellow("• REST: 5 chamadas separadas para 5 recursos"));
  console.log(chalk.cyan("• Carga: 10.000 usuários simultâneos"));
  console.log(
    chalk.magenta(
      "• Recursos: Usuário, Serviços, Categorias, Produtos, Ofertas"
    )
  );
  console.log(chalk.blue("=".repeat(50)));
}

// Interface para o benchmark normal (throughput-based)
export interface NormalBenchmarkResult {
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

export function createNormalBenchmarkTable(
  results: NormalBenchmarkResult[],
  title: string
): void {
  console.log(chalk.bold.blue(`\n${title}`));

  // Calcular largura dinâmica da coluna Servidor
  const maxNameLength = Math.max(
    ...results.map(r => r.name.length),
    25 // mínimo de 25 caracteres
  );
  const serverColWidth = Math.min(maxNameLength + 5, 50); // máximo de 50 caracteres

  // Criar tabela usando cli-table
  const table = new Table({
    head: [
      chalk.bold("Servidor"),
      chalk.bold("Requests/s"),
      chalk.bold("Throughput"),
      chalk.bold("Latência P50"),
      chalk.bold("Latência P99"),
      chalk.bold("Erros"),
      chalk.bold("Timeouts"),
    ],
    colWidths: [serverColWidth, 15, 15, 15, 15, 8, 10],
  });

  // Ordenar resultados por requests/s (mais rápido primeiro)
  const sortedResults = [...results].sort(
    (a, b) => b.requests.average - a.requests.average
  );

  sortedResults.forEach((result, index) => {
    const requestsPerSec = result.requests.average.toFixed(1);
    const throughput =
      (result.throughput.average / 1024 / 1024).toFixed(2) + " MB/s";
    const latencyP50 = result.latency.p50.toFixed(0) + "ms";
    const latencyP99 = result.latency.p99.toFixed(0) + "ms";

    // Destacar o mais rápido
    const isFastest = index === 0;
    
    // Formatar nome do servidor com indicador visual para (5 req)
    let displayName = result.name;
    const isFiveReq = result.name.includes("(5 req)");
    if (isFiveReq) {
      // Adicionar emoji e destacar
      displayName = chalk.yellow("🔄 ") + displayName;
    }
    
    const serverName = isFastest
      ? chalk.green.bold(displayName)
      : isFiveReq
      ? chalk.yellow(displayName)
      : chalk.blue(displayName);
    const requestsDisplay = isFastest
      ? chalk.green.bold(requestsPerSec)
      : requestsPerSec;

    // Destacar erros se houver
    const errorsDisplay =
      result.errors > 0
        ? chalk.red(result.errors.toString())
        : chalk.green(result.errors.toString());
    const timeoutsDisplay =
      result.timeouts > 0
        ? chalk.red(result.timeouts.toString())
        : chalk.green(result.timeouts.toString());

    table.push([
      serverName,
      requestsDisplay,
      throughput,
      latencyP50,
      latencyP99,
      errorsDisplay,
      timeoutsDisplay,
    ]);
  });

  console.log(table.toString());
}
