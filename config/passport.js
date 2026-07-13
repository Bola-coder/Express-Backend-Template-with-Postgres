const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/user.model");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const { email, family_name, given_name } = profile._json;
        const user = await User.findOne({ where: { email } });

        if (user && user.provider !== "google") {
          return done(null, false, { message: "Email already registered" });
        }

        if (!user) {
          const newUser = await User.create({
            email,
            firstname: given_name,
            lastname: family_name,
            provider: "google",
            providerId: profile.id,
            password: "google",
            emailVerified: true,
            role: email === process.env.EMAIL_USERNAME ? "superadmin" : "user",
          });

          return done(null, { accessToken, newUser });
        }

        return done(null, { accessToken, user });
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

module.exports = passport;
