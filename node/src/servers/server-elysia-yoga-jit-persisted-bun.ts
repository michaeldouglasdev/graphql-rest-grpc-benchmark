import { Elysia } from "elysia";
import { yoga } from "@elysiajs/graphql-yoga";
import { createSchema } from "graphql-yoga";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";
import { usePersistedOperations } from "@graphql-yoga/plugin-persisted-operations";
import { persistedQueries } from "../persisted-queries";
import { useGraphQlJit } from "@envelop/graphql-jit";

// Bun usa import.meta.dir
const dir = import.meta.dir;

const typeDefs = parse(
  readFileSync(join(dir, "../schema.graphql"), "utf-8")
);

const schema = createSchema({
  typeDefs,
  resolvers,
});

const app = new Elysia()
  .use(
    yoga({
      schema: schema as any,
      plugins: [
        usePersistedOperations({
          getPersistedOperation: async (hash: string) => {
            const query = persistedQueries[hash];
            return query;
          },
          allowArbitraryOperations: false,
          skipDocumentValidation: true,
        }),
        useGraphQlJit(),
      ],
    })
  )
  .get("/health", () => {
    return { status: "ok", server: "elysia-yoga-jit-persisted-bun" };
  })
  .listen(4034);

console.log("🚀 Elysia + Yoga GraphQL Server (JIT + Persisted Bun) rodando em http://localhost:4034");
console.log(`📊 GraphQL Playground: http://localhost:4034/graphql`);
console.log("- GET /health");


