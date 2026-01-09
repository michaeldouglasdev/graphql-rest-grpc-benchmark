#!/bin/bash

# Script para iniciar subgraphs individuais em desenvolvimento
# Uso: ./dev-subgraph.sh [customers|products|services|offers|categories]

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

# Função para obter porta do subgraph
get_subgraph_port() {
    case "$1" in
        "customers") echo "4000" ;;
        "products") echo "8081" ;;
        "services") echo "8082" ;;
        "offers") echo "8083" ;;
        "categories") echo "8084" ;;
        *) echo "" ;;
    esac
}

# Função para mostrar ajuda
show_help() {
    echo -e "${BLUE}🚀 DEV SUBGRAPH STARTER${NC}"
    echo -e "${BLUE}======================${NC}"
    echo -e "${CYAN}Uso: $0 [subgraph]${NC}"
    echo -e "${CYAN}Subgraphs disponíveis:${NC}"
    echo -e "${CYAN}  - customers (porta 4000)${NC}"
    echo -e "${CYAN}  - products (porta 8081)${NC}"
    echo -e "${CYAN}  - services (porta 8082)${NC}"
    echo -e "${CYAN}  - offers (porta 8083)${NC}"
    echo -e "${CYAN}  - categories (porta 8084)${NC}"
    echo -e "\n${YELLOW}Exemplos:${NC}"
    echo -e "${YELLOW}  $0 customers${NC}"
    echo -e "${YELLOW}  $0 products${NC}"
    echo -e "${YELLOW}  $0 all${NC}"
}

# Função para iniciar um subgraph
start_subgraph() {
    local name=$1
    local port=$(get_subgraph_port "$name")
    local dir="$SUBGRAPHS_DIR/$name"
    
    if [ -z "$port" ]; then
        echo -e "${RED}❌ Subgraph '$name' não encontrado${NC}"
        return 1
    fi
    
    echo -e "${CYAN}🔧 Iniciando $name na porta $port...${NC}"
    
    if [ ! -d "$dir" ]; then
        echo -e "${RED}❌ Diretório $dir não encontrado${NC}"
        return 1
    fi
    
    cd "$dir"
    
    # Verificar se o servidor já está rodando na porta
    if lsof -i :$port >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  Porta $port já está em uso${NC}"
        echo -e "${YELLOW}💡 Parando processo existente...${NC}"
        lsof -ti :$port | xargs kill -9 2>/dev/null || true
        sleep 2
    fi
    
    echo -e "${GREEN}✅ Iniciando $name...${NC}"
    echo -e "${CYAN}📡 URL: http://localhost:$port/query${NC}"
    echo -e "${YELLOW}💡 Use Ctrl+C para parar${NC}"
    echo ""
    
    # Iniciar o servidor
    go run server.go
}

# Função para iniciar todos os subgraphs
start_all() {
    echo -e "${BLUE}🚀 INICIANDO TODOS OS SUBGRAPHS${NC}"
    echo -e "${BLUE}===============================${NC}"
    
    local subgraphs=("customers" "products" "services" "offers" "categories")
    
    for subgraph in "${subgraphs[@]}"; do
        echo -e "${CYAN}Iniciando $subgraph...${NC}"
        start_subgraph "$subgraph" &
        sleep 2
    done
    
    echo -e "${GREEN}✅ Todos os subgraphs foram iniciados${NC}"
    echo -e "${CYAN}📡 URLs:${NC}"
    for subgraph in "${subgraphs[@]}"; do
        local port=$(get_subgraph_port "$subgraph")
        echo -e "${CYAN}  - $subgraph: http://localhost:$port/query${NC}"
    done
    
    echo -e "\n${YELLOW}💡 Use Ctrl+C para parar todos${NC}"
    
    # Aguardar
    wait
}

# Verificar argumentos
if [ $# -eq 0 ]; then
    show_help
    exit 1
fi

case "$1" in
    "all")
        start_all
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        if [[ -n "$(get_subgraph_port "$1")" ]]; then
            start_subgraph "$1"
        else
            echo -e "${RED}❌ Subgraph '$1' não encontrado${NC}"
            show_help
            exit 1
        fi
        ;;
esac
