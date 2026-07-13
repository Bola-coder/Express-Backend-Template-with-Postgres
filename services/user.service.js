const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const filterObj = require("../utils/filterObj");
const bcrypt = require("bcryptjs");
const {
  validateUpdateUserProfile,
  validateUserUpdatePassword,
} = require("../validations/user.validation");

const getUserProfile = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return user;
  } catch (error) {
    throw error;
  }
};

const updateUserProfile = async (userId, data) => {
  try {
    const user = await User.findByPk(userId);

    if (Object.keys(data).length === 0) {
      throw new AppError("Please enter fields to update", 400);
    }

    const { error } = validateUpdateUserProfile(data);

    if (error) {
      throw new AppError(error.message, 400);
    }

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (data.password || data.passwordConfirm) {
      throw new AppError(
        "This route is not for password updates. Please use /updatePassword route instead.",
        400
      );
    }

    const allowedFields = ["firstname", "lastname", "bio"];
    filterObj(data, allowedFields);

    const updatedUser = await user.update(data);
    if (!updatedUser) {
      throw new AppError("Failed to update user", 404);
    }

    return updatedUser;
  } catch (error) {
    throw error;
  }
};

const deleteUserProfile = async (userId) => {
  try {
    const userID = req.user.id;
    const user = await User.findByPk(userID);

    if (!user) {
      throw new AppError("User not found", 404);
    }
    const deletedUser = await user.destroy();

    if (!deletedUser) {
      throw new AppError("User not deleted", 404);
    }
    return;
  } catch (error) {
    throw error;
  }
};

const updatePassword = async (userId, data) => {
  try {
    const user = await User.findByPk(userId, {
      attributes: { include: ["password"] },
    });
    if (!user) {
      throw new AppError("User not found", 404);
    }

    const { error } = validateUserUpdatePassword(data);

    if (error) {
      throw new AppError(error.message, 400);
    }
    const { currentPassword, newPassword, confirmPassword } = data;

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isPasswordCorrect) {
      throw new AppError("Wrong current password supplied!", 404);
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    const userResponse = {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
    };
    return userResponse;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getUserProfileService: getUserProfile,
  updateUserProfileService: updateUserProfile,
  deleteUserProfileService: deleteUserProfile,
  updatePasswordService: updatePassword,
};
