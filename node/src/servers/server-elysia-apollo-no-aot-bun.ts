import { Elysia } from "elysia";
import { apollo, gql } from "@elysiajs/apollo";
import { readFileSync } from "fs";
import { join } from "path";
import { resolvers } from "../resolvers";

// Bun usa import.meta.dir
const dir = import.meta.dir;

const typeDefs = readFileSync(join(dir, "../schema.graphql"), "utf-8");

// Elysia com AOT desabilitado (aot: false)
const app = new Elysia()
  .use(
    apollo({
      typeDefs: gql(typeDefs),
      resolvers,
      introspection: false,
      includeStacktraceInErrorResponses: false,
      enablePlayground: false,
    })
  )
  .get("/health", () => {
    return { status: "ok", server: "elysia-apollo-no-aot-bun" };
  })
  .listen(4038);

console.log(
  "🚀 Elysia + Apollo GraphQL Server (No AOT Bun) rodando em http://localhost:4038"
);
console.log(`📊 GraphQL Playground: http://localhost:4038/graphql`);
console.log("- GET /health");
console.log("\n⚠️  AOT (Ahead-Of-Time compilation) desabilitado");
