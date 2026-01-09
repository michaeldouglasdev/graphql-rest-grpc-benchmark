import { createYoga } from "graphql-yoga";
import { createSchema } from "graphql-yoga";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";

const typeDefs = readFileSync(join(__dirname, "../schema.graphql"), "utf8");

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
});

const server = Bun.serve({
  port: 4010,
  fetch: yoga,
});

console.log(`🚀 Yoga Bun server running on http://localhost:${server.port}/graphql`);

