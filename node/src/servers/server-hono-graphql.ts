import { Hono } from "hono";
import { createYoga } from "graphql-yoga";
import { createSchema } from "graphql-yoga";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";

// Bun usa import.meta.dir
const dir = import.meta.dir;

const typeDefs = parse(readFileSync(join(dir, "../schema.graphql"), "utf-8"));

const schema = createSchema({
  typeDefs,
  resolvers,
});

// Criar Yoga GraphQL
const yoga = createYoga({
  schema: schema as any,
  graphiql: false,
  logging: false,
});

const app = new Hono();

// Endpoint GraphQL
app.all("/graphql", async (c) => {
  const request = new Request(c.req.url, {
    method: c.req.method,
    headers: c.req.header(),
    body:
      c.req.method !== "GET" && c.req.method !== "HEAD"
        ? await c.req.text()
        : undefined,
  });

  const response = await yoga.fetch(request);
  return response;
});

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok", server: "hono-graphql" });
});

const port = 4044;
Bun.serve({
  fetch: app.fetch,
  port,
});

console.log(`🚀 Hono GraphQL Server (Bun) rodando em http://localhost:${port}`);
console.log(`📊 GraphQL Endpoint: http://localhost:${port}/graphql`);
console.log("- GET /health");
