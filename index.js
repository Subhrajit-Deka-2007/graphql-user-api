const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const mongoose = require("mongoose");
const { buildSchema } = require("graphql");

const app = express();

// ─────────────────────────────────────────
// MongoDB User Model
// ─────────────────────────────────────────
const User = mongoose.model(
  "User",
  new mongoose.Schema({
    name: String,
    email: String,
  }),
);

// ─────────────────────────────────────────
// GraphQL Schema
// ─────────────────────────────────────────
const schema = buildSchema(`
  type User {
    id: ID
    name: String
    email: String
  }

  type Query {
    getUser(id: ID!): User
    getUsers: [User]
  }

  type Mutation {
    createUser(name: String!, email: String!): User
    deleteUser(id: ID!): String
  }
`);

// ─────────────────────────────────────────
// Resolvers
// ─────────────────────────────────────────
const resolvers = {
  getUser: async ({ id }) => {
    return await User.findById(id);
  },
  getUsers: async () => {
    return await User.find();
  },
  createUser: async ({ name, email }) => {
    return await User.create({ name, email });
  },
  deleteUser: async ({ id }) => {
    await User.findByIdAndDelete(id);
    return "User deleted successfully";
  },
};

// ─────────────────────────────────────────
// GraphQL Endpoint
// ─────────────────────────────────────────
app.use(
  "/graphql",
  graphqlHTTP({
    schema: schema,
    rootValue: resolvers,
    graphiql: true,
  }),
);

// ─────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────
mongoose.connect("mongodb://localhost:27017/graphql-demo").then(() => {
  console.log("[APP] Connected to MongoDB");
  app.listen(2000, () => console.log("[APP] Running on port 3000"));
});
