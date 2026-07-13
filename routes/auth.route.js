const router = require("express").Router();

const {
  signup,
  login,
  verifyGoogleLogin,
  forgotPassword,
  resetPassword,
  resendEmailVerificationToken,
  verifyUserEmail,
  checkAuthStatus,
} = require("./../controllers/auth.controller");
const authMiddleware = require("./../middlewares/auth");
const passport = require("./../config/passport");

router.post("/signup", signup);
router.post("/login", login);
router.post("/verify", verifyUserEmail);
router.post("/verify/resend/", resendEmailVerificationToken);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/", resetPassword);
router.get(
  "/check-auth",
  authMiddleware.protectRoutes,
  authMiddleware.isEmailVerified,
  checkAuthStatus
);

// Google and Facebook login routes
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  verifyGoogleLogin
);

module.exports = router;
