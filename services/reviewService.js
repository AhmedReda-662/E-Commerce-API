const factory = require("./handlersFactory");
const ReviewModel = require("../models/reviewModel");

// @desc  Get list of reviews
// @route GET/api/v1/reviews
// @access public
exports.getReviews = factory.getAll(ReviewModel);

// @desc   Get specific review by id
// @route  Get /api/v1/reviews/:id
// @access Public
exports.getReview = factory.getOne(ReviewModel, "review");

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
