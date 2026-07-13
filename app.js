const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const errorHandler = require("./middlewares/error");
const AppError = require("./utils/AppError");
const sequelize = require("./config/database");
const { cloudinaryConfig } = require("./utils/cloudinary");
const authRoutes = require("./routes/auth.route");
const adminRoutes = require("./routes/admin.route");
const userRoutes = require("./routes/user.route");

const app = express();
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use("*", cloudinaryConfig);

async function syncDatabase() {
  try {
    await sequelize.sync({ force: false }); // Set force to true to recreate tables on every sync
    console.log("Database synchronized successfully");
  } catch (error) {
    console.error("Error syncing database:", error);
  }
}

syncDatabase();

const appName = process.env.APP_NAME;

app.get("/", (req, res) => {
  res.status(200).send(`Welcome to ${appName}`);
});

app.get("/api/v1/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: `Welcome to ${appName} api v1`,
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/user", userRoutes);

app.all("*", (req, res, next) => {
  const error = new AppError(
    `Can't find ${req.originalUrl} using method ${req.method} on this server. Route not defined`,
    404,
  );
  next(error);
});

app.use(errorHandler);

module.exports = app;
