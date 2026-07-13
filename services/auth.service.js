const sendEmail = require("../utils/email");
const User = require("./../models/user.model");
const AppError = require("./../utils/AppError");
const { signJWTToken } = require("./../utils/jwt");
const bcrypt = require("bcryptjs");
const { compareEncryptedString } = require("../utils/encryption");
const createVerificationTokenAndSendToEmail = require("./../utils/createVerificationToken");
const {
  validateUserSignup,
  validateUserLogin,
  validateResetPassword,
} = require("./../validations/auth.validation");
const { default: axios } = require("axios");

const signup = async (req, data) => {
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

    let role = "user";
    if (email === process.env.EMAIL_USERNAME) {
      role = "superadmin";
    }

    const user = await User.create({
      email,
      password: hashedPassword,
      firstname,
      lastname,
      role,
    });

    if (!user) {
      throw new AppError("Failed to create new user", 404);
    }

    const hashedVerificationToken = await createVerificationTokenAndSendToEmail(
      req,
      user
    );

    await user.update({
      verificationToken: hashedVerificationToken,
      verificationTokenExpiresIn: Date.now() + 10 * 60 * 1000,
    });

    const token = signJWTToken(user.id);
    return { token, user };
  } catch (error) {
    throw error;
  }
};

const login = async (data) => {
  try {
    const { email, password } = data;

    const { error } = validateUserLogin({
      email,
      password,
    });

    if (error) {
      throw new AppError(error.message, 400);
    }

    if (!email || !password) {
      throw new AppError("Please provide email and password", 400);
    }

    const user = await User.findOne({
      where: { email, role: "user" },
      attributes: { include: ["password"] },
    });
    if (!user) {
      throw new AppError(
        "User with the specified email address not found",
        404
      );
    }

    if (user.provider === "google" || user.provider === "facebook") {
      throw new AppError(
        `Your account was created using ${user?.provider} signup. Please login using ${user?.provider}`,
        400
      );
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!user || !isPasswordCorrect) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = signJWTToken(user.id);
    return {
      token,
      user,
    };
  } catch (error) {
    throw error;
  }
};

const veriFyGoogleLogin = async (token) => {
  try {
    const googleResponse = await axios.get(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${token}`
    );

    if (!googleResponse.data) {
      throw new AppError("Google Authentication failed", 400);
    }

    let user = await User.findOne({
      where: { email: googleResponse.data.email },
    });

    if (!user) {
      user = await User.create({
        email: googleResponse.data.email,
        firstname: googleResponse.data.given_name,
        lastname: googleResponse.data.family_name,
        provider: "google",
        providerId: googleResponse.data.sub,
        password: "google",
        emailVerified: true,
      });
    }

    // Generate jwt token for user
    const jwtToken = signJWTToken(user.id);
    return {
      jwtToken,
      user,
    };
  } catch (error) {
    throw error;
  }
};

const resendEmailVerificationToken = async (req, email) => {
  try {
    // Check if user with email exist
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AppError(
        "User with the specified email address does not exist",
        404
      );
    }

    if (user.emailVerified) {
      throw new AppError("User has already been verified", 404);
    }

    // Send the verification email to the user
    const hashedVerificationToken = await createVerificationTokenAndSendToEmail(
      req,
      user
    );

    console.log(hashedVerificationToken);

    // stored a hashed version of the token in the database
    const updatedUser = await user.update({
      verificationToken: hashedVerificationToken,
      verificationTokenExpiresIn: Date.now() + 10 * 60 * 1000,
    });
    return updatedUser;
  } catch (error) {
    throw error;
  }
};

const verifyUserEmail = async (data) => {
  try {
    const { email, otp } = data;
    // Check if user with email exist
    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw new AppError(
        "User with the specified email address does not exist",
        404
      );
    }

    // Checks if the user is already verified
    if (user.emailVerified) {
      throw new AppError("User has already been verified", 404);
    }
    console.log(otp);
    console.log(user.verificationToken);
    // Checks if the verificationToken in the request params matches the encrypted on in the Db
    if (
      !(await compareEncryptedString(
        Number(otp).toString(),
        user.verificationToken
      ))
    ) {
      throw new AppError("Invalid verification token", 404);
    }

    //   Check if the verification token has not expired
    const verificationExpired = user.verificationTokenExpiresIn < Date.now();
    if (verificationExpired) {
      throw new AppError(
        "Verification token expired, please request a new one",
        400
      );
    }

    // Update the user's verification status
    const verifiedUser = await user.update(
      {
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiresIn: null,
      },
      {
        validateBeforeSave: false,
      }
    );
    return { verifiedUser };
  } catch (error) {
    throw error;
  }
};

const forgotPassword = async (email) => {
  try {
    if (!email) {
      throw new AppError("Please provide email", 400);
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw new AppError(
        "User with the specified email address not found",
        404
      );
    }

    const resetPasswordOtp = await user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const message = `${resetPasswordOtp} is your password reset code for VoteCast. Do not share this code with anyone. The code expires in 10 minutes. Ignore this message if you did not initiate this action`;
    const title = "Password Reset OTP";
    const name = `${user?.firstname}  ${user?.lastname}`;
    const document_title = "Unipatron";
    const context = { message, title, name, document_title };

    const mailOptions = {
      email: user.email,
      subject: "Your password reset token (valid for 10 minutes)",
      context,
    };
    await sendEmail(mailOptions);
    return { user };
  } catch (error) {
    throw error;
  }
};

const resetPassword = async (data) => {
  const { email, resetToken, password, confirmPassword } = data;
  try {
    const { error } = validateResetPassword({
      email,
      resetToken,
      password,
      confirmPassword,
    });

    if (error) {
      throw new AppError(error.message, 400);
    }

    const user = await User.findOne({
      where: { email },
      attributes: {
        include: ["passwordResetToken", "passwordResetTokenExpires"],
      },
    });

    if (!user) {
      throw new AppError(
        "User with the specified email address not found",
        404
      );
    }

    const isTokenValid = await user.isPasswordResetTokenValid(resetToken);
    if (!isTokenValid) {
      throw new AppError("Invalid or expired token", 400);
    }

    if (password !== confirmPassword) {
      throw new AppError("Passwords do not match", 400);
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    user.password = hashedPassword;
    user.passwordResetToken = null;
    user.passwordResetTokenExpires = null;
    await user.save();

    return { user };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  signupService: signup,
  loginService: login,
  veriFyGoogleLoginService: veriFyGoogleLogin,
  resendEmailVerificationTokenService: resendEmailVerificationToken,
  verifyUserEmailService: verifyUserEmail,
  forgotPasswordService: forgotPassword,
  resetPasswordService: resetPassword,
};
