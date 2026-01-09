import { Elysia } from "elysia";
import { yoga } from "@elysiajs/graphql-yoga";
import { createSchema } from "graphql-yoga";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";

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
    })
  )
  .get("/health", () => {
    return { status: "ok", server: "elysia-yoga-bun" };
  })
  .listen(4028);

console.log("🚀 Elysia + Yoga GraphQL Server (Bun) rodando em http://localhost:4028");
console.log(`📊 GraphQL Playground: http://localhost:4028/graphql`);
console.log("- GET /health");


