import { NestFactory } from "@nestjs/core";
import { Module } from "@nestjs/common";
import {
  Query,
  Resolver,
  ObjectType,
  Field,
  ID,
  Int,
  Float,
} from "@nestjs/graphql";
import { GraphQLModule } from "@nestjs/graphql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import { join } from "path";
import {
  ME,
  ADDRESS,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

// NestJS ObjectTypes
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

// Resolver
@Resolver()
class AppResolver {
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

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), "schema.gql"),
      sortSchema: true,
      introspection: false,
      debug: false,
      playground: false,
    }),
  ],
  providers: [AppResolver],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  await app.listen(4039);

  console.log(
    `🚀 NestJS GraphQL Server (Node) running on http://localhost:4039/graphql`
  );
}

bootstrap().catch((error) => {
  console.error("Error starting NestJS GraphQL server:", error);
  process.exit(1);
});
