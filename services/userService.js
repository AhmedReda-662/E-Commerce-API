const UserModel = require("../models/userModel");
const factory = require("./handlersFactory");
const asyncHandler = require("express-async-handler");
const { v4: uuidv4 } = require("uuid");
const sharp = require("sharp");
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware");
const ApiError = require("../utils/apiError");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Image processing
exports.resizeImage = asyncHandler(async (req, res, next) => {
  if (req.file) {
    const filename = `user-${uuidv4()}-${Date.now()}.jpeg`;
    sharp(req.file.buffer)
      .resize(600, 600)
      .toFormat("jpeg")
      .jpeg({ quality: 95 })
      .toFile(`uploads/users/${filename}`);
    req.body.profileImage = filename;
  }
  next();
});

// @desc upload single image
// @route POST/api/v1/users
// @access private
exports.uploadUserImage = uploadSingleImage("profileImage");

// @desc  Get list of users
// @route GET/api/v1/users
// @access public
exports.getUsers = factory.getAll(UserModel);

// @desc   Get specific user by id
// @route  Get /api/v1/users/:id
// @access Public
exports.getUser = factory.getOne(UserModel, "user");

// @desc   Create user
// @route  POST /api/v1/users
// @access Private
exports.createUser = factory.createOne(UserModel);

// @desc   Update specific user by id
// @route  PUT /api/v1/users/:id
// @access Private
exports.updateUser = asyncHandler(async (req, res, next) => {
  const document = await UserModel.findByIdAndUpdate(
    req.params.id,
    {
      name: req.body.name,
      slug: req.body.slug,
      email: req.body.email,
      profileImage: req.body.profileImage,
    },
    {
      new: true,
    },
  );
  if (!document) {
    return next(
      new ApiError(`No user found for this id ${req.params.id}`, 404),
    );
  }
  res.status(200).json({ data: document });
});

// @desc  Update specific user password by id
// @route PUT /api/v1/users/:id/password
// @access Private
exports.changeUserPassword = asyncHandler(async (req, res, next) => {
  const document = await UserModel.findByIdAndUpdate(
    req.params.id,
    {
      password: await bcrypt.hash(req.body.password, 10),
      passwordChangedAt: Date.now(),
    },
    {
      new: true,
    },
  );
  if (!document) {
    return next(
      new ApiError(`No user found for this id ${req.params.id}`, 404),
    );
  }
  res.status(200).json({ data: document });
});

// @desc   Delete specific user by id
// @route  DELETE /api/v1/users/:id
// @access Private
exports.deleteUser = factory.deleteOne(UserModel, "user");

// @desc Get  Logged user data
// @route GET /api/v1/users/getMe
// @access Private
exports.getLoggedUserData = asyncHandler(async (req, res, next) => {
  req.params.id = req.user._id;
  next();
});

// @desc   update logged user password
// @route  PUT /api/v1/users/changepassword/
// @access Private
exports.updateLoggedUserPassword = asyncHandler(async (req, res, next) => {
  const user = await UserModel.findByIdAndUpdate(
    req.user._id,
    {
      password: await bcrypt.hash(req.body.password, 10),
      passwordChangedAt: Date.now(),
    },
    {
      new: true,
    },
  );
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  res.status(200).json({ data: user, token });
  next();
});

// @desc update logged user data
// @route PUT /api/v1/users/updateMe
// @access Private
exports.updateLoggedUserData = asyncHandler(async (req, res, next) => {
  const updatedUser = await UserModel.findByIdAndUpdate(
    req.user._id,
    {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      profileImage: req.body.profileImage,
    },
    {
      new: true,
    },
  );
  res.status(200).json({ data: updatedUser });
});

// @desc deactive logged user account
// @route DELETE /api/v1/users/deactiveMe
// @access Private
exports.deactiveLoggedUser = asyncHandler(async (req, res, next) => {
  await UserModel.findByIdAndUpdate(req.user._id, { active: false });
  res.status(204).json({ message: "User account deactivated successfully" });
});
