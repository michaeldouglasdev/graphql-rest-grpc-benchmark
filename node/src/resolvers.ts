import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "./data";
import { cpuResolvers } from "./cpu-resolvers";

export const resolvers = {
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
      return ME;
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
    ...cpuResolvers.Query,
  },
  User: {
    address: () => {
      return ADDRESS;
    },
  },
};
