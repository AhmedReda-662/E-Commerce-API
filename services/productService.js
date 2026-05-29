const ProductModel = require("../models/productModel");
const factory = require("./handlersFactory");

const {
  uploadMultipleImages,
} = require("../middlewares/uploadImageMiddleware");
const asyncHandler = require("express-async-handler");
const sharp = require("sharp");
const { v4: uuidv4 } = require("uuid");

// @desc   Upload Image Product
// @route  POST /api/product
// @access private
exports.uploadProductImages = uploadMultipleImages([
  { name: "imageCover", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

exports.resizeProductImages = asyncHandler(async (req, res, next) => {
  if (req.files.imageCover) {
    const imageCoverFileName = `product-${uuidv4()}-${Date.now()}-cover.jpeg`;
    sharp(req.files.imageCover[0].buffer)
      .resize(2000, 1333)
      .toFormat("jpeg")
      .jpeg({ quality: 95 })
      .toFile(`uploads/products/${imageCoverFileName}`);
    req.body.imageCover = imageCoverFileName;
  }
  if (req.files.images) {
    req.body.images = [];
    req.files.images.map((img, idx) => {
      const imageFileName = `product-${uuidv4()}-${Date.now()}-${idx + 1}.jpeg`;
      sharp(img.buffer)
        .resize(2000, 1333)
        .toFormat("jpeg")
        .jpeg({ quality: 95 })
        .toFile(`uploads/products/${imageFileName}`);
      req.body.images.push(imageFileName);
    });
  }
  next();
});
// @desc  Get list of products
// @route GET/api/v1/products
// @access public
exports.getProducts = factory.getAll(ProductModel);

// @desc   Get specific product by id
// @route  Get /api/v1/product/:id
// @access Public
exports.getProduct = factory.getOne(
  ProductModel,
  "product",
  (populateOptions = { path: "reviews" }),
);

// @desc   Create product
// @route  POST /api/product
// @access private
exports.createProduct = factory.createOne(ProductModel);

// @desc   Update specific product
// @route  PUT /api/v1/product/:id
// @access Private
exports.updatedProduct = factory.updateOne(ProductModel, "product");

// @desc Delete specific category
// @route DELETE /api/v1/categories/:id
// @access Private
exports.deleteProduct = factory.deleteOne(ProductModel, "product");
