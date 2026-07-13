const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth");
const adminController = require("../controllers/admin.controller");

// Routes

router.route("/login").post(adminController.login);

// Middleware functions
router.use(authMiddleware.protectRoutes);
router.use(authMiddleware.isEmailVerified);
router.use(authMiddleware.verifyIsAdmin);

router
  .route("/invite")
  .post(authMiddleware.verifyIsSuperAdmin, adminController.inviteAdmin);

router
  .route("/all")
  .get(authMiddleware.verifyIsSuperAdmin, adminController.getAdmins);

router.route("/users").get(adminController.getUsers);

router
  .route("/users/:userID")
  .get(adminController.getUserById)
  .delete(adminController.deleteUser);

module.exports = router;
