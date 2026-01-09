import { createHash } from "crypto";

// Simple queries for testing
export const queries = {
  me: `
    query Me {
      me {
        __typename
        id
        name
        cpf
        email
        dateOfBirth
        avatar
      }
    }
  `,
  meWithAddress: `
    query MeWithAddress {
      me {
        __typename
        id
        name
        cpf
        email
        dateOfBirth
        avatar
        address {
          __typename
          id
          name
          country
          state
          city
          district
          street
          number
          complement
        }
      }
    }
  `,
  fullUser: `
    query {
      me {
        __typename
        id
        name
        cpf
        email
        dateOfBirth
        avatar
        address {
          __typename
          id
          name
          country
          state
          city
          district
          street
          number
          complement
        }
      }
    }
  `,
  homeScreenQuery: `
    query HomeScreenQuery {
      me {
        __typename
        id
        name
        cpf
        email
        dateOfBirth
        avatar
        address {
          __typename
          id
          name
          country
          state
          city
          district
          street
          number
          complement
        }
      }
      services {
        __typename
        id
        name
        description
        price
        duration
        category
        available
        location
      }
      categories {
        __typename
        id
        name
        description
        icon
        productCount
        serviceCount
      }
      featuredProducts {
        __typename
        id
        title
        products {
          __typename
          id
          name
          brand
          quantityInStock
          price
          gallery
          description
          category
          available
        }
      }
      offerSections {
        __typename
        id
        title
        products {
          __typename
          id
          name
          brand
          quantityInStock
          price
          gallery
          description
          category
          available
        }
      }
    }
  `,
  // Queries individuais para simular REST (5 requisições separadas)
  meWithAddressQuery: `
    query MeWithAddressQuery {
      me {
        __typename
        id
        name
        cpf
        email
        dateOfBirth
        avatar
        address {
          __typename
          id
          name
          country
          state
          city
          district
          street
          number
          complement
        }
      }
    }
  `,
  servicesQuery: `
    query ServicesQuery {
      services {
        __typename
        id
        name
        description
        price
        duration
        category
        available
        location
      }
    }
  `,
  categoriesQuery: `
    query CategoriesQuery {
      categories {
        __typename
        id
        name
        description
        icon
        productCount
        serviceCount
      }
    }
  `,
  featuredProductsQuery: `
    query FeaturedProductsQuery {
      featuredProducts {
        __typename
        id
        title
        products {
          __typename
          id
          name
          brand
          quantityInStock
          price
          gallery
          description
          category
          available
        }
      }
    }
  `,
  offersQuery: `
    query OffersQuery {
      offerSections {
        __typename
        id
        title
        products {
          __typename
          id
          name
          brand
          quantityInStock
          price
          gallery
          description
          category
          available
        }
      }
    }
  `,
};

// Generate hash for a query
export function generateQueryHash(query: string): string {
  return createHash("sha256").update(query).digest("hex");
}

// Store queries by hash
export const persistedQueries: Record<string, string> = {};

// Initialize persisted queries
Object.values(queries).forEach((query) => {
  const hash = generateQueryHash(query);
  persistedQueries[hash] = query;
});

// Get query by hash
export function getQueryByHash(hash: string): string | undefined {
  return persistedQueries[hash];
}

// Get all persisted queries
export function getAllPersistedQueries(): Record<string, string> {
  return persistedQueries;
}

// Add a new persisted query
export function addPersistedQuery(query: string): string {
  const hash = generateQueryHash(query);
  persistedQueries[hash] = query;
  return hash;
}
