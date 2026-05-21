const fs = require("fs");
const path = require("path");
require("colors");
const dotenv = require("dotenv");
const Product = require("../../models/productModel");
const dbConnection = require("../../config/database");

// load env (path relative to this file)
dotenv.config({ path: path.join(__dirname, "../../config.env") });

// connect to DB
dbConnection();

// Read data (resolve relative to this file so script can be run from anywhere)
const productsPath = path.join(__dirname, "products.json");
let products;
try {
  products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
} catch (err) {
  console.error(`Failed to read products.json at ${productsPath}`.red);
  console.error(err);
  process.exit(1);
}

// Insert data into DB
const insertData = async () => {
  try {
    await Product.create(products);
    console.log("Data Inserted".green.inverse);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

// Delete data from DB
const destroyData = async () => {
  try {
    await Product.deleteMany();
    console.log("Data Destroyed".red.inverse);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

// node seeder.js -d
if (process.argv[2] === "-i") {
  insertData();
} else if (process.argv[2] === "-d") {
  destroyData();
}
