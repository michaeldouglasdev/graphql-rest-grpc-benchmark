#!/bin/bash

# Script para iniciar o Apollo Federation com todos os subgraphs
# Autor: Sistema de Benchmark GraphQL vs REST

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Diretório base
BASE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SUBGRAPHS_DIR="$BASE_DIR/subgraphs"
ROUTER_DIR="$BASE_DIR/router"

# Portas dos subgraphs
CUSTOMERS_PORT=8081
PRODUCTS_PORT=8082
SERVICES_PORT=8083
OFFERS_PORT=8084
CATEGORIES_PORT=8085
ROUTER_PORT=4000

# Array para armazenar PIDs dos processos
PIDS=()

# Função para limpar processos ao sair
cleanup() {
    echo -e "\n${YELLOW}🛑 Parando todos os processos...${NC}"
    
    for pid in "${PIDS[@]}"; do
        if kill -0 "$pid" 2>/dev/null; then
            echo -e "${CYAN}   Parando processo $pid${NC}"
            kill "$pid" 2>/dev/null || true
        fi
    done
    
    # Aguardar um pouco para os processos terminarem
    sleep 2
    
    # Forçar parada se ainda estiverem rodando
    for pid in "${PIDS[@]}"; do
        if kill -0 "$pid" 2>/dev/null; then
            echo -e "${RED}   Forçando parada do processo $pid${NC}"
            kill -9 "$pid" 2>/dev/null || true
        fi
    done
    
    echo -e "${GREEN}✅ Todos os processos foram parados${NC}"
    exit 0
}

# Configurar trap para cleanup
trap cleanup SIGINT SIGTERM EXIT

echo -e "${BLUE}🚀 INICIANDO APOLLO FEDERATION${NC}"
echo -e "${BLUE}================================${NC}"

# Função para iniciar um subgraph
start_subgraph() {
    local name=$1
    local port=$2
    local dir="$SUBGRAPHS_DIR/$name"
    
    echo -e "${CYAN}🔧 Iniciando $name na porta $port...${NC}"
    
    if [ ! -d "$dir" ]; then
        echo -e "${RED}❌ Diretório $dir não encontrado${NC}"
        return 1
    fi
    
    cd "$dir"
    
    # Verificar se o servidor já está rodando na porta
    if lsof -i :$port >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  Porta $port já está em uso${NC}"
        return 1
    fi
    
    # Iniciar o servidor em background
    go run server.go > "/tmp/federation-$name.log" 2>&1 &
    local pid=$!
    PIDS+=($pid)
    
    echo -e "${GREEN}   ✅ $name iniciado (PID: $pid)${NC}"
    
    # Aguardar o servidor estar pronto
    echo -e "${CYAN}   ⏳ Aguardando $name estar pronto...${NC}"
    for i in {1..30}; do
        if curl -s "http://localhost:$port/query" >/dev/null 2>&1; then
            echo -e "${GREEN}   ✅ $name está pronto!${NC}"
            return 0
        fi
        sleep 1
    done
    
    echo -e "${RED}   ❌ $name não respondeu após 30 segundos${NC}"
    return 1
}

# Função para verificar se o Apollo Router está instalado
check_router() {
    if ! command -v rover &> /dev/null; then
        echo -e "${RED}❌ Apollo Router (rover) não está instalado${NC}"
        echo -e "${YELLOW}💡 Instale com: curl -sSL https://rover.apollo.dev/nix/latest | sh${NC}"
        return 1
    fi
    return 0
}

# Função para gerar o supergraph schema
generate_supergraph() {
    echo -e "${CYAN}🔧 Gerando supergraph schema...${NC}"
    
    cd "$ROUTER_DIR"
    
    # Gerar o supergraph schema
    rover supergraph compose --config supergraph-config.yaml --output supergraph.graphql
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Supergraph schema gerado com sucesso${NC}"
    else
        echo -e "${RED}❌ Erro ao gerar supergraph schema${NC}"
        return 1
    fi
}

