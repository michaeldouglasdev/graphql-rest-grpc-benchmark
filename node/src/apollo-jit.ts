import { compileQuery, isCompiledQuery } from "graphql-jit";
import type {
  ApolloServerPlugin,
  GraphQLRequestContextResponseForOperation,
  GraphQLResponse,
  BaseContext,
} from "@apollo/server";
import { HeaderMap } from "@apollo/server";
import { print } from "graphql";

export function apolloServerPluginJIT<
  TContext extends BaseContext = BaseContext
>(): ApolloServerPlugin<TContext> {
  console.log("[JIT Plugin] ✅ Plugin JIT criado e registrado");

  // Cache para queries compiladas (limite de 1000 queries)
  // Chave: hash do APQ (preferido) ou query string
  const queryCache = new Map<string, ReturnType<typeof compileQuery>>();
  const MAX_CACHE_SIZE = 1000;

  // Debug: contar quantas vezes o JIT foi usado
  let jitHits = 0;
  let jitMisses = 0;

  return {
    async requestDidStart() {
      return {
        // responseForOperation é chamado DEPOIS do parsing/validação
        // Com APQ, o Apollo Server resolve o hash ANTES do parsing,
        // então o document DEVERIA estar disponível aqui
        async responseForOperation(
          requestContext: GraphQLRequestContextResponseForOperation<TContext>
        ): Promise<GraphQLResponse | null> {
          const { request, document, operationName, schema, contextValue } =
            requestContext;

          // Debug: log para verificar se o plugin está sendo chamado
          const apqHash = request.extensions?.persistedQuery?.sha256Hash;
          if ((jitHits + jitMisses) % 100 === 0) {
            console.log(
              `[JIT Plugin] responseForOperation chamado - document: ${!!document}, APQ hash: ${
                apqHash ? apqHash.substring(0, 8) + "..." : "none"
              }`
            );
          }

          // Se não tiver document, deixar Apollo Server tratar
          // Isso pode acontecer se APQ ainda não resolveu o hash
          if (!document) {
            jitMisses++;
            if (jitMisses === 1 || jitMisses % 100 === 0) {
              console.log(
                `[JIT Plugin] Document não disponível (miss #${jitMisses})`
              );
            }
            return null;
          }

          // Gerar chave do cache: preferir hash do APQ (mais eficiente), senão usar query string
          let cacheKey: string;
          if (apqHash) {
            cacheKey = `apq:${apqHash}:${operationName || "anonymous"}`;
          } else {
            const queryString = print(document);
            cacheKey = `query:${operationName || "anonymous"}:${queryString}`;
          }

          // Tentar pegar do cache ou compilar
          let compiledQuery = queryCache.get(cacheKey);

          if (!compiledQuery) {
            jitMisses++;
            if (jitMisses === 1 || jitMisses % 100 === 0) {
              console.log(`[JIT Plugin] Compilando query (miss #${jitMisses})`);
            }
            try {
              // Compilar query com JIT
              const compiled = compileQuery(
                schema,
                document,
                operationName || undefined,
                {
                  // Opções do compilador JIT
                  customSerializers: {},
                }
              );

              // Type assertion para o cache
              compiledQuery = compiled as any;

              // Se houver erro de compilação, deixar o Apollo Server tratar
              if (!compiledQuery || !isCompiledQuery(compiledQuery as any)) {
                // Erro de compilação - retornar null para Apollo Server executar normalmente
                if (jitMisses === 1) {
                  console.log(`[JIT Plugin] Erro: query não é compilável`);
                }
                return null;
              }

              // Armazenar no cache (limitar tamanho do cache)
              if (queryCache.size >= MAX_CACHE_SIZE) {
                // Remover primeira entrada (FIFO simples)
                const firstKey = queryCache.keys().next().value;
                if (firstKey) {
                  queryCache.delete(firstKey);
                }
              }
              queryCache.set(cacheKey, compiledQuery);
              if (jitMisses === 1) {
                console.log(
                  `[JIT Plugin] Query compilada e armazenada no cache`
                );
              }
            } catch (error) {
              // Se houver erro, deixar Apollo Server tratar
              if (jitMisses === 1) {
                console.log(`[JIT Plugin] Erro ao compilar:`, error);
              }
              return null;
            }
          } else {
            jitHits++;
            if (jitHits === 1 || jitHits % 1000 === 0) {
              console.log(`[JIT Plugin] Cache hit! (hit #${jitHits})`);
            }
          }

          // Verificar novamente se é uma query compilada válida
          if (!isCompiledQuery(compiledQuery as any)) {
            return null;
          }

          // Executar query compilada com JIT
          try {
            // Type assertion para acessar a propriedade query
            const compiled = compiledQuery as {
              query: (root: any, context: any, variables: any) => any;
            };

            const result = compiled.query(
              undefined, // rootValue
              contextValue,
              request.variables || {}
            );

            // Se for uma Promise, aguardar
            const finalResult =
              result instanceof Promise ? await result : result;

            // Log periódico de estatísticas (a cada 1000 requests)
            if ((jitHits + jitMisses) % 1000 === 0) {
              console.log(
                `[JIT Plugin] Stats - Hits: ${jitHits}, Misses: ${jitMisses}, Cache size: ${
                  queryCache.size
                }, Hit rate: ${(
                  (jitHits / (jitHits + jitMisses)) *
                  100
                ).toFixed(1)}%`
              );
            }

            // Debug: log da primeira execução bem-sucedida
            if (jitHits === 1) {
              console.log(
                `[JIT Plugin] ✅ Primeira execução JIT bem-sucedida!`
              );
            }

            // Retornar resultado formatado no formato do Apollo Server
            return {
              body: {
                kind: "single",
                singleResult: finalResult,
              },
              http: {
                status: 200,
                headers: new HeaderMap(),
              },
            };
          } catch (error: any) {
            // Se houver erro na execução, deixar Apollo Server tratar
            return null;
          }
        },
      };
    },
  };
}
