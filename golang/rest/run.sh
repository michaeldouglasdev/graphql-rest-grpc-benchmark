#!/bin/bash

# Script para executar o servidor REST com Gin
echo "🚀 Iniciando servidor REST com Gin..."

# Verificar se o Go está instalado
if ! command -v go &> /dev/null; then
    echo "❌ Go não está instalado. Por favor, instale o Go primeiro."
    exit 1
fi

# Ir para o diretório do projeto
cd "$(dirname "$0")"

# Baixar dependências
echo "📦 Baixando dependências..."
go mod tidy

# Executar o servidor
echo "🌟 Executando servidor REST na porta 4008..."
echo "📡 API disponível em: http://localhost:4008/api/v1"
echo "🔍 Health check: http://localhost:4008/health"
echo ""
echo "Endpoints disponíveis:"
echo "  GET /api/v1/products"
echo "  GET /api/v1/users"
echo "  GET /api/v1/categories"
echo ""
echo "Pressione Ctrl+C para parar o servidor"
echo ""

# Executar o servidor REST
go run main.go