# Função para iniciar o Apollo Router
start_router() {
    echo -e "${CYAN}🔧 Iniciando Apollo Router na porta $ROUTER_PORT...${NC}"
    
    cd "$ROUTER_DIR"
    
    # Verificar se o router já está rodando na porta
    if lsof -i :$ROUTER_PORT >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  Porta $ROUTER_PORT já está em uso${NC}"
        return 1
    fi
    
    # Iniciar o router em background
    rover dev --supergraph supergraph.graphql --config router.yaml > "/tmp/federation-router.log" 2>&1 &
    local pid=$!
    PIDS+=($pid)
    
    echo -e "${GREEN}   ✅ Apollo Router iniciado (PID: $pid)${NC}"
    
    # Aguardar o router estar pronto
    echo -e "${CYAN}   ⏳ Aguardando Apollo Router estar pronto...${NC}"
    for i in {1..30}; do
        if curl -s "http://localhost:$ROUTER_PORT" >/dev/null 2>&1; then
            echo -e "${GREEN}   ✅ Apollo Router está pronto!${NC}"
            return 0
        fi
        sleep 1
    done
    
    echo -e "${RED}   ❌ Apollo Router não respondeu após 30 segundos${NC}"
    return 1
}

# Verificar se o Apollo Router está instalado
if ! check_router; then
    exit 1
fi

# Iniciar todos os subgraphs
echo -e "\n${BLUE}📡 INICIANDO SUBGRAPHS${NC}"
echo -e "${BLUE}=====================${NC}"

start_subgraph "customers" $CUSTOMERS_PORT
start_subgraph "products" $PRODUCTS_PORT
start_subgraph "services" $SERVICES_PORT
start_subgraph "offers" $OFFERS_PORT
start_subgraph "categories" $CATEGORIES_PORT

# Aguardar um pouco para todos os subgraphs estarem estáveis
echo -e "\n${CYAN}⏳ Aguardando subgraphs estabilizarem...${NC}"
sleep 5

# Gerar supergraph schema
echo -e "\n${BLUE}🔧 CONFIGURANDO ROUTER${NC}"
echo -e "${BLUE}======================${NC}"

if ! generate_supergraph; then
    echo -e "${RED}❌ Falha ao gerar supergraph schema${NC}"
    exit 1
fi

# Iniciar Apollo Router
if ! start_router; then
    echo -e "${RED}❌ Falha ao iniciar Apollo Router${NC}"
    exit 1
fi

# Aguardar um pouco para o router estar estável
sleep 3

echo -e "\n${GREEN}🎉 FEDERATION INICIADA COM SUCESSO!${NC}"
echo -e "${GREEN}===================================${NC}"
echo -e "${CYAN}📊 Apollo Router: http://localhost:$ROUTER_PORT${NC}"
echo -e "${CYAN}📡 Subgraphs:${NC}"
echo -e "${CYAN}   - Customers: http://localhost:$CUSTOMERS_PORT/query${NC}"
echo -e "${CYAN}   - Products:  http://localhost:$PRODUCTS_PORT/query${NC}"
echo -e "${CYAN}   - Services:  http://localhost:$SERVICES_PORT/query${NC}"
echo -e "${CYAN}   - Offers:    http://localhost:$OFFERS_PORT/query${NC}"
echo -e "${CYAN}   - Categories: http://localhost:$CATEGORIES_PORT/query${NC}"
echo -e "\n${YELLOW}💡 Use Ctrl+C para parar todos os serviços${NC}"
echo -e "${YELLOW}📝 Logs disponíveis em /tmp/federation-*.log${NC}"

# Teste rápido do router
echo -e "\n${CYAN}🧪 Testando Apollo Router...${NC}"
if curl -s -X POST "http://localhost:$ROUTER_PORT" \
    -H "Content-Type: application/json" \
    -d '{"query":"query { __schema { queryType { name } } }"}' \
    | grep -q "Query"; then
    echo -e "${GREEN}✅ Apollo Router funcionando corretamente!${NC}"
else
    echo -e "${RED}❌ Apollo Router não está respondendo corretamente${NC}"
fi

# Manter o script rodando
echo -e "\n${BLUE}🔄 Monitorando serviços... (Ctrl+C para parar)${NC}"
while true; do
    sleep 10
    
    # Verificar se todos os processos ainda estão rodando
    all_running=true
    for pid in "${PIDS[@]}"; do
        if ! kill -0 "$pid" 2>/dev/null; then
            echo -e "${RED}❌ Processo $pid parou inesperadamente${NC}"
            all_running=false
        fi
    done
    
    if [ "$all_running" = false ]; then
        echo -e "${RED}❌ Alguns serviços pararam. Encerrando...${NC}"
        break
    fi
done
