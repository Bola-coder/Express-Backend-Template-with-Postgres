const joi = require("joi");

const validateUpdateUserProfile = (obj) => {
  const schema = joi.object().keys({
    firstname: joi.string().optional(),
    lastname: joi.string().optional(),
  });
  return schema.validate(obj);
};

const validateUserUpdatePassword = (obj) => {
  const schema = joi.object().keys({
    currentPassword: joi
      .string()
      .required()
      .error(() => new Error("Current password is required")),
    newPassword: joi
      .string()
      .min(8)
      .required()
      .pattern(
        new RegExp(
          /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@,$!%*?&])[A-Za-z\d@,$!%*?&]{8,}$/
        )
      )
      .error(
        () =>
          new Error(
            "Password must be at least 8 characters long, include uppercase, lowercase, a number, and a special character"
          )
      ),
    confirmPassword: joi
      .string()
      .required()
      .valid(joi.ref("newPassword"))
      .error(() => new Error("Passwords do not match")),
  });
  return schema.validate(obj);
};

module.exports = { validateUpdateUserProfile, validateUserUpdatePassword };
