const express = require("express");
const cors = require("cors"); // 👈 ADD THIS
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");
const mongoose = require("mongoose");
const User = require("./models/User");

const app = express();

/* ----------------- CORS ----------------- */
app.use(cors({
  origin: "*", // 👈 Allow all origins
}));

/* ----------------- MONGODB CONNECTION ----------------- */
mongoose
  .connect("mongodb://127.0.0.1:27017/graphqlDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

/* ----------------- GRAPHQL SCHEMA ----------------- */
const schema = buildSchema(`
  type User {
    id: ID
    name: String
    email: String
  }

  type Query {
    users: [User]
    user(id: ID!): User
  }

  type Mutation {
    addUser(name: String!, email: String!): User
  }
`);

/* ----------------- RESOLVERS ----------------- */
const root = {
  users: async () => await User.find(),
  user: async ({ id }) => await User.findById(id),
  addUser: async ({ name, email }) => {
    const user = new User({ name, email });
    return await user.save();
  }
};

/* ----------------- GRAPHQL ENDPOINT ----------------- */
app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true
  })
);

/* ----------------- SERVER ----------------- */
app.listen(4000, () => {
  console.log("🚀 Server running at http://localhost:4000/graphql");
});
