import "reflect-metadata";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { buildSchema, ID, Int, Float } from "type-graphql";
import { Resolver, Query, ObjectType, Field } from "type-graphql";
import {
  ME,
  ADDRESS,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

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

  @Field(() => Boolean)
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

  @Field(() => Boolean)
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

async function bootstrap() {
  const schema = await buildSchema({
    resolvers: [QueryResolver],
    validate: false, // Desabilitar validação para performance
  });

  const server = new ApolloServer({
    schema,
    introspection: false,
    includeStacktraceInErrorResponses: false,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 4038 },
  });

  console.log(`🚀 Apollo Server with TypeGraphQL (Node) running on ${url}`);
}

bootstrap().catch((error) => {
  console.error("Error starting Apollo TypeGraphQL server:", error);
  process.exit(1);
});
