const { check, body } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validatorMiddleware");
const CategoryModel = require("../../models/categoryModel");
const SubCategoryModel = require("../../models/subCategoryModel");
const { default: slugify } = require("slugify");
exports.createProductValidator = [
  check("title")
    .isLength({ min: 3 })
    .withMessage("Too short product title")
    .notEmpty()
    .withMessage("Product title is required")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true;
    }),
  check("description")
    .notEmpty()
    .withMessage("Product description is required")
    .isLength({ min: 100 })
    .withMessage("Too short product description"),
  check("quantity")
    .notEmpty()
    .withMessage("Product quantity is required")
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("sold")
    .optional()
    .isNumeric()
    .withMessage("Product sold must be a number"),
  check("price")
    .notEmpty()
    .withMessage("Product price is required")
    .isNumeric()
    .withMessage("Product price must be a number")
    .isLength({ max: 32 })
    .withMessage("Too long product price"),
  check("priceAfterDiscount")
    .optional()
    .toFloat()
    .isNumeric()
    .withMessage("Product priceAfterDiscount must be a number")
    .custom((value, { req }) => {
      if (req.body.price <= value) {
        throw new Error("priceAfterDiscount must be lower than price");
      }
      return true;
    }),
  check("availableColors")
    .optional()
    .isArray()
    .withMessage("availableColors must be an array"),
  check("imageCover").notEmpty().withMessage("Product imageCover is required"),
  check("images").optional().isArray().withMessage("images must be an array"),
  check("category")
    .notEmpty()
    .withMessage("Product must be belong to category")
    .isMongoId()
    .withMessage("Invalid category id format")
    .custom((categoryId) =>
      CategoryModel.findById(categoryId).then((category) => {
        if (!category) {
          return Promise.reject(
            new Error(`No category found with id ${categoryId}`)
          );
        }
      })
    ),
  check("subCategories")
    .optional()
    .isMongoId()
    .withMessage("Invalid subcategory id format")
    .custom((value) =>
      SubCategoryModel.find({ _id: { $exists: true, $in: value } }).then(
        (res) => {
          if (res.length < 1 || res.length !== value.length) {
            return Promise.reject(new Error(`Invalid subcategories ids`));
          }
        }
      )
    )
    .custom((value, { req }) =>
      SubCategoryModel.find({ category: req.body.category }).then((res) => {
        const subCategoriesInDB = [];
        res.forEach((subCategory) => {
          subCategoriesInDB.push(subCategory._id.toString());
        });
        const checker = (target, val) => target.every((v) => val.includes(v));
        if (!checker(value, subCategoriesInDB)) {
          return Promise.reject(
            new Error(`subCategories not belong to category`)
          );
        }
      })
    ),
  check("brand").optional().isMongoId().withMessage("Invalid brand id format"),
  check("ratingsAverage")
    .optional()
    .isNumeric()
    .withMessage("ratingsAverage must be a number"),
  validatorMiddleware,
];

exports.getProductValidator = [
  check("id").isMongoId().withMessage("Invalid product id format"),
  validatorMiddleware,
];

exports.updateProductValidator = [
  check("id").isMongoId().withMessage("Invalid product id format"),
  body("title")
    .optional()
    .custom((value, { req }) => {
      req.body.slug = slugify(value);
      return true;
    }),
  validatorMiddleware,
];

exports.deleteProductValidator = [
  check("id").isMongoId().withMessage("Invalid product id format"),
  validatorMiddleware,
];
