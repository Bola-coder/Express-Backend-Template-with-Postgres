const sendEmail = require("../utils/email");
const User = require("./../models/user.model");
const AppError = require("./../utils/AppError");
const catchAsync = require("./../utils/catchAsync");
const { signJWTToken } = require("./../utils/jwt");
const bcrypt = require("bcryptjs");
const { compareEncryptedString } = require("../utils/encryption");
const createVerificationTokenAndSendToEmail = require("./../utils/createVerificationToken");
const {
  signupService,
  loginService,
  resendEmailVerificationTokenService,
  verifyUserEmailService,
  forgotPasswordService,
  resetPasswordService,
  veriFyGoogleLoginService,
} = require("./../services/auth.service");

const signup = catchAsync(async (req, res, next) => {
  const response = await signupService(req, req.body);

  const { token, user } = response;
  res.status(201).json({
    status: "success",
    message: "Signup successful",
    data: {
      token,
      user,
    },
  });
});

const login = catchAsync(async (req, res, next) => {
  const { token, user } = await loginService(req.body);

  res.status(200).json({
    status: "success",
    data: {
      token,
      user,
    },
  });
});

// Verify Google auth
const verifyGoogleLogin = catchAsync(async (req, res, next) => {
  const token = req.user.accessToken;
  const { jwtToken, user } = await veriFyGoogleLoginService(token);
  res.redirect(
    `${
      process.env.CLIENT_URL
    }/dashboard/?token=${jwtToken}&user=${JSON.stringify(user)}`
  );
});

// Resend Verification email
const resendEmailVerificationToken = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  const user = await resendEmailVerificationTokenService(req, email);

  res.status(200).json({
    status: "success",
    message: "Verification link has been resent to your email address",
    data: { user },
  });
});

// Verify User Email
const verifyUserEmail = catchAsync(async (req, res, next) => {
  const { email, otp } = req.body;

  const { verifiedUser } = await verifyUserEmailService({
    email,
    otp,
  });

  res.status(200).json({
    status: "success",
    message: "User's email verified successfully",
    user: verifiedUser,
  });
});

const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  const { user } = await forgotPasswordService(email);
  res.status(200).json({
    status: "success",
    message: "Password reset token sent to your email!",
    data: {
      user,
    },
  });
});

const resetPassword = catchAsync(async (req, res, next) => {
  const { email, resetToken, password, confirmPassword } = req.body;
  const data = {
    email,
    resetToken,
    password,
    confirmPassword,
  };
  const { user } = await resetPasswordService(data);
  res.status(200).json({
    status: "success",
    message: "Password reset successful",
    data: {
      user,
    },
  });
});

const checkAuthStatus = catchAsync(async (req, res, next) => {
  const user = req.user;
  res.status(200).json({
    status: "success",
    message: "User authenticated",
    data: {
      user,
    },
  });
});

module.exports = {
  signup,
  login,
  verifyGoogleLogin,
  verifyUserEmail,
  resendEmailVerificationToken,
  forgotPassword,
  resetPassword,
  checkAuthStatus,
};
