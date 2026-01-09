import { Elysia } from "elysia";
import { yoga } from "@elysiajs/graphql-yoga";
import { createSchema } from "graphql-yoga";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";
import { useGraphQlJit } from "@envelop/graphql-jit";

// Bun usa import.meta.dir
const dir = import.meta.dir;

const typeDefs = parse(readFileSync(join(dir, "../schema.graphql"), "utf-8"));

const schema = createSchema({
  typeDefs,
  resolvers,
});

const app = new Elysia()
  .use(
    yoga({
      schema: schema as any,
      plugins: [useGraphQlJit()],
    })
  )
  .get("/health", () => {
    return { status: "ok", server: "elysia-yoga-jit-bun" };
  })
  .listen(4030);

console.log(
  "🚀 Elysia + Yoga GraphQL Server (JIT Bun) rodando em http://localhost:4030"
);
console.log(`📊 GraphQL Playground: http://localhost:4030/graphql`);
console.log("- GET /health");
