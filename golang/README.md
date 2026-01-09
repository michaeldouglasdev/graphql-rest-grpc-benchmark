# 🚀 Projeto Go - GraphQL + REST

Este projeto contém implementações separadas de GraphQL e REST em Go.

## 📁 Estrutura do Projeto

```
golang/
├── graphql/              # Servidor GraphQL
│   ├── server.go         # Servidor principal (porta 4007)
│   ├── data/             # Dados do sistema
│   ├── graph/            # Schema e resolvers GraphQL
│   ├── go.mod            # Dependências GraphQL
│   └── ...
└── rest/                 # Servidor REST
    ├── main.go           # Servidor principal (porta 4008)
    ├── run.sh            # Script de execução
    ├── test.sh           # Script de teste
    ├── go.mod            # Dependências REST
    └── README.md         # Documentação REST
```

## 🚀 Como Executar

### GraphQL Server

```bash
cd graphql/
go run server.go
# Disponível em: http://localhost:4007
```

### REST Server

```bash
cd rest/
./run.sh
# Disponível em: http://localhost:4008
```

## 📡 Endpoints

### GraphQL (Porta 4007)

- `POST /query` - Endpoint GraphQL
- `GET /` - GraphQL Playground

### REST (Porta 4008)

- `GET /` - Informações da API
- `GET /health` - Health check
- `GET /api/v1/products` - Listar produtos
- `GET /api/v1/users` - Listar usuários
- `GET /api/v1/categories` - Listar categorias

## 🔧 Tecnologias

- **GraphQL**: gqlgen
- **REST**: Gin
- **Go**: 1.24.5

## 🧪 Testes

```bash
# Testar REST
cd rest/
./test.sh

# Testar GraphQL
cd graphql/
# Use o GraphQL Playground em http://localhost:4007
```
