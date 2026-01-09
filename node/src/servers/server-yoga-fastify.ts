import fastify, { FastifyReply, FastifyRequest } from "fastify";
import {
  createSchema,
  createYoga,
  useExecutionCancellation,
} from "graphql-yoga";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { readFileSync } from "node:fs";
import { join } from "path";

const typeDefs = parse(
  readFileSync(join(__dirname, "../schema.graphql"), { encoding: "utf-8" })
);
const schema = createSchema({
  typeDefs,
  resolvers,
});

const app = fastify({ logger: false });

// Criar instância do Yoga
const yoga = createYoga<{
  req?: FastifyRequest;
  reply?: FastifyReply;
}>({
  plugins: [useExecutionCancellation()],
  schema: schema,
});

app.addContentTypeParser("multipart/form-data", {}, (_req, _payload, done) =>
  done(null)
);

// Registrar rota do GraphQL
app.route({
  // Bind to the Yoga's endpoint to avoid rendering on any path
  url: yoga.graphqlEndpoint,
  method: ["GET", "POST", "OPTIONS"],
  handler: (req, reply) =>
    yoga.handleNodeRequestAndResponse(req, reply, {
      req,
      reply,
    }),
});

// Health check
app.get("/health", async (request, reply) => {
  return { status: "ok", server: "yoga-fastify" };
});

const start = async () => {
  try {
    await app.listen({ port: 4006, host: "0.0.0.0" });
    console.log("🚀 Yoga + Fastify Server rodando em http://localhost:4006");
    console.log(
      `📊 GraphQL Playground: http://localhost:4006${yoga.graphqlEndpoint}`
    );
    console.log("- GET /health");
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
