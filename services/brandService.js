const BrandModel = require("../models/brandModel");
const factory = require("./handlersFactory");
const asyncHandler = require("express-async-handler");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware");

// Image processing
exports.resizeImage = asyncHandler(async (req, res, next) => {
  if (req.file) {
    const filename = `brand-${uuidv4()}-${Date.now()}.jpeg`;
    sharp(req.file.buffer)
      .resize(600, 600)
      .toFormat("jpeg")
      .jpeg({ quality: 95 })
      .toFile(`uploads/brands/${filename}`);
    req.body.image = filename;
  }
  next();
});

// @desc upload single image
// @route POST/api/v1/brands
// @access private
exports.uploadBrandImage = uploadSingleImage("image");
// @desc  Get list of brands
// @route GET/api/v1/brands
// @access public
exports.getBrands = factory.getAll(BrandModel);

// @desc   Get specific brand by id
// @route  Get /api/v1/brands/:id
// @access Public
exports.getBrand = factory.getOne(BrandModel, "brand");

// @desc   Create brand
// @route  POST /api/v1/brands
// @access Private
exports.createBrand = factory.createOne(BrandModel);
// @desc   Update specific brand by id
// @route  PUT /api/v1/brands/:id
// @access Privaten
exports.updateBrand = factory.updateOne(BrandModel, "brand");

// @desc   Delete specific brand by id
// @route  DELETE /api/v1/brands/:id
// @access Private
exports.deleteBrand = factory.deleteOne(BrandModel, "brand");
