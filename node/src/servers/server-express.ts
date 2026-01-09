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

  app.use((req, res, next) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "public, max-age=300");
    next();
  });

  app.use(express.json());

  app.get("/me", async (req, res) => {
    try {
      res.json(ME);
    } catch (error) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/me-with-address", async (req, res) => {
    try {
      const response = {
        ...ME,
        address: ADDRESS,
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/services", async (req, res) => {
    try {
      res.json(SERVICES);
    } catch (error) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/categories", async (req, res) => {
    try {
      res.json(CATEGORIES);
    } catch (error) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/featured-products", async (req, res) => {
    try {
      res.json(FEATURED_PRODUCTS);
    } catch (error) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.get("/offers", async (req, res) => {
    try {
      res.json(OFFER_SECTIONS);
    } catch (error) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  app.listen(4020, () =>
    console.log("Server REST is running on http://localhost:4020")
  );
}

bootstrap();
