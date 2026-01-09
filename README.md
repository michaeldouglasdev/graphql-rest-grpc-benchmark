# 🚀 Benchmark GraphQL vs REST

Este projeto compara a performance entre GraphQL e REST APIs usando diferentes linguagens e ferramentas de benchmark.

## 🏗️ Estrutura do Projeto

```
benchmark-graphql-rest/
├── 📁 node/           # Servidores Node.js (Apollo, Yoga, Express, etc.)
│   ├── src/           # Código fonte Node.js
│   └── package.json
├── 📁 golang/         # Servidor Go (gqlgen)
│   └── graphql/       # Servidor GraphQL com gqlgen
├── 📁 federation/     # Futuro: Apollo Federation
├── benchmark.js       # Script principal de benchmark
├── package.json       # Configurações da raiz
└── README.md
```

## 📋 Pré-requisitos

### Para Node.js

- Node.js 18+
- Yarn ou npm
- macOS (para Apache Bench nativo)

### Para Go

- Go 1.19+
- Make (opcional, para comandos facilitados)

### Para K6 (Opcional)

- K6 (ferramenta de teste de carga moderna)
- Instalação: `brew install k6` (macOS) ou [k6.io](https://k6.io/docs/getting-started/installation/)

## 🚀 Início Rápido

### 1. Instalar Dependências

```bash
npm run install:all
```

### 2. Compilar Servidor Go

```bash
npm run build:golang
```

### 3. Executar Benchmarks

```bash
# Menu interativo
npm run benchmark:menu

# Benchmark completo
npm run benchmark:complete

# Benchmark medium (10k usuários)
npm run benchmark:medium

# Artillery (teste de carga avançado)
npm run benchmark:artillery

# Iniciar todos os servidores
npm run start:all

# Teste rápido
npm run benchmark:quick
```

## 🛠️ Comandos Disponíveis

### Script Principal (benchmark.js)

```bash
node benchmark.js menu          # Menu interativo
node benchmark.js complete      # Benchmark completo
node benchmark.js medium        # Benchmark medium
node benchmark.js quick         # Teste rápido
node benchmark.js build-golang  # Compilar servidor Go
node benchmark.js start-gqlgen  # Iniciar servidor gqlgen
node benchmark.js test-gqlgen   # Testar servidor gqlgen
node benchmark.js install-all   # Instalar todas as dependências
```

### Scripts NPM

```bash
npm run benchmark:menu     # Menu interativo de benchmarks
npm run benchmark:complete # Benchmark completo (todos os servidores)
npm run benchmark:medium   # Benchmark medium (10k usuários)
npm run benchmark:quick    # Teste rápido
npm run build:golang       # Compilar servidor Go (gqlgen)
npm run start:gqlgen       # Iniciar servidor gqlgen
npm run test:gqlgen        # Testar servidor gqlgen
npm run install:all        # Instalar todas as dependências
```

## 🛠️ Instalação Manual

### Node.js

```bash
cd node
# Instalar dependências
yarn install

# Ou com npm
npm install
```

### Go

```bash
cd golang
# Instalar dependências
make install

# Ou manualmente
go mod tidy
go install github.com/rakyll/hey@latest
```

## 🚀 Como Executar

### Node.js

#### 1. Iniciar os Servidores

```bash
cd node

# Terminal 1 - Servidor GraphQL
yarn dev

# Terminal 2 - Servidor REST
yarn dev-rest
```

### Go

#### 1. Iniciar os Servidores

```bash
cd golang

# Opção 1: Usar Makefile (recomendado)
make run-servers

# Opção 2: Executar manualmente
# Terminal 1 - Servidor REST
go run rest-server/main.go

# Terminal 2 - Servidor GraphQL
go run graphql-server/main.go
```

### 2. Executar Benchmarks

#### Node.js

##### **Benchmark Principal (Autocannon)**

```bash
cd node
yarn benchmark
```

##### **Apache Bench (AB)**

```bash
cd node
yarn benchmark:ab
```

##### **Artillery (Testes de Carga)**

```bash
cd node
yarn benchmark:artillery
```

#### Go

##### **Benchmark Completo**

```bash
cd golang
make benchmark
# ou
go run benchmark/benchmark.go
```

##### **Benchmark Individual**

```bash
cd golang

# Apenas REST
make benchmark-rest

# Apenas GraphQL
make benchmark-graphql
```

##### **Comandos Úteis**

```bash
cd golang

# Ver todos os comandos disponíveis
make help

# Verificar se as portas estão disponíveis
make check-ports

# Monitorar recursos
make monitor

# Ver exemplos de queries
make example-queries
```

## 🎯 Ferramentas de Benchmark

### Node.js

### 1. **Autocannon** (Recomendado para início)

- **Vantagens**: Fácil de usar, métricas detalhadas, integrado ao projeto
- **Métricas**: Requests/s, latência, throughput, percentis (P50, P90, P99)
- **Uso**: `yarn benchmark`

### 2. **Apache Bench (AB)**

- **Vantagens**: Nativo do macOS, muito rápido, padrão da indústria
- **Métricas**: Requests/s, tempo por request, taxa de transferência
- **Uso**: `yarn benchmark:ab`

### 3. **Artillery**

- **Vantagens**: Cenários complexos, simulação de usuários reais, relatórios HTML
- **Métricas**: Testes de carga sustentada, diferentes fases de teste
- **Uso**: `yarn benchmark:artillery`

### 4. **K6** (Recomendado para testes modernos)

- **Vantagens**: Escrito em Go, muito rápido, excelente para GraphQL, métricas detalhadas
- **Métricas**: RPS, latência (P95, P99), checks, dados transferidos, thresholds
- **Uso**: `npm run benchmark:k6`

### 5. **Clinic.js**

- **Vantagens**: Análise profunda de CPU e memória, flamegraphs
- **Métricas**: Uso de CPU, memória heap, gargalos de performance
- **Uso**: `yarn benchmark:clinic`

### 5. **CPU Benchmark (Novo!)**

- **Vantagens**: Testes específicos de CPU, monitoramento detalhado, comparação de eficiência
- **Métricas**: CPU usage, memória, garbage collection, RPS/CPU%, saturação
- **Uso**: `npm run benchmark:cpu`

### 6. **Performance Monitor (Custom)**

- **Vantagens**: Monitoramento em tempo real, métricas específicas do Node.js
- **Métricas**: CPU, memória, garbage collection
- **Uso**: `tsx src/performance-monitor.ts`

### Go

### 1. **Hey** (Recomendado para Go)

- **Vantagens**: Ferramenta nativa Go, muito rápida, métricas detalhadas
- **Métricas**: Requests/s, latência média/mínima/máxima, taxa de erro
- **Uso**: `make benchmark` ou `go run benchmark/benchmark.go`

### 2. **Benchmark Customizado**

- **Vantagens**: Integrado ao projeto, comparação direta REST vs GraphQL
- **Métricas**: Throughput, latência, uso de memória, comparação automática
- **Uso**: `make benchmark`

### 3. **Makefile Commands**

- **Vantagens**: Comandos facilitados, automação completa
- **Comandos**: `make help` para ver todas as opções
- **Uso**: `make run-servers`, `make benchmark`, `make monitor`

## 🚀 Gerenciamento de Servidores

### **Script para Iniciar Todos os Servidores**

O projeto inclui um script dedicado para iniciar todos os servidores automaticamente:

```bash
# Iniciar todos os servidores (20 servidores)
npm run start:all
```

### **Características do Script**

- **Inicia 20 servidores**: 14 GraphQL + 6 REST
- **Suporte multiplataforma**: Node.js, Go, Bun
- **Monitoramento automático**: Verifica se servidores estão rodando
- **Shutdown graceful**: Ctrl+C para parar todos os servidores
- **Relatório de status**: Mostra quantos servidores iniciaram com sucesso
- **Logs coloridos**: Interface visual clara

### **Servidores Incluídos**

**GraphQL (14 servidores):**

- Apollo, Yoga (Normal, JIT, Cache, Persisted)
- Yoga + Fastify, Gqlgen, Gqlgen Persisted
- Yoga Bun (Normal, JIT, Persisted, JIT+Persisted)
- Yoga Node JIT + Persisted

**REST (6 servidores):**

- Express (Normal, Otimizado, Super Otimizado)
- HTTP Nativo, Fastify, Gin REST

### **Uso Recomendado**

```bash
# 1. Iniciar todos os servidores
npm run start:all

# 2. Em outro terminal, executar benchmarks
npm run benchmark:artillery
npm run benchmark:complete
npm run benchmark:medium
```

## 🚀 Artillery - Teste de Carga Avançado

O Artillery é uma ferramenta de teste de carga profissional que complementa os benchmarks existentes com `autocannon`. Ele oferece:

### **⚡ Teste Ultra Rápido (5s, 1000 req/s)**

Para testes super rápidos:

```bash
npm run benchmark:artillery:ultra
```

- **Duração**: 5 segundos por servidor
- **Carga**: 1000 requisições por segundo
- **Total**: ~5.000 requisições por servidor
- **Tempo total**: ~2 minutos para todos os servidores

### **🚀 Teste Rápido (15s, 5000 req/s)**

Para testes rápidos e intensos:

```bash
npm run benchmark:artillery:quick
```

- **Duração**: 15 segundos por servidor
- **Carga**: 5000 requisições por segundo
- **Total**: ~75.000 requisições por servidor
- **Tempo total**: ~5 minutos para todos os servidores

### **Características do Artillery**

- **Teste de carga realista**: Simula usuários reais com diferentes padrões de uso
- **Fases de teste**: Warm-up, carga sustentada e pico de carga
- **Métricas avançadas**: Latência percentil, taxa de erro, throughput
- **Multiplataforma**: Testa APIs Node.js e Go simultaneamente
- **Relatórios detalhados**: Análise estatística completa

### **Configurações Disponíveis**

```bash
# Teste automático de todos os servidores
npm run benchmark:artillery

# Testes individuais
npm run benchmark:artillery:apollo          # GraphQL Apollo
npm run benchmark:artillery:yoga-normal     # GraphQL Yoga Normal
npm run benchmark:artillery:yoga-jit        # GraphQL Yoga JIT
npm run benchmark:artillery:yoga-cache      # GraphQL Yoga Cache
npm run benchmark:artillery:yoga-persisted  # GraphQL Yoga Persisted
npm run benchmark:artillery:yoga-fastify    # GraphQL Yoga + Fastify
npm run benchmark:artillery:gqlgen          # GraphQL Go (Gqlgen)
npm run benchmark:artillery:gqlgen-persisted # GraphQL Gqlgen Persisted
npm run benchmark:artillery:yoga-bun         # GraphQL Yoga Bun
npm run benchmark:artillery:yoga-bun-jit     # GraphQL Yoga Bun JIT
npm run benchmark:artillery:yoga-bun-persisted # GraphQL Yoga Bun Persisted
npm run benchmark:artillery:yoga-bun-jit-persisted # GraphQL Yoga Bun JIT + Persisted
npm run benchmark:artillery:yoga-node-jit-persisted # GraphQL Yoga Node JIT + Persisted
npm run benchmark:artillery:express-normal  # REST Express Normal
npm run benchmark:artillery:express-optimized # REST Express Otimizado
npm run benchmark:artillery:express-super   # REST Express Super Otimizado
npm run benchmark:artillery:http-native     # REST HTTP Nativo
npm run benchmark:artillery:fastify         # REST Fastify
npm run benchmark:artillery:gin-rest        # REST Go (Gin)
```

### **Fases de Teste**

1. **Warm-up** (30s): 50 req/s - Aquecimento do sistema
2. **Carga Sustentada** (60s): 200 req/s - Teste de estabilidade
3. **Pico de Carga** (30s): 500 req/s - Teste de limite

### **Métricas do Artillery**

- **Requests**: Total e taxa por segundo
- **Latência**: Min, Max, Mediana, P95, P99
- **Erros**: Total e taxa de erro
- **Comparação**: Análise automática entre tecnologias

## 🧮 CPU Benchmark - Testes de Performance Computacional

### **Por que Testes de CPU?**

Os testes de CPU medem como diferentes servidores lidam com operações computacionalmente intensivas, permitindo:

- **Comparar eficiência**: Qual servidor usa menos CPU para a mesma operação?
- **Identificar gargalos**: Onde estão os pontos de saturação?
- **Otimizar performance**: Quais otimizações realmente fazem diferença?
- **Escalar aplicações**: Quantos usuários simultâneos cada servidor suporta?

### **Como Usar CPU Benchmark**

```bash
# Benchmark completo de CPU
npm run benchmark:cpu

# Benchmarks por intensidade
npm run benchmark:cpu:light     # Teste leve (10s, 10 conexões)
npm run benchmark:cpu:medium    # Teste médio (30s, 20 conexões)
npm run benchmark:cpu:heavy     # Teste pesado (60s, 50 conexões)

# Teste de saturação (100% CPU)
npm run benchmark:cpu:saturation

# Testes específicos
npm run benchmark:cpu:fibonacci # Fibonacci recursivo
npm run benchmark:cpu:matrix    # Multiplicação de matrizes
```

### **Tipos de Testes Implementados**

1. **Fibonacci Recursivo**: Algoritmos recursivos (CPU intensivo)
2. **Números Primos**: Loops aninhados e cálculos matemáticos
3. **Multiplicação de Matrizes**: Operações com arrays multidimensionais
4. **Loop CPU Intensivo**: Loops simples com cálculos
5. **Algoritmos de Ordenação**: Bubble, Quick, Merge sort
6. **Processamento de Strings**: Manipulação de strings
7. **Processamento de Dados**: Arrays de objetos complexos

### **Métricas Coletadas**

- **CPU Usage**: User, System, Total, Percentage
- **Memory Usage**: RSS, Heap Total/Used, External, Array Buffers
- **Garbage Collection**: Major, Minor, Total
- **Performance**: RPS, Efficiency (RPS/CPU%), Duration

### **Exemplo de Resultado**

```
🧮 RELATÓRIO DE PERFORMANCE DE CPU
============================================================

1. Yoga JIT
   Query: Fibonacci 30
   Duração: 30.2s
   Requests: 1,356
   RPS: 44.9
   CPU Usage: 85.3%
   CPU User: 25.4ms
   CPU System: 0.8ms
   Memória Heap: 12.4MB
   Memória Total: 18.7MB
   GC Major: 2
   GC Minor: 15
   Eficiência: 52.6 RPS/CPU%

🏆 RANKING POR EFICIÊNCIA (RPS/CPU%):
1. HTTP Nativo: 120.5 RPS/CPU%
2. Yoga JIT: 95.2 RPS/CPU%
3. Express Otimizado: 78.1 RPS/CPU%
```

Para mais detalhes, consulte o [Guia Completo de CPU Benchmark](./CPU_BENCHMARK_GUIDE.md).

## 🚀 K6 - Teste de Carga Moderno

### **Por que K6?**

K6 é uma ferramenta de teste de carga moderna escrita em Go, oferecendo performance superior e melhor suporte para GraphQL:

- **⚡ Performance**: Muito mais rápido que Artillery (Node.js)
- **🎯 GraphQL**: Suporte nativo excelente para APIs GraphQL
- **📊 Métricas**: Mais detalhadas e precisas que Autocannon
- **🔧 Configuração**: Scripts JavaScript simples e limpos
- **✅ Thresholds**: Validação automática de performance

### **Como Usar K6**

```bash
# Menu interativo (recomendado)
npm run benchmark:k6

# Teste direto
k6 run k6-scripts/yoga-normal.ts

# Com configurações customizadas
k6 run --vus 20 --duration 30s k6-scripts/yoga-jit.ts
```

### **Scripts Disponíveis**

Todos os servidores têm scripts K6 correspondentes em `k6-scripts/`:

- **GraphQL**: `yoga-*.ts`, `apollo.ts`, `gqlgen.ts`, etc.
- **REST**: `express-*.ts`, `fastify.ts`, `gin-rest.ts`, etc.
- **Federação**: `apollo-router.ts`, `wundergraph.ts`

### **Métricas K6**

- **RPS**: Requests por segundo
- **Latência**: Média, P95, P99
- **Erros**: Número e taxa de erros
- **Checks**: Validações de resposta (status, dados)
- **Dados**: Bytes enviados/recebidos
- **Thresholds**: Validação automática (ex: P95 < 200ms)

## 📊 Métricas Coletadas

### **Throughput**

- Requests por segundo (req/s)
- Throughput em bytes/s
- Taxa de transferência

### **Latência**

- Tempo médio de resposta
- Percentis (P50, P90, P99)
- Tempo mínimo e máximo

### **Recursos do Sistema**

- Uso de CPU (usuário e sistema)
- Uso de memória (RSS, heap, external)
- Garbage Collection

### **Qualidade**

- Taxa de erro
- Timeouts
- Requests falhados

## 🔍 Interpretando os Resultados

### **GraphQL vs REST - O que esperar:**

#### **GraphQL**

- ✅ **Vantagens**: Flexibilidade, over-fetching reduzido, tipagem forte
- ❌ **Desvantagens**: Overhead de parsing, complexidade de queries
- 📊 **Performance**: Geralmente mais lento em requests simples

#### **REST**

- ✅ **Vantagens**: Simplicidade, cache eficiente, padrão estabelecido
- ❌ **Desvantagens**: Over-fetching, múltiplas requisições
- 📊 **Performance**: Geralmente mais rápido em requests simples

### **Node.js vs Go - Comparação de Linguagens:**

#### **Node.js**

- ✅ **Vantagens**: JavaScript/TypeScript, ecosistema rico, desenvolvimento rápido
- ❌ **Desvantagens**: Single-threaded, garbage collection overhead
- 📊 **Performance**: Boa para I/O intensivo, pode ter gargalos em CPU intensivo

#### **Go**

- ✅ **Vantagens**: Concorrência nativa, garbage collection otimizado, compilado
- ❌ **Desvantagens**: Curva de aprendizado, menos bibliotecas que Node.js
- 📊 **Performance**: Geralmente mais rápido, melhor uso de recursos

## 🚨 Cenários de Teste

### **Cenário 1: Dados Completos do Usuário**

- **GraphQL**: Query com todos os campos + endereço
- **REST**: Endpoint `/me-with-address`
- **Objetivo**: Comparar performance com dados equivalentes

### **Cenário 2: Dados Parciais**

- **GraphQL**: Query apenas com campos básicos
- **REST**: Endpoint `/me`
- **Objetivo**: Verificar eficiência do GraphQL

### **Cenário 3: Carga Sustentada**

- **Ferramenta**: Artillery
- **Objetivo**: Testar comportamento sob carga prolongada

## 📈 Dicas para Benchmarks Precisos

### **1. Ambiente Limpo**

```bash
# Limpar cache do Node.js
rm -rf node_modules/.cache

# Reiniciar servidores entre testes
```

### **2. Múltiplas Execuções**

```bash
# Executar cada teste 3-5 vezes
for i in {1..5}; do
  yarn benchmark
  echo "--- Teste $i ---"
done
```

### **3. Monitoramento de Sistema**

```bash
# Monitorar recursos do sistema durante testes
top -pid $(pgrep -f "tsx.*server")
```

### **4. Análise de Logs**

```bash
# Ver logs em tempo real
tail -f /var/log/system.log | grep -i cpu
```

## 🎯 Casos de Uso Recomendados

### **Para Desenvolvimento**

- Use `yarn benchmark` para testes rápidos
- Use `tsx src/performance-monitor.ts` para análise detalhada

### **Para Produção**

- Use `yarn benchmark:artillery` para testes de carga
- Use `yarn benchmark:clinic` para análise de gargalos

### **Para Comparações**

- Use `yarn benchmark:ab` para testes padronizados
- Execute múltiplas vezes para estatísticas confiáveis

## 🔧 Configurações Avançadas

### **Modificar Parâmetros do Autocannon**

```typescript
// src/benchmark.ts
const result = await autocannon({
  url: "http://localhost:4001/graphql",
  connections: 20, // Mais conexões concorrentes
  duration: 30, // Teste mais longo
  pipelining: 5, // Pipeline de requests
});
```

### **Configurar Artillery**

```yaml
# src/artillery-config.yml
phases:
  - duration: 60 # Fase mais longa
    arrivalRate: 100 # Mais usuários simultâneos
```

## 📚 Recursos Adicionais

- [Autocannon Documentation](https://github.com/mcollina/autocannon)
- [Apache Bench Guide](https://httpd.apache.org/docs/2.4/programs/ab.html)
- [Artillery Documentation](https://www.artillery.io/docs)
- [Clinic.js Guide](https://clinicjs.org/documentation/)

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.
