#!/bin/bash

# Script para matar subgraphs nas portas 8081-8085
echo "🔍 Procurando processos nas portas 8081-8085..."

# Encontrar PIDs dos processos nas portas
PIDS=$(lsof -ti:8081,8082,8083,8084,8085 2>/dev/null)

if [ -z "$PIDS" ]; then
    echo "✅ Nenhum processo encontrado nas portas 8081-8085"
    exit 0
fi

echo "📋 Processos encontrados:"
echo "$PIDS"

# Matar os processos
echo "💀 Matando processos..."
kill -9 $PIDS

# Verificar se foram mortos
sleep 1
REMAINING=$(lsof -ti:8081,8082,8083,8084,8085 2>/dev/null)

if [ -z "$REMAINING" ]; then
    echo "✅ Todos os subgraphs foram mortos com sucesso!"
else
    echo "⚠️  Alguns processos ainda estão rodando:"
    echo "$REMAINING"
    echo "Tentando matar novamente..."
    kill -9 $REMAINING
fi

# Verificação final
sleep 1
FINAL_CHECK=$(lsof -ti:8081,8082,8083,8084,8085 2>/dev/null)

if [ -z "$FINAL_CHECK" ]; then
    echo "🎉 Todos os subgraphs foram mortos!"
else
    echo "❌ Ainda há processos rodando. PIDs: $FINAL_CHECK"
    echo "Execute manualmente: kill -9 $FINAL_CHECK"
fi
