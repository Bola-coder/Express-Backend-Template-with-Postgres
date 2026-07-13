const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const User = require("../models/user.model");
const { signJWTToken } = require("../utils/jwt");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/email");
const createVerificationTokenAndSendToEmail = require("../utils/createVerificationToken");
const {
  validateUserSignup,
  validateUserLogin,
} = require("./../validations/auth.validation");
const { Op } = require("sequelize");

const getUsers = async () => {
  try {
    const users = await User.findAll({ where: { role: "user" } });

    if (!users) {
      throw new AppError("No users found", 404);
    }
    return users;
  } catch (error) {
    throw error;
  }
};

const getUserById = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new AppError("User with the specified ID not found", 404);
    }

    return user;
  } catch (error) {
    throw error;
  }
};

const updateUser = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new AppError("User with the specified ID not found", 404);
    }

    const updatedUser = await user.update(req.body);
    if (!updatedUser) {
      throw new AppError("Failed to update user", 404);
    }
    return updatedUser;
  } catch (error) {
    throw error;
  }
};

const deleteUser = async (userId) => {
  try {
    const user = await User.findByPk(userId);

    if (!user) {
      throw new AppError("User with the specified ID not found", 404);
    }

    await user.destroy();
    return;
  } catch (error) {
    throw error;
  }
};

const getAdmins = async () => {
  try {
    const admins = await User.findAll({ where: { role: "admin" } });

    if (!admins) {
      throw new AppError("No admin found", 404);
    }
    return admins;
  } catch (error) {
    throw error;
  }
};

const getAdminById = async (adminId) => {
  const admin = await User.findOne({
    where: { id: adminId, role: "admin" },
  });

  if (!admin) {
    throw new AppError("Admin with the specified ID not found", 404);
  }

  res.status(200).json({
    status: "success",
    message: "Admin retrieved successfully",
    data: {
      admin,
    },
  });
};

const inviteAdmin = async (req, data) => {
  try {
    const { email, password, firstname, lastname } = data;
    const { error } = validateUserSignup({
      email,
      password,
      firstname,
      lastname,
    });

    if (error) {
      throw new AppError(error.message, 400);
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    const admin = await User.create({
      email,
      password: hashedPassword,
      firstname,
      lastname,
      role: "admin",
    });

    if (!admin) {
      throw new AppError("Failed to create new admin", 404);
    }

    const hashedVerificationToken = await createVerificationTokenAndSendToEmail(
      req,
      admin
    );

    await admin.update({
      verificationToken: hashedVerificationToken,
      verificationTokenExpiresIn: Date.now() + 10 * 60 * 1000,
    });

    sendEmail({
      email: admin.email,
      subject: `Admin Account Created for ${process.env.APP_NAME}`,
      message: `An admin account has been created for you. Please check your inbox to verify your email address to activate your account . Your password is ${password}`,
    });
    return admin;
  } catch (error) {
    throw error;
  }
};

const updateAdmin = async (adminId, data) => {
  try {
    const admin = await User.findOne({
      where: { id: adminId, role: "admin" },
    });

    if (!admin) {
      throw new AppError("Admin with the specified ID not found", 404);
    }

    const updatedAdmin = await admin.update(data);
    if (!updatedAdmin) {
      throw new AppError("Failed to update admin", 404);
    }
    return updatedAdmin;
  } catch (error) {
    throw error;
  }
};

const deleteAdmin = async (adminId) => {
  try {
    const admin = await User.findOne({
      where: { id: adminId, role: "admin" },
    });

    if (!admin) {
      throw new AppError("Admin with the specified ID not found", 404);
    }
    await admin.destroy();

    return;
  } catch (error) {
    throw error;
  }
};

const adminLogin = async (data) => {
  try {
    const { email, password } = data;

    const { error } = validateUserLogin({
      email,
      password,
    });

    if (error) {
      throw new AppError(error.message, 400);
    }

    const admin = await User.findOne({
      where: { email, role: { [Op.or]: ["admin", "superadmin"] } },
      attributes: { include: ["password"] },
    });

    if (!admin) {
      throw new AppError(
        "Admin with the specified email address not found",
        404
      );
    }

    if (!admin.emailVerified) {
      throw new AppError("Please verify your email address", 404);
    }

    const isPasswordCorrect = await bcrypt.compare(password, admin.password);
    if (!admin || !isPasswordCorrect) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = signJWTToken(admin.id);
    return { token, admin };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getUsersService: getUsers,
  getUserByIdService: getUserById,
  updateUserService: updateUser,
  deleteUserService: deleteUser,
  getAdminsService: getAdmins,
  getAdminByIdService: getAdminById,
  inviteAdminService: inviteAdmin,
  updateAdminService: updateAdmin,
  deleteAdminService: deleteAdmin,
  adminLoginService: adminLogin,
};
