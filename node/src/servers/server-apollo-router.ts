import {
  startFederationServer,
  stopFederationServer,
} from "./server-federation";

async function startApolloRouter() {
  console.log("🚀 Iniciando Apollo Router (Federation)...");

  try {
    const started = await startFederationServer();
    if (started) {
      console.log("✅ Apollo Router iniciado com sucesso!");
      console.log("📊 Apollo Router rodando na porta 4000");
      console.log("📡 Subgraphs rodando nas portas 8081-8085");
    } else {
      console.error("❌ Falha ao iniciar Apollo Router");
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Erro ao iniciar Apollo Router:", error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Parando Apollo Router...");
  await stopFederationServer();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n🛑 Parando Apollo Router...");
  await stopFederationServer();
  process.exit(0);
});

startApolloRouter();
