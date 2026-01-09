package main

import (
	"context"
	"customers/graph"
	"log"
	"net/http"
	"os"

	"github.com/99designs/gqlgen/graphql/handler"
	"github.com/99designs/gqlgen/graphql/handler/extension"
	"github.com/99designs/gqlgen/graphql/handler/lru"
	"github.com/99designs/gqlgen/graphql/handler/transport"
	"github.com/99designs/gqlgen/graphql/playground"
	"github.com/vektah/gqlparser/v2/ast"
)

const defaultPort = "8081"

// Middleware para logar headers e passar request no contexto
func logHeadersMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		log.Printf("🔍 [CUSTOMERS] Headers recebidos:")
		log.Printf("   Method: %s", r.Method)
		log.Printf("   URL: %s", r.URL.String())
		log.Printf("   User-Agent: %s", r.Header.Get("User-Agent"))

		// Headers de autenticação
		auth := r.Header.Get("Authorization")
		if auth != "" {
			log.Printf("   Authorization: %s", auth[:min(50, len(auth))]+"...")
		} else {
			log.Printf("   Authorization: (não encontrado)")
		}

		// Headers customizados do router
		userID := r.Header.Get("x-user-id")
		if userID != "" {
			log.Printf("   X-User-Id: %s", userID)
		} else {
			log.Printf("   X-User-Id: (não encontrado)")
		}

		// CPF do header
		cpf := r.Header.Get("x-user-cpf")
		if cpf != "" {
			log.Printf("   X-User-Cpf: %s", cpf)
		} else {
			log.Printf("   X-User-Cpf: (não encontrado)")
		}

		// Logar todos os headers para debug
		log.Printf("   Todos os headers:")
		for name, values := range r.Header {
			for _, value := range values {
				log.Printf("     %s: %s", name, value)
			}
		}

		log.Printf("   ---")

		// Passar o request no contexto
		ctx := context.WithValue(r.Context(), "httpRequest", r)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	srv := handler.New(graph.NewExecutableSchema(graph.Config{Resolvers: &graph.Resolver{}}))

	srv.AddTransport(transport.Options{})
	srv.AddTransport(transport.GET{})
	srv.AddTransport(transport.POST{})

	srv.SetQueryCache(lru.New[*ast.QueryDocument](1000))

	srv.Use(extension.Introspection{})
	srv.Use(extension.AutomaticPersistedQuery{
		Cache: lru.New[string](100),
	})

	// Middleware para logar headers
	http.Handle("/", playground.Handler("GraphQL playground", "/query"))
	http.Handle("/query", logHeadersMiddleware(srv))

	log.Printf("connect to http://localhost:%s/ for GraphQL playground", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
