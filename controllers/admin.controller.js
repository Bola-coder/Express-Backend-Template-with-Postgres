const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const User = require("../models/user.model");
const { signJWTToken } = require("../utils/jwt");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/email");
const createVerificationTokenAndSendToEmail = require("../utils/createVerificationToken");
const {
  getUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
  getAdminsService,
  getAdminByIdService,
  inviteAdminService,
  updateAdminService,
  deleteAdminService,
  adminLoginService,
} = require("./../services/admin.service");

// User Management Controller
const getUsers = catchAsync(async (req, res, next) => {
  const users = await getUsersService();

  res.status(200).json({
    status: "success",
    message: "Users retrieved successfully",
    result: users.length,
    data: {
      users,
    },
  });
});

const getUserById = catchAsync(async (req, res, next) => {
  const userId = req.params.userID;
  const user = await getUserByIdService(userId);

  res.status(200).json({
    status: "success",
    message: "User retrieved successfully",
    data: {
      user,
    },
  });
});

const updateUser = catchAsync(async (req, res, next) => {
  const userId = req.params.userID;
  const user = await updateUserService(userId);

  res.status(200).json({
    status: "success",
    message: "User updated successfully",
    data: {
      user,
    },
  });
});

const deleteUser = catchAsync(async (req, res, next) => {
  const userId = req.params.userID;
  await deleteUserService(userId);
  res.status(200).json({
    status: "success",
    message: "User deleted successfully",
    data: null,
  });
});

const getAdmins = catchAsync(async (req, res, next) => {
  const admins = await getAdminsService();

  res.status(200).json({
    status: "success",
    message: "Admins retrieved successfully",
    data: {
      admins,
    },
  });
});

const getAdminById = catchAsync(async (req, res, next) => {
  const adminId = req.params.adminID;
  const admin = await getAdminByIdService(adminId);

  res.status(200).json({
    status: "success",
    message: "Admin retrieved successfully",
    data: {
      admin,
    },
  });
});

const inviteAdmin = catchAsync(async (req, res, next) => {
  const data = req.body;
  const admin = await inviteAdminService(req, data);

  res.status(201).json({
    status: "success",
    message: "Admin created successfully",
    data: {
      admin,
    },
  });
});

const updateAdmin = catchAsync(async (req, res, next) => {
  const adminId = req.params.adminID;
  const data = req.body;
  const admin = await updateAdminService(adminId, data);

  res.status(200).json({
    status: "success",
    message: "Admin updated successfully",
    data: {
      admin,
    },
  });
});

const deleteAdmin = catchAsync(async (req, res, next) => {
  const adminId = req.params.adminID;
  await deleteAdminService(adminId);

  res.status(204).json({
    status: "success",
    message: "Admin deleted successfully",
    data: null,
  });
});

// Login Endpoint for adnin
const login = catchAsync(async (req, res, next) => {
  const data = req.body;
  const { token, admin } = await adminLoginService(data);
  res.status(200).json({
    status: "success",
    mesage: "Admin logged in successfully",
    data: {
      token,
      admin,
    },
  });
});

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAdmins,
  getAdminById,
  inviteAdmin,
  updateAdmin,
  deleteAdmin,
  login,
};
