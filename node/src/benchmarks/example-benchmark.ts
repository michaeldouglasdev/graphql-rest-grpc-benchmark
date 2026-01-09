import autocannon from "autocannon";

// Exemplo básico de benchmark usando Autocannon
async function simpleBenchmark() {
  console.log("🚀 EXEMPLO DE BENCHMARK SIMPLES");
  console.log("=".repeat(50));

  try {
    // Teste GraphQL
    console.log("\n📊 Testando GraphQL...");
    const gqlResult = await autocannon({
      url: "http://localhost:4001/graphql",
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: `
          query {
            me {
              id
              name
              email
            }
          }
        `,
      }),
      connections: 5,
      duration: 5,
    });

    console.log(`✅ GraphQL: ${gqlResult.requests.average.toFixed(2)} req/s`);

    // Teste REST
    console.log("\n📊 Testando REST...");
    const restResult = await autocannon({
      url: "http://localhost:4010/me",
      method: "GET",
      connections: 5,
      duration: 5,
    });

    console.log(`✅ REST: ${restResult.requests.average.toFixed(2)} req/s`);

    // Comparação simples
    console.log("\n🔍 COMPARAÇÃO:");
    const diff =
      ((gqlResult.requests.average - restResult.requests.average) /
        restResult.requests.average) *
      100;
    console.log(
      `GraphQL é ${diff > 0 ? "+" : ""}${diff.toFixed(2)}% ${
        diff > 0 ? "mais rápido" : "mais lento"
      } que REST`
    );
  } catch (error) {
    console.error("❌ Erro durante benchmark:", error);
  }
}

// Exemplo de benchmark com diferentes cenários
async function scenarioBenchmark() {
  console.log("\n🎭 BENCHMARK DE CENÁRIOS");
  console.log("=".repeat(50));

  const scenarios = [
    {
      name: "GraphQL - Dados Completos",
      url: "http://localhost:4001/graphql",
      method: "POST" as const,
      body: JSON.stringify({
        query: `
          query {
            me {
              id
              name
              cpf
              email
              dateOfBirth
              avatar
              address {
                id
                name
                country
                state
                city
                district
                street
                number
                complement
              }
            }
          }
        `,
      }),
    },
    {
      name: "REST - Dados Completos",
      url: "http://localhost:4010/me-with-address",
      method: "GET" as const,
    },
    {
      name: "GraphQL - Dados Básicos",
      url: "http://localhost:4001/graphql",
      method: "POST" as const,
      body: JSON.stringify({
        query: `
          query {
            me {
              id
              name
              email
            }
          }
        `,
      }),
    },
    {
      name: "REST - Dados Básicos",
      url: "http://localhost:4010/me",
      method: "GET" as const,
    },
  ];

  const results = [];

  for (const scenario of scenarios) {
    try {
      console.log(`\n🧪 Testando: ${scenario.name}`);

      const result = await autocannon({
        url: scenario.url,
        method: scenario.method,
        headers:
          scenario.method === "POST"
            ? { "content-type": "application/json" }
            : {},
        body: scenario.body,
        connections: 3,
        duration: 3,
      });

      results.push({
        name: scenario.name,
        requestsPerSecond: result.requests.average,
        latency: result.latency.average,
        throughput: result.throughput.average,
      });

      console.log(`   📈 ${result.requests.average.toFixed(2)} req/s`);
      console.log(`   ⏱️  ${result.latency.average.toFixed(2)} ms`);
    } catch (error) {
      console.error(`   ❌ Erro: ${error.message}`);
    }
  }

  // Relatório final
  console.log("\n📊 RELATÓRIO FINAL:");
  console.log("=".repeat(50));

  results.forEach((result, index) => {
    console.log(`${index + 1}. ${result.name}`);
    console.log(`   Requests/s: ${result.requestsPerSecond.toFixed(2)}`);
    console.log(`   Latência: ${result.latency.toFixed(2)} ms`);
    console.log(`   Throughput: ${result.throughput.toFixed(2)} bytes/s`);
    console.log("");
  });
}

async function main() {
  console.log("🎯 EXEMPLOS DE BENCHMARK");
  console.log("=".repeat(50));
  console.log("Este script demonstra diferentes tipos de benchmark");
  console.log("");

  await simpleBenchmark();
  await scenarioBenchmark();

  console.log("\n✨ Exemplos concluídos!");
  console.log("Para benchmarks mais avançados, use:");
  console.log("- yarn benchmark        (benchmark completo)");
  console.log("- yarn benchmark:ab     (Apache Bench)");
  console.log("- yarn benchmark:artillery (testes de carga)");
}

if (require.main === module) {
  main();
}

export { simpleBenchmark, scenarioBenchmark };

