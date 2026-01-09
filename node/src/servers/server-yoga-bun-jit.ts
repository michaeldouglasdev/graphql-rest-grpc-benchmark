import { createYoga } from "graphql-yoga";
import { createSchema } from "graphql-yoga";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";
import { parse } from "graphql";
import { useGraphQlJit } from "@envelop/graphql-jit";

const typeDefs = parse(
  readFileSync(join(__dirname, "../schema.graphql"), { encoding: "utf-8" })
);

const schema = createSchema({
  typeDefs,
  resolvers,
});

const yoga = createYoga({
  schema,
  logging: false,
  graphiql: false,
  cors: {
    origin: "*",
    credentials: true,
  },
  plugins: [useGraphQlJit()],
});

const server = Bun.serve({
  port: 4011,
  fetch: yoga,
});

console.log(
  `🚀 Yoga Bun JIT server running on http://localhost:${server.port}/graphql`
);
