#!/bin/bash

# Script para parar todos os serviços do Apollo Federation
# Autor: Sistema de Benchmark GraphQL vs REST

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Portas dos serviços
CUSTOMERS_PORT=8081
PRODUCTS_PORT=8082
SERVICES_PORT=8083
OFFERS_PORT=8084
CATEGORIES_PORT=8085
ROUTER_PORT=4000

echo -e "${BLUE}🛑 PARANDO APOLLO FEDERATION${NC}"
echo -e "${BLUE}============================${NC}"

# Função para parar processo na porta
stop_port() {
    local port=$1
    local name=$2
    
    echo -e "${CYAN}🔧 Parando $name (porta $port)...${NC}"
    
    # Encontrar e parar processos na porta
    local pids=$(lsof -ti :$port 2>/dev/null || true)
    
    if [ -z "$pids" ]; then
        echo -e "${YELLOW}   ⚠️  Nenhum processo encontrado na porta $port${NC}"
        return 0
    fi
    
    for pid in $pids; do
        echo -e "${CYAN}   Parando processo $pid...${NC}"
        kill -TERM "$pid" 2>/dev/null || true
    done
    
    # Aguardar um pouco
    sleep 2
    
    # Verificar se ainda estão rodando e forçar parada
    pids=$(lsof -ti :$port 2>/dev/null || true)
    if [ -n "$pids" ]; then
        echo -e "${YELLOW}   Forçando parada...${NC}"
        for pid in $pids; do
            kill -9 "$pid" 2>/dev/null || true
        done
    fi
    
    echo -e "${GREEN}   ✅ $name parado${NC}"
}

# Parar todos os serviços
stop_port $CUSTOMERS_PORT "Customers Subgraph"
stop_port $PRODUCTS_PORT "Products Subgraph"
stop_port $SERVICES_PORT "Services Subgraph"
stop_port $OFFERS_PORT "Offers Subgraph"
stop_port $CATEGORIES_PORT "Categories Subgraph"
stop_port $ROUTER_PORT "Apollo Router"

# Parar processos Go relacionados
echo -e "${CYAN}🔧 Parando processos Go relacionados...${NC}"
pkill -f "go run server.go" 2>/dev/null || true
pkill -f "rover dev" 2>/dev/null || true

# Limpar arquivos temporários
echo -e "${CYAN}🧹 Limpando arquivos temporários...${NC}"
rm -f /tmp/federation-*.log 2>/dev/null || true

echo -e "\n${GREEN}✅ TODOS OS SERVIÇOS FORAM PARADOS${NC}"
echo -e "${GREEN}===================================${NC}"
