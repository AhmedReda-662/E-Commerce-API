const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const morgan = require("morgan");
const dbConnection = require("./config/database");
// Routes
const categoryRoute = require("./api/categoryRoute");
const subcategoryRoute = require("./api/subCategoryRoute");
const brandRoute = require("./api/brandRoute");
const productRoute = require("./api/productRoute");
const userRoute = require("./api/userRoute");
const authRoute = require("./api/authRoute");
const reviewRoute = require("./api/reviewRoute");

// Error Handling
const ApiError = require("./utils/apiError");
const globalError = require("./middlewares/erroMiddleware");

// register config env
dotenv.config({ path: "config.env" });

// Connect with db
dbConnection();

const app = express();

// Middlewares
app.set("query parser", "extended");
app.use(express.json());
app.use(express.static(path.join(__dirname, "uploads")));
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`Mode: ${process.env.NODE_ENV}`);
}

// Mount Routes
app.use("/api/v1/categories", categoryRoute);
app.use("/api/v1/subcategories", subcategoryRoute);
app.use("/api/v1/brands", brandRoute);
app.use("/api/v1/products", productRoute);
app.use("/api/v1/users", userRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/reviews", reviewRoute);

app.use((req, res, next) => {
  next(new ApiError(`Can't find this route: ${req.originalUrl}`, 400));
});

// Global error handling middleware
app.use(globalError);

// Run server
const PORT = process.env.PORT || 8000;
const server = app.listen(PORT, (req, res) => {
  console.log(`App running on port ${PORT}`);
});

// Handle error outside the reigon of express
process.on("unhandledRejection", (err) => {
  console.log(`UnhandledRejection Erros: ${err.name} | ${err.message}`);
  server.close(() => {
    console.log("Shutting down...");
    process.exit(1);
  });
});
