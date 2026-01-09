import { createSchema, createYoga } from "graphql-yoga";
import { readFileSync } from "fs";
import { join } from "path";
import { parse } from "graphql";
import { resolvers } from "../resolvers";
import { createServer } from "http";
import { usePersistedOperations } from "@graphql-yoga/plugin-persisted-operations";
import { persistedQueries } from "../persisted-queries";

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
      usePersistedOperations({
        getPersistedOperation: async (hash: string) => {
          const query = persistedQueries[hash];
          return query;
        },
        allowArbitraryOperations: false,
        skipDocumentValidation: true,
      }),
    ],
  });

  const server = createServer(yoga);
  server.listen(4004, () => {
    console.log(
      "GraphQL Yoga with Official Persisted Operations running on http://localhost:4004/graphql"
    );
  });
}

bootstrap();
