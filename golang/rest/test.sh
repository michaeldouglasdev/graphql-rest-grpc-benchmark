#!/bin/bash

# Script para testar a API REST
echo "🧪 Testando API REST com Gin..."
echo ""

BASE_URL="http://localhost:4008"

# Função para fazer requisições
test_endpoint() {
    local method=$1
    local endpoint=$2
    
    echo "🔍 $method $endpoint"
    curl -s -X $method "$BASE_URL$endpoint" | jq '.' 2>/dev/null || curl -s -X $method "$BASE_URL$endpoint"
    echo ""
    echo "---"
    echo ""
}

# Verificar se o servidor está rodando
echo "🔍 Verificando se o servidor está rodando..."
if ! curl -s "$BASE_URL/health" > /dev/null; then
    echo "❌ Servidor não está rodando. Execute: ./run.sh"
    exit 1
fi

echo "✅ Servidor está rodando!"
echo ""

# Testes básicos
echo "📡 Testando endpoints básicos..."
test_endpoint "GET" "/"
test_endpoint "GET" "/health"

# Testes de listagem
echo "📋 Testando endpoints de listagem..."
test_endpoint "GET" "/api/v1/products"
test_endpoint "GET" "/api/v1/users"
test_endpoint "GET" "/api/v1/categories"

echo "✅ Testes concluídos!"
echo ""
echo "💡 Dica: Para ver logs detalhados, execute o servidor em outro terminal:"
echo "   ./run.sh"
