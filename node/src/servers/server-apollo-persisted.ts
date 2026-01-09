import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { readFileSync } from "node:fs";
import { join } from "path";
import { resolvers } from "./resolvers";
import { getQueryByHash } from "./persisted-queries";

async function bootstrap() {
  const typeDefs = readFileSync(join(__dirname, "../schema.graphql"), {
    encoding: "utf-8",
  });

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    // Enable Persisted Queries for better performance
    plugins: [
      {
        requestDidStart() {
          return {
            willSendResponse(requestContext) {
              // Add cache headers for persisted queries
              requestContext.response.http.headers.set(
                "Cache-Control",
                "public, max-age=3600"
              );
            },
          };
        },
      },
    ],
    // Optimize for performance
    introspection: false,
    includeStacktraceInErrorResponses: false,
    // Enable query complexity analysis
    plugins: [
      {
        requestDidStart() {
          return {
            didResolveOperation(requestContext) {
              // Handle Persisted Queries
              if (requestContext.request.extensions?.persistedQuery) {
                const hash =
                  requestContext.request.extensions.persistedQuery.sha256Hash;
                const query = getQueryByHash(hash);

                if (query) {
                  // Replace the query with the persisted one
                  requestContext.request.query = query;
                  console.log(
                    `✅ Persisted query found for hash: ${hash.substring(
                      0,
                      16
                    )}...`
                  );
                } else {
                  throw new Error(
                    `Persisted query not found for hash: ${hash}`
                  );
                }
              }

              // Simple query complexity check
              const query = requestContext.request.query;
              if (query && query.length > 1000) {
                throw new Error("Query too complex");
              }
            },
          };
        },
      },
    ],
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 4003 },
    context: async ({ req }) => {
      // Add request context for persisted queries
      return {
        request: req,
        persistedQuery:
          req.headers["apollo-require-persisted-query"] === "true",
      };
    },
  });

  console.log(`Apollo Server with Persisted Queries running on ${url}`);
}

bootstrap().catch((error) => {
  console.error("Error starting Apollo server with persisted queries:", error);
  process.exit(1);
});
