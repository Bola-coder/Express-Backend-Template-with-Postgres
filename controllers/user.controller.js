const User = require("./../models/user.model");
const AppError = require("./../utils/AppError");
const catchAsync = require("./../utils/catchAsync");
const filterObj = require("./../utils/filterObj");
const bcrypt = require("bcryptjs");
const {
  getUserProfileService,
  updateUserProfileService,
  deleteUserProfileService,
  updatePasswordService,
} = require("../services/user.service");

// Get user profile
const getUserProfile = catchAsync(async (req, res, next) => {
  const userID = req.user.id;
  const user = await getUserProfileService(userID);
  res.status(200).json({
    status: "success",
    message: "Profile retrived successfully",
    data: {
      user,
    },
  });
});

// Update a user by ID
const updateUserProfile = catchAsync(async (req, res, next) => {
  const userID = req.user.id;
  const data = req.body;
  const updatedUser = await updateUserProfileService(userID, data);

  res.status(200).json({
    status: "success",
    message: "User profile updated successfully",
    data: {
      user: updatedUser,
    },
  });
});

// Delete a user by ID
const deleteUserProfile = catchAsync(async (req, res, next) => {
  const userID = req.user.id;
  await deleteUserProfileService(userID);
  res.status(200).json({
    status: "success",
    message: "User deleted successfully",
    data: null,
  });
});

const updatePassword = catchAsync(async (req, res, next) => {
  const userID = req.user.id;
  const data = req.body;
  const userResponse = await updatePasswordService(userID, data);

  res.status(200).json({
    status: "success",
    message: "Password updated successfully",
    data: { user: userResponse },
  });
});

module.exports = {
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  updatePassword,
};
