const mongoose = require("mongoose");

const dbConnectiong = async () => {
  const conn = await mongoose.connect(process.env.DB_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

module.exports = dbConnectiong;
