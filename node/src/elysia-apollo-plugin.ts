import { Elysia, t } from "elysia";

import {
  ApolloServer,
  BaseContext,
  type ApolloServerOptions,
} from "@apollo/server";
import {
  ApolloServerPluginLandingPageLocalDefault,
  ApolloServerPluginLandingPageProductionDefault,
} from "@apollo/server/plugin/landingPage/default";

import { type StartStandaloneServerOptions } from "@apollo/server/standalone";
import { apolloServerPluginJIT } from "./apollo-jit";

export interface ServerRegistration<
  Path extends string = "/graphql",
  TContext extends BaseContext = BaseContext
> extends Omit<StartStandaloneServerOptions<any>, "context"> {
  path?: Path;
  enablePlayground: boolean;
  context?: (context: TContext) => Promise<TContext>;
}

export type ElysiaApolloConfig<
  Path extends string = "/graphql",
  TContext extends BaseContext = BaseContext
> = ApolloServerOptions<TContext> &
  Omit<ServerRegistration<Path, TContext>, "enablePlayground"> &
  Partial<Pick<ServerRegistration, "enablePlayground">>;

const getQueryString = (url: string) => url.slice(url.indexOf("?", 11) + 1);

export class ElysiaApolloServer<
  Context extends BaseContext = BaseContext
> extends ApolloServer<Context> {
  public async createHandler<Path extends string = "/graphql">({
    path = "/graphql" as Path,
    enablePlayground,
    context: apolloContext = async () => ({} as any),
  }: ServerRegistration<Path, Context>) {
    const landing = enablePlayground
      ? ApolloServerPluginLandingPageLocalDefault({
          embed: true,
        })
      : process.env.ENV === "production"
      ? ApolloServerPluginLandingPageProductionDefault({
          footer: false,
        })
      : ApolloServerPluginLandingPageLocalDefault({
          footer: false,
        });

    await this.start();

    // @ts-ignore
    const landingPage = await landing!.serverWillStart!({}).then((r) =>
      r?.renderLandingPage ? r.renderLandingPage().then((r) => r.html) : null
    );

    const executeHTTPGraphQLRequest = this.executeHTTPGraphQLRequest.bind(this);

    const app = new Elysia();

    if (landingPage) {
      app.get(path, async () => {
        const html =
          typeof landingPage === "function" ? await landingPage() : landingPage;
        return new Response(html, { headers: { "Content-Type": "text/html" } });
      });
    }

    return app.post(
      path,
      async function handleGraph(context) {
        const {
          body,
          request,
          request: { method, url, headers },
          set,
        } = context;

        const res = await executeHTTPGraphQLRequest({
          httpGraphQLRequest: {
            method,
            body,
            search: getQueryString(url),
            request,
            // @ts-ignore
            headers,
          },
          // @ts-ignore
          context: () => apolloContext(context),
        }).catch((x) => x);

        if (res.body.kind === "complete") {
          return new Response(res.body.string, {
            status: res.status ?? 200,
            // @ts-ignore
            headers: res.headers,
          });
        } else {
          // Streaming (defer/stream): iterar sobre asyncIterator e escrever chunks
          // Similar a: for await (const chunk of httpGraphQLResponse.body.asyncIterator) { res.write(chunk); } res.end();
          const asyncIterator = res.body.asyncIterator;
          const stream = new ReadableStream({
            async start(controller) {
              try {
                for await (const chunk of asyncIterator) {
                  controller.enqueue(new TextEncoder().encode(chunk));
                }
                controller.close();
              } catch (error) {
                controller.error(error);
              }
            },
          });
          return new Response(stream, {
            status: res.status || 200,
            headers: res.headers,
          });
        }
      },
      {
        body: t.Object(
          {
            operationName: t.Optional(t.Union([t.String(), t.Null()])),
            query: t.String(),
            variables: t.Optional(
              t.Object(
                {},
                {
                  additionalProperties: true,
                }
              )
            ),
          },
          {
            additionalProperties: true,
          }
        ),
      }
    );
  }
}

export const apolloElysia = async <
  Path extends string = "/graphql",
  TContext extends BaseContext = BaseContext
>({
  path,
  enablePlayground = process.env.ENV !== "production",
  context,
  ...config
}: ElysiaApolloConfig<Path, TContext>) => {
  const plugins = config.plugins || [];

  const hasJIT = plugins.some(
    (p: any) =>
      p?.requestDidStart?.toString().includes("responseForOperation") &&
      p?.requestDidStart?.toString().includes("compileQuery")
  );

  if (!hasJIT) {
    console.log("[Elysia Apollo Plugin] Adicionando plugin JIT...");
    plugins.push(apolloServerPluginJIT<TContext>());
  } else {
    console.log("[Elysia Apollo Plugin] Plugin JIT já existe, pulando...");
  }

  return new ElysiaApolloServer<TContext>({
    ...config,
    plugins,
  }).createHandler<Path>({
    context,
    path,
    enablePlayground,
  });
};

export { gql } from "graphql-tag";

export default apolloElysia;
