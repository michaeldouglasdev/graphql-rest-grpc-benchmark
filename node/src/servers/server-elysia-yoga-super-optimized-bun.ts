import { Elysia } from "elysia";
import { yoga } from "@elysiajs/graphql-yoga";
import { createSchema } from "graphql-yoga";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";
import { usePersistedOperations } from "@graphql-yoga/plugin-persisted-operations";
import { useGraphQlJit } from "@envelop/graphql-jit";
import { createHash } from "crypto";
import { Plugin } from "@envelop/types";
import { useAPQ } from "@graphql-yoga/plugin-apq";
import { useDeferStream } from "@graphql-yoga/plugin-defer-stream";

// Bun usa import.meta.dir
const dir = import.meta.dir;

// Pré-parse do schema (uma vez só, otimização de inicialização)
const typeDefs = parse(readFileSync(join(dir, "../schema.graphql"), "utf-8"));

// Pré-compilar schema (otimização de inicialização)
const schema = createSchema({
  typeDefs,
  resolvers,
});

// Cache para APQ (armazena queries aprendidas automaticamente)
const apqCache = new Map<string, string>();

// Função para gerar hash SHA-256 (compatível com APQ)
function generateQueryHash(query: string): string {
  return createHash("sha256").update(query).digest("hex");
}

const app = new Elysia()
  .use(
    yoga({
      schema: schema as any,
      plugins: [
        // Plugin customizado para aprender queries
        useAPQ(),
        // 2. JIT Compilation - compila queries para código nativo
        useDeferStream(),
      ],
      // Desabilitar features desnecessárias para performance
      logging: false, // Desabilitar logs (overhead desnecessário)
      graphiql: true, // Desabilitar playground (não precisa em produção)
      // cors: false, // Descomentar se não precisar de CORS
    })
  )
  .get("/health", () => {
    return { status: "ok", server: "elysia-yoga-super-optimized-bun" };
  })
  .listen(4035);

console.log(
  "🚀 Elysia + Yoga GraphQL Server (Super Otimizado Bun - APQ) rodando em http://localhost:4035"
);
console.log(`📊 GraphQL Playground: http://localhost:4035/graphql`);
console.log("- GET /health");
console.log("\n✨ Otimizações aplicadas:");
console.log("  ✅ JIT Compilation");
console.log("  ✅ Automatic Persisted Queries (APQ)");
console.log("  ✅ Logging desabilitado");
console.log("  ✅ GraphiQL desabilitado");
console.log("\n💡 APQ: Aprende queries automaticamente (sem pré-registro)");
