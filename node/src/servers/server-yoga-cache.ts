import { createSchema, createYoga } from "graphql-yoga";
import { useResponseCache } from "@envelop/response-cache";
import { useParserCache } from "@envelop/parser-cache";
import { useValidationCache } from "@envelop/validation-cache";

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
    plugins: [
      // Cache parsed queries
      useParserCache(),

      // Cache validation results
      useValidationCache(),

      // Cache responses (in-memory)
      useResponseCache({
        // Cache for 1 minute
        ttl: 60000,
        // Cache based on query + variables
        session: () => null,
      }),
    ],

    // Performance optimizations
    logging: false, // Disable logging for performance
    cors: false, // Disable CORS for performance
    graphiql: false, // Disable GraphiQL for performance
  });

  const server = createServer(yoga);

  // Optimize server settings
  server.keepAliveTimeout = 5000;
  server.headersTimeout = 6000;

  server.listen(4003, () => {
    console.log("GraphQL Yoga Cache running on http://localhost:4003/graphql");
  });
}

bootstrap();
