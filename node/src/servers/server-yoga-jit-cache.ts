import { createSchema, createYoga } from "graphql-yoga";
import { useGraphQlJit } from "@envelop/graphql-jit";
import { useResponseCache } from "@envelop/response-cache";
import { useParserCache } from "@envelop/parser-cache";
import { useValidationCache } from "@envelop/validation-cache";
import { join } from "path";
import { readFileSync } from "node:fs";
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
    plugins: [
      // JIT compilation for faster execution
      useGraphQlJit(),

      // Cache parsed queries
      useParserCache(),

      // Cache validation results
      useValidationCache(),

      // Cache responses (in-memory)
      useResponseCache({
        ttl: 60000,
        // Cache based on query + variables
        session: () => null,
      }),
    ],

    logging: false,
    cors: false,
    graphiql: false,
  });

  const server = createServer(yoga);

  // Optimize server settings
  server.keepAliveTimeout = 5000;
  server.headersTimeout = 6000;

  server.listen(4005, () => {
    console.log(
      "GraphQL Yoga JIT Cache running on http://localhost:4005/graphql"
    );
  });
}

bootstrap();
