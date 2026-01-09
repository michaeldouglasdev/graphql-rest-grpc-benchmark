import { createYoga } from "graphql-yoga";
import { createSchema } from "graphql-yoga";
import { resolvers } from "../resolvers";
import { readFileSync } from "fs";
import { join } from "path";
import { parse } from "graphql";
import { usePersistedOperations } from "@graphql-yoga/plugin-persisted-operations";
import { persistedQueries } from "../persisted-queries";
import { createServer } from "node:http";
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
  plugins: [
    usePersistedOperations({
      getPersistedOperation: async (hash: string) => {
        const query = persistedQueries[hash];
        return query;
      },
      allowArbitraryOperations: false,
      skipDocumentValidation: true,
    }),
    useGraphQlJit(),
  ],
});

const server = createServer(yoga);

server.listen(4014, () => {
  console.log(
    `🚀 Yoga Node JIT + Persisted server running on http://localhost:4014/graphql`
  );
});
