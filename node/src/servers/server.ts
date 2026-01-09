import { createSchema, createYoga } from "graphql-yoga";

import { readFileSync } from "node:fs";
import { join } from "path";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { createServer } from "node:http";

async function bootstrap() {
  const typeDefs = parse(
    readFileSync(join(__dirname, "../schema.graphql"), { encoding: "utf-8" })
  );

  const schema = createSchema({
    typeDefs,
    resolvers: resolvers,
  });

  const yoga = createYoga({
    schema,
  });

  const server = createServer(yoga);
  server.listen(4001, () => {
    console.log("GraphQL Yoga running on http://localhost:4001/graphql");
  });
}

bootstrap();
