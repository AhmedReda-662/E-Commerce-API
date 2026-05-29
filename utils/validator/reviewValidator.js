const { check, body } = require("express-validator");
const { default: slugify } = require("slugify");
const validatorMiddleware = require("../../middlewares/validatorMiddleware");
const ReviewModel = require("../../models/reviewModel");

exports.getReviewValidator = [
  check("id").isMongoId().withMessage("Invalid Review id format"),
  validatorMiddleware,
];

exports.createReviewValidator = [
  check("title").optional(),
  check("rating")
    .notEmpty()
    .withMessage("Review rating is required")
    .isFloat({ min: 1, max: 5 })
    .withMessage("Review rating must be between 1 and 5"),
  check("user").isMongoId().withMessage("Invalid user id format"),
  check("product")
    .isMongoId()
    .withMessage("Invalid product id format")
    .custom(async (val, { req }) => {
      // check if user already review this product
      const review = await ReviewModel.findOne({
        user: req.user._id,
        product: val,
      });
      if (review) {
        return Promise.reject("You already review this product");
      }
      return true;
    }),
  validatorMiddleware,
];

exports.updateReviewValidator = [
  check("id")
    .isMongoId()
    .withMessage("Invalid Review id format")
    .custom(async (val, { req }) => {
      // check if review ownership before update
      const review = await ReviewModel.findById(val);
      if (!review) {
        return Promise.reject(new Error("There is no review for this id"));
      }
      if (review.user._id.toString() !== req.user._id.toString()) {
        return Promise.reject(
          new Error("You are not allowed to update this review"),
        );
      }
      return true;
    }),
  validatorMiddleware,
];

exports.deleteReviewValidator = [
  check("id")
    .isMongoId()
    .withMessage("Invalid Review id format")
    .custom(async (val, { req }) => {
      // check if review ownership before delete
      if (req.user.role === "user") {
        const review = await ReviewModel.findById(val);
        if (!review) {
          return Promise.reject(new Error("There is no review for this id"));
        }
        if (review.user._id.toString() !== req.user._id.toString()) {
          return Promise.reject(
            new Error("You are not allowed to delete this review"),
          );
        }
      }
      return true;
    }),
  validatorMiddleware,
];
