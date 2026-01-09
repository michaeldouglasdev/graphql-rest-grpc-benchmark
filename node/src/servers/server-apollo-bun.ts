import { ApolloServer } from "@apollo/server";
import { HeaderMap } from "@apollo/server";
import { Elysia, t } from "elysia";
import { gql } from "@elysiajs/apollo";
import { readFileSync } from "fs";
import { join } from "path";
import { resolvers } from "../resolvers";
import apolloElysia from "../elysia-apollo-plugin";
import { apolloServerPluginJIT } from "../apollo-jit";

// Bun usa import.meta.dir
const dir = import.meta.dir;

// Usar gql() para parsear typeDefs (otimização similar ao plugin)
const typeDefs = readFileSync(join(dir, "../schema.graphql"), "utf-8");

// Handler para Apollo Sandbox (playground) - GET /graphql
const playground = async () => {
  // Retornar HTML simples do Apollo Sandbox
  return new Response(
    `<!DOCTYPE html>
<html>
<head>
  <title>Apollo Sandbox</title>
  <script src="https://embeddable-sandbox.cdn.apollographql.com/_latest/embeddable-sandbox.umd.production.min.js"></script>
</head>
<body>
  <div id="sandbox" style="position: fixed; top: 0; right: 0; bottom: 0; left: 0;"></div>
  <script>
    new window.EmbeddedSandbox({
      target: '#sandbox',
      initialEndpoint: window.location.origin + '/graphql',
    });
  </script>
</body>
</html>`,
    {
      headers: { "Content-Type": "text/html" },
    }
  );
};

const app = new Elysia()

  .use(
    apolloElysia({
      typeDefs: gql(typeDefs),
      resolvers,
      includeStacktraceInErrorResponses: false,
      persistedQueries: {
        ttl: null,
      },
    })
  )

  .get("/health", () => {
    return { status: "ok", server: "apollo-bun" };
  })
  .listen(4042);

console.log(
  "🚀 Apollo GraphQL Server (Bun - sem plugin Elysia) rodando em http://localhost:4042"
);
console.log(`📊 GraphQL Endpoint: http://localhost:4042/graphql`);
console.log(`📊 Apollo Sandbox: http://localhost:4042/graphql`);
console.log("- GET /health");
