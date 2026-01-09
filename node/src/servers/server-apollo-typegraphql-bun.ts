import "reflect-metadata";
import { buildSchema, ID, Int, Float } from "type-graphql";
import { Resolver, Query, ObjectType, Field } from "type-graphql";
import { ApolloServer } from "@apollo/server";
import { Elysia } from "elysia";
import "@apollo/server";
import {
  ME,
  ADDRESS,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";
import apollo from "@elysiajs/apollo";
import apolloElysia from "../elysia-apollo-plugin";

// TypeGraphQL ObjectTypes
@ObjectType()
class Address {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  country!: string;

  @Field(() => String)
  state!: string;

  @Field(() => String)
  city!: string;

  @Field(() => String)
  district!: string;

  @Field(() => String)
  street!: string;

  @Field(() => String)
  number!: string;

  @Field(() => String, { nullable: true })
  complement?: string;
}

@ObjectType()
class User {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  cpf!: string;

  @Field(() => String)
  email!: string;

  @Field(() => String)
  dateOfBirth!: string;

  @Field(() => String)
  avatar!: string;

  @Field(() => Address)
  address!: Address;
}

@ObjectType()
class Product {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  brand!: string;

  @Field(() => Int)
  quantityInStock!: number;

  @Field(() => Float)
  price!: number;

  @Field(() => [String])
  gallery!: string[];

  @Field(() => String)
  description!: string;

  @Field(() => String)
  category!: string;

  @Field()
  available!: boolean;
}

@ObjectType()
class FeaturedProductSection {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  title!: string;

  @Field(() => [Product])
  products!: Product[];
}

@ObjectType()
class OfferSection {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  title!: string;

  @Field(() => [Product])
  products!: Product[];
}

@ObjectType()
class Service {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  description!: string;

  @Field(() => Float)
  price!: number;

  @Field(() => Int)
  duration!: number;

  @Field(() => String)
  category!: string;

  @Field()
  available!: boolean;

  @Field(() => String)
  location!: string;
}

@ObjectType()
class Category {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  description!: string;

  @Field(() => String)
  icon!: string;

  @Field(() => Int)
  productCount!: number;

  @Field(() => Int)
  serviceCount!: number;
}

// Resolver usando TypeGraphQL
@Resolver()
class QueryResolver {
  @Query(() => User)
  me() {
    return {
      ...ME,
      address: ADDRESS,
    };
  }

  @Query(() => [FeaturedProductSection])
  featuredProducts() {
    return FEATURED_PRODUCTS;
  }

  @Query(() => [OfferSection])
  offerSections() {
    return OFFER_SECTIONS;
  }

  @Query(() => [Service])
  services() {
    return SERVICES;
  }

  @Query(() => [Category])
  categories() {
    return CATEGORIES;
  }
}

// Build schema usando TypeGraphQL
const schema = await buildSchema({
  resolvers: [QueryResolver],
});

// Criar handler para Elysia usando Apollo Server
/*const app = new Elysia()
  .post("/graphql", async (ctx) => {
    try {
      const body = await ctx.request.json();
      const httpGraphQLResponse = await apolloServer.executeHTTPRequest({
        httpRequest: {
          method: ctx.request.method,
          headers: Object.fromEntries(ctx.request.headers.entries()),
          body: JSON.stringify(body),
          url: ctx.request.url,
        } as any,
        context: async () => ({}),
      });

      return new Response(httpGraphQLResponse.body.string, {
        status: httpGraphQLResponse.status || 200,
        headers: {
          "content-type": "application/json",
          ...httpGraphQLResponse.headers,
        },
      });
    } catch (error: any) {
      return new Response(
        JSON.stringify({ errors: [{ message: error.message }] }),
        {
          status: 500,
          headers: { "content-type": "application/json" },
        }
      );
    }
  })
  .get("/health", () => {
    return { status: "ok", server: "apollo-typegraphql-bun" };
  })
  .listen(4040);
*/

const app = new Elysia()
  .use(
    apollo({
      schema,
      persistedQueries: {
        ttl: null,
      },
    })
  )
  .listen(4040);
console.log(
  "🚀 Apollo Server with TypeGraphQL (Bun) rodando em http://localhost:4040"
);
console.log(`📊 GraphQL Playground: http://localhost:4040/graphql`);
console.log("- GET /health");
