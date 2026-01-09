#!/bin/bash

# Teste básico - Query simples
echo "=== Teste 1: Query simples (me) ==="
curl -X POST http://localhost:4042/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { me { id name email } }"
  }'

echo -e "\n\n"

# Teste completo - Query fullUser
echo "=== Teste 2: Query completa (fullUser) ==="
curl -X POST http://localhost:4042/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { me { id name cpf email dateOfBirth avatar address { id name country state city district street number complement } } }"
  }'

echo -e "\n\n"

# Teste APQ - Primeira chamada (aprender query)
echo "=== Teste 3: APQ - Primeira chamada (aprender query) ==="
QUERY_HASH=$(echo -n 'query { me { id name email } }' | shasum -a 256 | cut -d" " -f1)
curl -X POST http://localhost:4042/graphql \
  -H "Content-Type: application/json" \
  -d "{
    \"query\": \"query { me { id name email } }\",
    \"extensions\": {
      \"persistedQuery\": {
        \"version\": 1,
        \"sha256Hash\": \"$QUERY_HASH\"
      }
    }
  }"

echo -e "\n\n"

# Teste APQ - Segunda chamada (usar apenas hash)
echo "=== Teste 4: APQ - Segunda chamada (apenas hash) ==="
QUERY_HASH=$(echo -n 'query { me { id name email } }' | shasum -a 256 | cut -d" " -f1)
curl -X POST http://localhost:4042/graphql \
  -H "Content-Type: application/json" \
  -d "{
    \"extensions\": {
      \"persistedQuery\": {
        \"version\": 1,
        \"sha256Hash\": \"$QUERY_HASH\"
      }
    }
  }"

echo -e "\n\n"

# Teste Health
echo "=== Teste 5: Health Check ==="
curl -X GET http://localhost:4042/health

echo -e "\n\n"

# Teste GET /graphql (playground)
echo "=== Teste 6: GET /graphql (playground) ==="
curl -X GET http://localhost:4042/graphql

echo -e "\n"







