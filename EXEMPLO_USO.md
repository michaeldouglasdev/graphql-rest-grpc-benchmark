# 🚀 Exemplo de Uso - Benchmark GraphQL vs REST

Este guia mostra como usar o projeto para comparar performance entre REST e GraphQL em Node.js e Go.

## 🎯 Cenário de Teste

Vamos comparar a performance de:

- **REST API** vs **GraphQL API**
- **Node.js** vs **Go**
- Diferentes tipos de queries (simples vs complexas)

## 📋 Pré-requisitos

- Node.js 18+ (para testes Node.js)
- Go 1.19+ (para testes Go)
- Make (opcional, para comandos facilitados)

## 🚀 Passo a Passo

### 1. Preparar o Ambiente

```bash
# Clonar o repositório
git clone <seu-repo>
cd benchmark-graphql-rest

# Instalar dependências Node.js
cd node
yarn install
cd ..

# Instalar dependências Go
cd golang
make install
cd ..
```

### 2. Testar Node.js

#### Iniciar Servidores Node.js

```bash
cd node

# Terminal 1 - GraphQL
yarn dev:yoga

# Terminal 2 - REST
yarn dev:express
```

#### Executar Benchmark Node.js

```bash
# Em um terceiro terminal
cd node
yarn benchmark
```

### 3. Testar Go

#### Iniciar Servidores Go

```bash
cd golang

# Opção 1: Automático (recomendado)
make run-servers

# Opção 2: Manual
# Terminal 1 - REST
go run rest-server/main.go

# Terminal 2 - GraphQL
go run graphql-server/main.go
```

#### Executar Benchmark Go

```bash
# Em um terceiro terminal
cd golang
make benchmark
```

## 📊 Interpretando Resultados

### Exemplo de Saída Node.js

```
🚀 Benchmark GraphQL vs REST
==================================

✅ Servidores estão rodando!

📊 Executando benchmarks...

🔵 Benchmark REST API
  Testing Health Check... ✅ 1250.50 req/s
  Testing User Basic... ✅ 1180.25 req/s
  Testing User Complete... ✅ 1150.75 req/s

🟢 Benchmark GraphQL API
  Testing User Query... ✅ 980.30 req/s
  Testing Products Query... ✅ 920.15 req/s

📈 Resultados do Benchmark
==========================
Endpoint             API Type        Req/s        Avg Latency   Max Latency   Errors
--------------------------------------------------------------------------------
/health              REST            1250.50      8.5ms         25.2ms        0
/api/me              REST            1180.25      9.2ms         28.1ms        0
/graphql             GraphQL         980.30       12.1ms        35.4ms        0

📊 Comparação Geral:
REST API - Média: 1215.50 req/s
GraphQL API - Média: 980.30 req/s
🏆 REST é 24.0% mais rápido que GraphQL
```

### Exemplo de Saída Go

```
🚀 Benchmark Go - REST vs GraphQL
==================================

✅ Servidores estão rodando!

📊 Executando benchmarks...

🔵 Benchmark REST API
  Testing Health Check... ✅ 2850.75 req/s
  Testing User Basic... ✅ 2750.25 req/s
  Testing User Complete... ✅ 2650.50 req/s

🟢 Benchmark GraphQL API
  Testing User Query... ✅ 2200.30 req/s
  Testing Products Query... ✅ 2150.15 req/s

📈 Resultados do Benchmark
==========================
Endpoint             API Type        Req/s        Avg Latency   Max Latency   Errors
--------------------------------------------------------------------------------
/health              REST            2850.75      3.5ms         12.2ms        0
/api/me              REST            2750.25      3.8ms         14.1ms        0
/graphql             GraphQL         2200.30      4.8ms         18.4ms        0

📊 Comparação Geral:
REST API - Média: 2750.50 req/s
GraphQL API - Média: 2200.30 req/s
🏆 REST é 25.0% mais rápido que GraphQL
```

## 🔍 Análise dos Resultados

### Node.js vs Go

- **Go é ~2.3x mais rápido** que Node.js
- **Latência menor** em Go (3-5ms vs 8-12ms)
- **Throughput maior** em Go (2000+ vs 1000+ req/s)

### REST vs GraphQL

- **REST é ~25% mais rápido** que GraphQL
- **Overhead do GraphQL** é consistente entre linguagens
- **Flexibilidade vs Performance** trade-off

## 🎯 Cenários de Teste Específicos

### 1. Query Simples (Dados Básicos)

```bash
# REST
curl http://localhost:4002/api/me

# GraphQL
curl -X POST http://localhost:4003/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query": "{ me { id name email } }"}'
```

### 2. Query Complexa (Dados Completos)

```bash
# REST
curl http://localhost:4002/api/me-with-address

# GraphQL
curl -X POST http://localhost:4003/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query": "{ me { id name email address { city state country } } }"}'
```

### 3. Query de Produtos

```bash
# REST
curl http://localhost:4002/api/featured-products

# GraphQL
curl -X POST http://localhost:4003/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query": "{ featuredProducts { id title products { id name price brand } } }"}'
```

## 📈 Benchmarks Avançados

### Teste de Carga Sustentada (Node.js)

```bash
cd node
yarn benchmark:artillery
```

### Benchmark Individual (Go)

```bash
cd golang

# Apenas REST
make benchmark-rest

# Apenas GraphQL
make benchmark-graphql
```

### Monitoramento de Recursos

```bash
cd golang
make monitor
```

## 🚨 Troubleshooting

### Servidor não inicia

```bash
# Verificar portas
cd golang
make check-ports

# Verificar dependências
go mod tidy
```

### Erro de benchmark

```bash
# Verificar se servidores estão rodando
curl http://localhost:4002/health
curl http://localhost:4003/health
```

### Performance baixa

```bash
# Verificar recursos do sistema
top -pid $(pgrep -f "go run")

# Limpar cache
go clean
```

## 📊 Comparação Final

| Métrica            | Node.js REST | Node.js GraphQL | Go REST     | Go GraphQL  |
| ------------------ | ------------ | --------------- | ----------- | ----------- |
| **Throughput**     | ~1200 req/s  | ~980 req/s      | ~2750 req/s | ~2200 req/s |
| **Latência**       | ~9ms         | ~12ms           | ~4ms        | ~5ms        |
| **Uso de CPU**     | Alto         | Alto            | Baixo       | Baixo       |
| **Uso de Memória** | Alto         | Alto            | Baixo       | Baixo       |

## 🎯 Conclusões

1. **Go é significativamente mais rápido** que Node.js
2. **REST é mais rápido** que GraphQL em cenários simples
3. **GraphQL oferece flexibilidade** em troca de performance
4. **Escolha depende do caso de uso**:
   - **Performance crítica**: Go + REST
   - **Desenvolvimento rápido**: Node.js + GraphQL
   - **Flexibilidade**: GraphQL (qualquer linguagem)
   - **Simplicidade**: REST (qualquer linguagem)

## 🔄 Próximos Passos

1. **Testar com dados reais** (banco de dados)
2. **Adicionar cache** (Redis, Memcached)
3. **Testar com mais concorrência**
4. **Implementar autenticação**
5. **Adicionar monitoramento** (Prometheus, Grafana)
