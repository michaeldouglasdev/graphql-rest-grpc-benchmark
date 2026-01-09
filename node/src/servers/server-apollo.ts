import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

import { readFileSync } from "node:fs";
import { join } from "path";
import { resolvers } from "../resolvers";

async function bootstrap() {
  const typeDefs = readFileSync(join(__dirname, "../schema.graphql"), {
    encoding: "utf-8",
  });

  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 4015 },
  });
  console.log(`Apollo Server running on ${url}`);
}

bootstrap().catch((error) => {
  console.error("Error starting Apollo server:", error);
  process.exit(1);
});
