import { createSchema, createYoga } from "graphql-yoga";
import { App, HttpRequest, HttpResponse } from "uWebSockets.js";
import { resolvers } from "../resolvers";
import { readFileSync } from "node:fs";
import { join } from "path";
import { parse } from "graphql";

interface ServerContext {
  req: HttpRequest;
  res: HttpResponse;
}

const typeDefs = parse(
  readFileSync(join(__dirname, "../schema.graphql"), { encoding: "utf-8" })
);

const yoga = createYoga<ServerContext>({
  schema: createSchema({
    typeDefs,
    resolvers,
  }),
});

App()
  .any("/*", yoga)
  .listen("localhost", 4016, () => {
    console.log(
      `🚀 Yoga + uWebSockets Server rodando em http://localhost:4016`
    );
    console.log(`📊 GraphQL Playground: http://localhost:4016/graphql`);
    console.log("- GET /health");
  });
