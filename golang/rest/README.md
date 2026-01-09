# 🚀 Servidor REST com Gin

Servidor REST simples implementado com **Gin** para listagem de dados.

## 🎯 Características

- ⚡ **Performance**: Gin é uma das bibliotecas REST mais rápidas para Go
- 🧹 **Simplicidade**: Apenas endpoints de listagem (GET)
- 🔧 **Middleware**: Logger, Recovery, CORS incluídos
- 📁 **Estrutura separada**: Pasta própria para evitar conflitos

## 🚀 Como Executar

```bash
# Executar servidor
./run.sh

# Testar API
./test.sh
```

## 📡 Endpoints Disponíveis

### 🏠 Básicos

- `GET /` - Informações da API
- `GET /health` - Health check

### 📋 Listagem

- `GET /api/v1/products` - Listar produtos
- `GET /api/v1/users` - Listar usuários
- `GET /api/v1/categories` - Listar categorias

## 🔧 Configuração

- **Porta**: 4008 (configurável via `REST_PORT`)
- **Modo**: Release (otimizado)

## 🧪 Teste Rápido

```bash
# Health check
curl http://localhost:4008/health

# Listar produtos
curl http://localhost:4008/api/v1/products

# Listar usuários
curl http://localhost:4008/api/v1/users
```

## 📊 Estrutura do Projeto

```
golang/
├── graphql/          # Servidor GraphQL (porta 4007)
│   ├── server.go
│   └── ...
└── rest/             # Servidor REST (porta 4008)
    ├── main.go       # Servidor principal
    ├── run.sh        # Script de execução
    ├── test.sh       # Script de teste
    └── README.md     # Esta documentação
```

## 🎨 Dados de Exemplo

### Produtos

- Paracetamol 500mg
- Ibuprofeno 400mg
- Vitamina D3 2000UI
- Protetor Solar FPS 60
- Shampoo Anticaspa
- Vacina da Gripe 2024

### Usuários

- João Silva
- Maria Santos
- Pedro Costa
- Ana Oliveira
- Carlos Lima

### Categorias

- Medicamentos
- Vacinas
- Dermocosméticos
- Suplementos
- Cuidados Pessoais
