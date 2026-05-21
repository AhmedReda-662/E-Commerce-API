const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const ApiError = require("../utils/apiError");
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const {
  genHashResetCode,
  hashResetCode,
} = require("../utils/generateRandomNumber");
const sendEmail = require("../utils/sendEmail");
// @desc    Signup
// @route   POST /api/v1/auth/signup
// @access  Public
exports.signup = asyncHandler(async (req, res, next) => {
  // 1- create user
  const user = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });

  // 2- generate token
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  res.status(201).json({ data: user, token });
});

// @desc    Login
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  // 1- check if email and password exist ( validation )
  // 2- check if user exist && password is correct
  const user = await User.findOne({ email: req.body.email });
  const correct = await bcrypt.compare(req.body.password, user.password);
  if (!user || !correct) {
    return next(new ApiError("Incorrect email or password", 401));
  }
  // 3- generate token
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  user.active = true;
  await user.save();
  res.status(200).json({ data: user, token });
});

// @desc   Protect routes "make sure the user is logged in"

exports.protect = asyncHandler(async (req, res, next) => {
  // 1- check if token exist
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) {
    return next(
      new ApiError("You are not logged in, please login to get access", 401),
    );
  }
  // 2- verify token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // 3- check if user exist && active
  const currentUser = await User.findById(decoded.userId);
  if (!currentUser || !currentUser.active) {
    return next(
      new ApiError(
        "The user that belong to this token does not exist or is inactive",
        401,
      ),
    );
  }
  // 4 - check if user changed password after token was issued
  if (currentUser.passwordChangedAt) {
    const passChnageTimeStamp = parseInt(
      currentUser.passwordChangedAt.getTime() / 1000,
      10,
    );
    if (passChnageTimeStamp > decoded.iat) {
      return next(
        new ApiError("User changed password, please login again", 401),
      );
    }
  }
  req.user = currentUser;
  next();
});

// @desc Authorization (User Permissions)
exports.allowedTo = (...roles) =>
  asyncHandler(async (req, res, next) => {
    // 1) access roles
    // 2) access registerd user
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError("You are not allowed to access this route", 403),
      );
    }
    next();
  });

// @dsec Forget password
// @route POST /api/v1/auth/forgetpassword
// @access Public
exports.forgetPassword = asyncHandler(async (req, res, next) => {
  // 1- get user based on email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(
      new ApiError(`There is no user with this email ${req.body.email}`, 404),
    );
  }
  // 2- If user exist, generate random 6 digit number as a reset code and save it to db after encrypting it

  const { resetCode, hashedResetCode } = genHashResetCode();
  user.passwordResetCode = hashedResetCode;
  user.passwordResetExpires = Date.now() + 3 * 60 * 1000;
  user.passwordResetVerified = false;

  await user.save();
  // 3- send email to user with the reset code
  await sendEmail({
    email: user.email,
    subject: "Your Password Reset Code (valid for 3 minutes)",
    message: `Hi ${user.name},\n\nYour password reset code is: ${resetCode}\n\nIf you did not request a password reset, please ignore this email.\n\nBest regards,\nYour Company Name`,
  });

  res.status(200).json({
    status: "success",
    message: "Reset code sent to email",
  });
});

// @desc Verify reset code
// @route POST /api/v1/auth/verifyresetcode
// @access Public
exports.verifyPasswordResetCode = asyncHandler(async (req, res, next) => {
  const hashedResetCode = hashResetCode(req.body.resetCode);
  const user = await User.findOne({
    passwordResetCode: hashedResetCode,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) {
    return next(new ApiError("Invalid or expired reset code", 400));
  }
  user.passwordResetVerified = true;
  await user.save();
  res.status(200).json({
    status: "success",
    message: "Reset code verified, you can now reset your password",
  });
});

// @desc Reset password
// @route POST /api/v1/auth/resetpassword
// @access Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({
    email: req.body.email,
    passwordResetVerified: true,
  });

  if (!user) {
    return next(new ApiError("Invalid email or reset code not verified", 400));
  }

  user.password = req.body.newPassword;
  user.passwordResetCode = undefined;
  user.passwordResetExpires = undefined;
  user.passwordResetVerified = undefined;

  await user.save();

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  res.status(200).json({ token });
});
