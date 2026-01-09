import { Elysia } from "elysia";
import { apollo, gql } from "@elysiajs/apollo";
import { readFileSync } from "fs";
import { join } from "path";
import { resolvers } from "../resolvers";
import { createHash } from "crypto";

// Bun usa import.meta.dir
const dir = import.meta.dir;

const typeDefs = readFileSync(join(dir, "../schema.graphql"), "utf-8");

// Cache para APQ (armazena queries aprendidas automaticamente)
const apqCache = new Map<string, string>();

// Função para gerar hash SHA-256 (compatível com APQ)
function generateQueryHash(query: string): string {
  return createHash("sha256").update(query).digest("hex");
}

const app = new Elysia()
  .use(
    apollo({
      typeDefs: gql(typeDefs),
      resolvers,
      introspection: false,
      includeStacktraceInErrorResponses: false,
      enablePlayground: false,
      persistedQueries: {
        ttl: null,
      },
    })
  )
  .get("/health", () => {
    return { status: "ok", server: "elysia-apollo-apq-bun" };
  })
  .listen(4037);

console.log(
  "🚀 Elysia + Apollo GraphQL Server (APQ Bun) rodando em http://localhost:4037"
);
console.log(`📊 GraphQL Playground: http://localhost:4037/graphql`);
console.log("- GET /health");
console.log("\n✨ Otimizações aplicadas:");
console.log("  ✅ Automatic Persisted Queries (APQ)");
console.log("  ✅ Introspection desabilitado");
console.log("\n💡 APQ: Aprende queries automaticamente (sem pré-registro)");
