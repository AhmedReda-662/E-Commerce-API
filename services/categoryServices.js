const sharp = require("sharp");
const { v4: uuidv4 } = require("uuid");
const asyncHandler = require("express-async-handler");
const CategoryModal = require("../models/categoryModel");
const factory = require("./handlersFactory");
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware");

//  -- Diskstorage configuration --
// const multerStorage = multer.diskStorage({
//   destination: function (req, res, cb) {
//     cb(null, "uploads/categories");
//   },
//   filename: function (req, file, cb) {
//     const ext = file.mimetype.split("/")[1];
//     const filename = `category-${uuidv4()}-${Date.now()}.${ext}`;
//     cb(null, filename);
//   },
// });

// Image processing
exports.resizeImage = asyncHandler(async (req, res, next) => {
  if (req.file) {
    const filename = `category-${uuidv4()}-${Date.now()}.jpeg`;

    sharp(req.file.buffer)
      .resize(600, 600)
      .toFormat("jpeg")
      .jpeg({ quality: 95 })
      .toFile(`uploads/categories/${filename}`);
    req.body.image = filename;
  }
  next();
});

// @desc upload single image
// @route POST/api/v1/categories
// @access private
exports.uploadCategoryImage = uploadSingleImage("image");

// @desc  Get list of categories
// @route GET/api/v1/categories
// @access public
exports.getCategories = factory.getAll(CategoryModal);

// @desc   Get specific category by id
// @route  Get /api/v1/categories/:id
// @access Public
exports.getCategory = factory.getOne(CategoryModal, "category");

// @desc   Create category
// @route  POST /api/categories
// @access private
exports.createCategory = factory.createOne(CategoryModal);

// @desc   Update specific category
// @route  PUT /api/v1/categories/:id
// @access Private
exports.updateCategory = factory.updateOne(CategoryModal, "category");

// @desc Delete specific category
// @route DELETE /api/v1/categories/:id
// @access Private
exports.deleteCategory = factory.deleteOne(CategoryModal, "category");
