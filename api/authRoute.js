const express = require("express");
const {
  signup,
  login,
  forgetPassword,
  verifyPasswordResetCode,
  resetPassword,
} = require("../services/authService");
const {
  signupValidator,
  loginValidator,
  forgetPasswordValidator,
} = require("../utils/validator/authValidator");

const router = express.Router();

router.route("/signup").post(signupValidator, signup);
router.route("/login").post(loginValidator, login);
router.route("/forgetpassword").post(forgetPasswordValidator, forgetPassword);
router.route("/verifyresetcode").post(verifyPasswordResetCode);
router.route("/resetpassword").post(resetPassword);
module.exports = router;
