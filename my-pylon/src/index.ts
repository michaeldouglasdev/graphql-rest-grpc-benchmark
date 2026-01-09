import { app } from "@getcronit/pylon";
import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "./data";
import { cpuResolvers } from "./cpu-resolvers";

export const graphql = {
  Query: {
    hello: async () => {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      return "Hello, world!";
    },
    bye: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return "Bye, world!";
    },
    me: async () => {
      return {
        ...ME,
        address: ADDRESS,
      };
    },
    services: async () => {
      return SERVICES;
    },
    categories: async () => {
      return CATEGORIES;
    },
    featuredProducts: async () => {
      return FEATURED_PRODUCTS;
    },
    offerSections: async () => {
      return OFFER_SECTIONS;
    },
    // CPU-intensive queries
    fibonacci: cpuResolvers.Query.fibonacci,
    primeNumbers: cpuResolvers.Query.primeNumbers,
    matrixMultiplication: cpuResolvers.Query.matrixMultiplication,
    cpuIntensive: cpuResolvers.Query.cpuIntensive,
    sortArray: cpuResolvers.Query.sortArray,
    stringProcessing: cpuResolvers.Query.stringProcessing,
    dataProcessing: cpuResolvers.Query.dataProcessing,
  },
  Mutation: {},
};

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ status: "ok", server: "pylon-graphql" });
});

export default app;
