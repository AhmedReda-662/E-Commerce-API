const express = require("express");
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  uploadUserImage,
  changeUserPassword,
  getLoggedUserData,
  updateLoggedUserData,
  deactiveLoggedUser,
  updateLoggedUserPassword,
  resizeImage,
} = require("../services/userService");
const {
  createUserValidator,
  getUserValidator,
  updateUserValidator,
  deleteUserValidator,
  updateLoggedUserValidator,
  changeUserPasswordValidator,
} = require("../utils/validator/userValidator");

const authService = require("../services/authService");

const router = express.Router();

router.get("/getMe", authService.protect, getLoggedUserData, getUser);
router.put("/changeMyPassword", authService.protect, updateLoggedUserPassword);
router.put(
  "/updateMe",
  authService.protect,
  uploadUserImage,
  resizeImage,
  updateLoggedUserValidator,
  updateLoggedUserData,
);
router.delete("/deactiveMe", authService.protect, deactiveLoggedUser);

router.use(authService.protect, authService.allowedTo("admin"));

router
  .route("/")
  .get(getUsers)
  .post(uploadUserImage, resizeImage, createUserValidator, createUser);

router
  .route("/:id")
  .get(getUserValidator, getUser)
  .put(uploadUserImage, resizeImage, updateUserValidator, updateUser)
  .delete(deleteUserValidator, deleteUser);

router.put(
  "/changepassword/:id",
  changeUserPasswordValidator,
  changeUserPassword,
);

module.exports = router;
