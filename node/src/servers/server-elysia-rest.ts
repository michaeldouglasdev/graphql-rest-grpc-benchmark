import { Elysia } from "elysia";
import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

const app = new Elysia()
  // Endpoint para usuário com endereço
  .get("/me-with-address", () => {
    return {
      ...ME,
      address: ADDRESS,
    };
  })
  // Endpoint para serviços
  .get("/services", () => {
    return SERVICES;
  })
  // Endpoint para categorias
  .get("/categories", () => {
    return CATEGORIES;
  })
  // Endpoint para produtos em destaque
  .get("/featured-products", () => {
    return FEATURED_PRODUCTS;
  })
  // Endpoint para ofertas
  .get("/offers", () => {
    return OFFER_SECTIONS;
  })
  // Health check
  .get("/health", () => {
    return { status: "ok", server: "elysia-rest" };
  })
  .listen(4026);

console.log("🚀 Elysia REST Server rodando em http://localhost:4026");
console.log("📋 Endpoints disponíveis:");
console.log("- GET /me-with-address");
console.log("- GET /services");
console.log("- GET /categories");
console.log("- GET /featured-products");
console.log("- GET /offers");
console.log("- GET /health");
