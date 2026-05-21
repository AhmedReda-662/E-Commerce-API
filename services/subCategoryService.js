const SubCategory = require("../models/subCategoryModel");
const factory = require("./handlersFactory");

// @desc set id from body
// @route POST/api/vi/categories/:categoryId/subcategories
// @access private
exports.setCategoryIdToBody = (req, res, next) => {
  if (!req.body.category) {
    req.body.category = req.params.categoryId;
  }
  next();
};

// GET /api/v1/categories/:categoryId/subcategories
exports.createFilterObject = (req, res, next) => {
  let filterObject = {};
  if (req.params.categoryId) filterObject = { category: req.params.categoryId };
  req.filterObject = filterObject;
  next();
};

// @desc  get subcategories
// @route GET/api/v1/subcategories
// @access public
exports.getSubCategories = factory.getAll(SubCategory);

// @desc  get subcategory
// @route GET/api/v1/subcategories/:id
// @access public
exports.getSubCategory = factory.getOne(SubCategory, "subcategory");

// @desc  create subcategory
// @route POST/api/v1/subcategories
// @access private
exports.createSubCategory = factory.createOne(SubCategory);

// @desc update subcategory
// @route PUT/api/v1/subcategories/:id
// @access private
exports.updateSubCategory = factory.updateOne(SubCategory, "subcategory");

// @desc delete subcategory
// @route DELETE/api/v1/subcategories/:id
// @access private
exports.deleteSubCategory = factory.deleteOne(SubCategory, "subcategory");
