const factory = require("./handlersFactory");
const ReviewModel = require("../models/reviewModel");

exports.createFilterObject = (req, res, next) => {
  let filterObject = {};
  if (req.params.productId) filterObject = { product: req.params.productId };
  req.filterObject = filterObject;
  next();
};

// @desc  Get list of reviews
// @route GET/api/v1/reviews
// @access public
exports.getReviews = factory.getAll(ReviewModel);

// @desc   Get specific review by id
// @route  Get /api/v1/reviews/:id
// @access Public
exports.getReview = factory.getOne(ReviewModel, "review");

exports.setProductIdAndUserIdToBody = (req, res, next) => {
  if (!req.body.product) req.body.product = req.params.productId;
  if (!req.body.user) req.body.user = req.user._id;
  next();
};

// @desc   Create review
// @route  POST /api/v1/reviews
// @access Private/Protected/User
exports.createReview = factory.createOne(ReviewModel);

// @desc   Update specific review by id
// @route  PUT /api/v1/reviews/:id
// @access Private/Protected/User
exports.updateReview = factory.updateOne(ReviewModel, "review");

// @desc   Delete specific review by id
// @route  DELETE /api/v1/reviews/:id
// @access Private/Protected/User-Admin-Manager
exports.deleteReview = factory.deleteOne(ReviewModel, "review");
