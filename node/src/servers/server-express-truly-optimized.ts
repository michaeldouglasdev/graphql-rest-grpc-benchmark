import express from "express";
import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

async function bootstrap() {
  const app = express();

  // Set default headers for all responses
  app.use((req, res, next) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "public, max-age=300");
    next();
  });

  // Minimal middleware - only what's absolutely necessary
  app.use(express.json());

  // Pre-compute responses for maximum performance
  const meResponse = JSON.stringify(ME);
  const meWithAddressResponse = JSON.stringify({
    ...ME,
    address: ADDRESS,
  });
  const servicesResponse = JSON.stringify(SERVICES);
  const categoriesResponse = JSON.stringify(CATEGORIES);
  const featuredProductsResponse = JSON.stringify(FEATURED_PRODUCTS);
  const offersResponse = JSON.stringify(OFFER_SECTIONS);

  app.get("/me", (req, res) => {
    res.send(meResponse);
  });

  app.get("/me-with-address", (req, res) => {
    res.send(meWithAddressResponse);
  });

  app.get("/services", (req, res) => {
    res.send(servicesResponse);
  });

  app.get("/categories", (req, res) => {
    res.send(categoriesResponse);
  });

  app.get("/featured-products", (req, res) => {
    res.send(featuredProductsResponse);
  });

  app.get("/offers", (req, res) => {
    res.send(offersResponse);
  });

  const port = 4022;
  app.listen(port, () => {
    console.log(
      `Truly Optimized Express server running on http://localhost:${port}`
    );
  });
}

bootstrap().catch((error) => {
  console.error("Error starting truly optimized Express server:", error);
  process.exit(1);
});
