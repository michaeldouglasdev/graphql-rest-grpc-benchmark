import { createSchema, createYoga } from "graphql-yoga";

import { readFileSync } from "node:fs";
import { join } from "path";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { createServer } from "node:http";
import { useGraphQlJit } from "@envelop/graphql-jit";
import { useDeferStream } from "@graphql-yoga/plugin-defer-stream";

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
    plugins: [useDeferStream()],
  });

  const server = createServer(yoga);
  server.listen(4002, () => {
    console.log("GraphQL Yoga JIT running on http://localhost:4002/graphql");
  });
}

bootstrap();
