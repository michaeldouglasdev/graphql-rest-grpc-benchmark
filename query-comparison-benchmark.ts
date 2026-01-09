#!/usr/bin/env node

import { runAllQueryComparisons } from "./node/src/benchmarks/benchmark-query-comparison";
import { BenchmarkConfig } from "./node/src/benchmark-utils";

async function main(): Promise<void> {
  console.log("🔍 BENCHMARK DE COMPARAÇÃO DE QUERIES GRAPHQL");
  console.log("=".repeat(60));
  console.log("Testando overhead de queries complexas vs simples");
  console.log("Query Simples: me { id name email }");
  console.log(
    "Query Complexa: homeScreenQuery (com services, categories, products)"
  );
  console.log("");

  const config: BenchmarkConfig = {
    connections: 10,
    duration: 10,
    pipelining: 1,
  };

  try {
    const results = await runAllQueryComparisons(config);
    console.log("\n✅ Benchmark concluído!");
  } catch (error) {
    console.error("❌ Erro no benchmark:", error);
  }
}

main().catch(console.error);

