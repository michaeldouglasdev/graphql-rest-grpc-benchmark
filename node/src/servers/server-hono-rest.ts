import { Hono } from "hono";
import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

const app = new Hono();

// Endpoint para usuário com endereço
app.get("/me-with-address", (c) => {
  return c.json({
    ...ME,
    address: ADDRESS,
  });
});

// Endpoint para serviços
app.get("/services", (c) => {
  return c.json(SERVICES);
});

// Endpoint para categorias
app.get("/categories", (c) => {
  return c.json(CATEGORIES);
});

// Endpoint para produtos em destaque
app.get("/featured-products", (c) => {
  return c.json(FEATURED_PRODUCTS);
});

// Endpoint para ofertas
app.get("/offers", (c) => {
  return c.json(OFFER_SECTIONS);
});

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok", server: "hono-rest" });
});

const port = 4043;
Bun.serve({
  fetch: app.fetch,
  port,
});

console.log(`🚀 Hono REST Server (Bun) rodando em http://localhost:${port}`);
console.log("📋 Endpoints disponíveis:");
console.log("- GET /me-with-address");
console.log("- GET /services");
console.log("- GET /categories");
console.log("- GET /featured-products");
console.log("- GET /offers");
console.log("- GET /health");


