// models/User.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const {
  encryptString,
  compareEncryptedString,
} = require("../utils/encryption");

const User = sequelize.define(
  "User",
  {
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    firstname: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastname: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM,
      values: ["superadmin", "admin", "user"],
      defaultValue: "user",
    },
    verificationToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    verificationTokenExpiresIn: {
      type: DataTypes.DATE,
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    passwordResetToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    passwordResetTokenExpires: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    provider: {
      type: DataTypes.ENUM,
      values: ["local", "google", "facebook"],
      defaultValue: "local",
    },
    providerId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    providerData: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    // Define options for the model
    defaultScope: {
      // Define the default attributes to include in queries
      attributes: {
        exclude: ["password"], // Exclude the 'password' field by default
      },
    },
  }
);

// Create an instance method
User.prototype.getFullName = function () {
  return `${this.firstname} ${this.lastname}`;
};

User.prototype.createPasswordResetToken = async function () {
  const otp = Math.floor(Math.random() * 9999 + 1000);

  this.passwordResetToken = await encryptString(otp.toString(), 10);

  this.passwordResetTokenExpires = Date.now() + 10 * 60 * 1000;

  return otp;
};

User.prototype.isPasswordResetTokenValid = async function (token) {
  const isValid = await compareEncryptedString(token, this.passwordResetToken);

  return isValid;
};

module.exports = User;
