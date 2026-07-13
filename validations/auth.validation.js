const joi = require("joi");

const validateUserSignup = (obj) => {
  const schema = joi.object().keys({
    firstname: joi
      .string()
      .required()
      .error(() => new Error("Firstname is required")),
    lastname: joi
      .string()
      .required()
      .error(() => new Error("Lastname is required")),
    email: joi
      .string()
      .email({ tlds: { allow: false } })
      .required()
      .error(() => new Error("Please provide a valid email address")),
    password: joi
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
  });
  return schema.validate(obj);
};

const validateUserLogin = (obj) => {
  const schema = joi.object().keys({
    email: joi
      .string()
      .email({ tlds: { allow: false } })
      .required()
      .error(() => new Error("Please provide a valid email address")),
    password: joi
      .string()
      .required()
      .error(() => new Error("Please provide your password")),
  });
  return schema.validate(obj);
};

const validateResetPassword = (obj) => {
  const schema = joi.object().keys({
    email: joi
      .string()
      .email({ tlds: { allow: false } })
      .required()
      .error(() => new Error("Please provide a valid email address")),
    resetToken: joi
      .string()
      .length(4)
      .required()
      .pattern(/^\d+$/)
      .error(() => new Error("Reset token must be a 4-digit number")),
    password: joi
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
      .valid(joi.ref("password"))
      .error(() => new Error("Passwords do not match")),
  });

  return schema.validate(obj);
};

module.exports = {
  validateUserSignup,
  validateUserLogin,
  validateResetPassword,
};
