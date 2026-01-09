# 🚀 Scripts de Benchmark Interativos

Este documento lista todos os scripts disponíveis para rodar benchmarks com menu interativo.

## 🎯 Menu Interativo (NOVO!)

```bash
# Menu interativo com opções
npm run benchmark
```

### 📋 Opções do Menu:

1. **🎯 Benchmark Individual**: Escolher servidores específicos
2. **📊 Benchmark Completo**: Todos os servidores
3. **⚡ Benchmark Medium**: 10k usuários (tempo total)
4. **🔧 Presets**: Grupos pré-definidos

### 🔧 Presets Disponíveis:

- **📦 Todos os servidores**
- **🔵 Apenas GraphQL**
- **🔴 Apenas REST**
- **⚡ Servidores mais rápidos** (HTTP Nativo, Yoga JIT, Fastify)
- **🚀 Servidores otimizados** (JIT, Cache, Otimizados)
- **🔄 GraphQL estilo REST** (5 requisições separadas)

## 📋 Scripts Diretos

### 🎯 Benchmarks Completos

```bash
# Benchmark completo (todos os servidores)
npm run benchmark:complete

# Benchmark medium (10k usuários - tempo total)
npm run benchmark:medium
```

### 🔧 Servidores de Desenvolvimento

```bash
# GraphQL Servers
npm run dev:yoga              # Yoga Normal (porta 4001)
npm run dev:yoga-jit          # Yoga JIT (porta 4002)
npm run dev:yoga-cache        # Yoga Cache (porta 4003)
npm run dev:yoga-jit-cache    # Yoga JIT Cache (porta 4005)
npm run dev:yoga-persisted    # Yoga Persisted (porta 4004)
npm run dev:yoga-fastify      # Yoga + Fastify (porta 4015)
npm run dev:apollo            # Apollo (porta 4000)

# REST Servers
npm run dev:express           # Express Normal (porta 4010)
npm run dev:express-optimized # Express Otimizado (porta 4011)
npm run dev:express-super     # Express Super Otimizado (porta 4013)
npm run dev:http-native       # HTTP Nativo (porta 4012)
npm run dev:fastify           # Fastify (porta 4014)
```

### ⚡ Benchmarks Individuais

```bash
# GraphQL Benchmarks
npm run benchmark:yoga              # Yoga Normal
npm run benchmark:yoga-jit          # Yoga JIT
npm run benchmark:yoga-cache        # Yoga Cache
npm run benchmark:yoga-jit-cache    # Yoga JIT Cache
npm run benchmark:yoga-persisted    # Yoga Persisted
npm run benchmark:yoga-fastify      # Yoga + Fastify
npm run benchmark:apollo            # Apollo

# REST Benchmarks
npm run benchmark:express           # Express Normal
npm run benchmark:express-optimized # Express Otimizado
npm run benchmark:express-super     # Express Super Otimizado
npm run benchmark:http-native       # HTTP Nativo
npm run benchmark:fastify           # Fastify
```

### 🚀 Scripts de Inicialização

```bash
# Iniciar todos os servidores principais
npm run start:all

# Iniciar servidores otimizados
npm run start:all-optimized
```

## 📊 Como Usar o Menu Interativo

### 1. Executar o menu:

```bash
npm run benchmark
```

### 2. Escolher tipo de benchmark:

- **Individual**: Para testar servidores específicos
- **Completo**: Para testar todos os servidores
- **Medium**: Para teste de 10k usuários
- **Presets**: Para grupos pré-definidos

### 3. Configurar parâmetros:

- **Conexões**: Número de conexões simultâneas (padrão: 10)
- **Duração**: Tempo do teste em segundos (padrão: 10)
- **Pipelines**: Número de pipelines (padrão: 1)

### 4. Selecionar servidores (se Individual):

- Escolher servidores específicos da lista
- Suporte a múltipla seleção
- Validação automática

## 🎯 Exemplos de Uso

### Menu Interativo:

```bash
npm run benchmark
# Escolher: Individual
# Selecionar: Yoga JIT, Fastify, HTTP Nativo
# Configurar: 20 conexões, 15 segundos
```

### Preset Rápido:

```bash
npm run benchmark
# Escolher: Presets
# Selecionar: Servidores mais rápidos
# Configurar: 50 conexões, 30 segundos
```

### Benchmark Completo:

```bash
npm run benchmark
# Escolher: Benchmark Completo
# Executa todos os servidores automaticamente
```

## 🔄 GraphQL Estilo REST (5 Requisições)

Este novo tipo de benchmark simula o comportamento REST usando GraphQL, fazendo 5 requisições GraphQL separadas ao invés de uma única query grande:

1. **Me with Address** - Dados do usuário com endereço
2. **Services** - Lista de serviços
3. **Categories** - Categorias de produtos
4. **Featured Products** - Produtos em destaque
5. **Offers** - Seções de ofertas

### Como usar:

```bash
npm run benchmark
# Escolher: Presets
# Selecionar: GraphQL estilo REST (5 requisições)
```

Ou escolher individualmente servidores com sufixo "(5 req)".

### Disponível para:

- **Yoga Normal (5 req)** - GraphQL Yoga básico com 5 requisições
- **Yoga JIT (5 req)** - GraphQL Yoga com JIT e 5 requisições
- **Yoga Persisted (5 req)** - GraphQL Yoga com persisted queries e 5 requisições

## 📈 Resultados Esperados

### Performance Típica (Requests/s):

- **HTTP Nativo**: ~85,000 req/s
- **Yoga JIT**: ~32,000 req/s
- **Yoga Cache**: ~26,000 req/s
- **Apollo**: ~22,000 req/s
- **Yoga Normal**: ~23,000 req/s
- **Express Otimizado**: ~20,000 req/s
- **Express Normal**: ~19,000 req/s

### GraphQL Estilo REST (5 requisições):

- **Yoga JIT (5 req)**: ~6,400 req/s por query (32k/5)
- **Apollo (5 req)**: ~4,400 req/s por query (22k/5)
- **Yoga Normal (5 req)**: ~4,600 req/s por query (23k/5)

### Latência Típica:

- **HTTP Nativo**: ~0.01ms
- **GraphQL**: ~0.01ms
- **Express**: ~0.03ms

## 🔧 Configurações

### Benchmark Individual:

- **Conexões**: Configurável (padrão: 10)
- **Duração**: Configurável (padrão: 10s)
- **Pipelining**: Configurável (padrão: 1)

### Benchmark Medium:

- **Conexões**: 100
- **Duração**: 0 (até completar)
- **Total**: 10,000 requests

## 🎨 Interface do Menu

```
🚀 BENCHMARK GRAPHQL vs REST
==================================================
Escolha os servidores e configurações para benchmark

? Qual tipo de benchmark você quer executar?
❯ 🎯 Benchmark Individual (escolher servidores)
  📊 Benchmark Completo (todos os servidores)
  ⚡ Benchmark Medium (10k usuários - tempo total)
  🔧 Presets (grupos pré-definidos)

? Selecione os servidores para benchmark:
❯◉ Yoga Normal (GRAPHQL) - GraphQL Yoga básico
 ◉ Yoga JIT (GRAPHQL) - GraphQL Yoga com JIT compilation
 ◯ Yoga Cache (GRAPHQL) - GraphQL Yoga com cache
 ◯ HTTP Nativo (REST) - Node.js HTTP nativo
 ◯ Fastify (REST) - Fastify REST server

? Quantas conexões simultâneas? (10)
? Duração do teste (segundos)? (10)
? Quantos pipelines? (1)
```
