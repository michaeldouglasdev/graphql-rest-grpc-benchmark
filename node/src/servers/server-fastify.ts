import fastify from "fastify";
import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

const app = fastify({ logger: false });

// Endpoint para usuário com endereço
app.get("/me-with-address", async (request, reply) => {
  return {
    ...ME,
    address: ADDRESS,
  };
});

// Endpoint para serviços
app.get("/services", async (request, reply) => {
  return SERVICES;
});

// Endpoint para categorias
app.get("/categories", async (request, reply) => {
  return CATEGORIES;
});

// Endpoint para produtos em destaque
app.get("/featured-products", async (request, reply) => {
  return FEATURED_PRODUCTS;
});

// Endpoint para ofertas
app.get("/offers", async (request, reply) => {
  return OFFER_SECTIONS;
});

// Health check
app.get("/health", async (request, reply) => {
  return { status: "ok", server: "fastify-rest" };
});

const start = async () => {
  try {
    await app.listen({ port: 4024, host: "0.0.0.0" });
    console.log("🚀 Fastify REST Server rodando em http://localhost:4024");
    console.log("📋 Endpoints disponíveis:");
    console.log("- GET /me-with-address");
    console.log("- GET /services");
    console.log("- GET /categories");
    console.log("- GET /featured-products");
    console.log("- GET /offers");
    console.log("- GET /health");
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
