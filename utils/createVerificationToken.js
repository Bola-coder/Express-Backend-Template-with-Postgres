const sendEmail = require("./email");
const { encryptString } = require("./encryption");

// Function that creates an email verification token and sends it to the user's email.
// FUnction params: the request object, and the user object
// returns the hashed verification token

const createVerificationTokenAndSendToEmail = async (req, user) => {
  const otp = Math.floor(Math.random() * 9999 + 1000);
  const message = `${otp} is your verification code for VoteCast. Do not share this code with anyone. The code expires in 10 minutes`;
  const title = "Please verify your email address";
  const name = `${user?.firstname}  ${user?.lastname}`;
  const document_title = "VoteCast";
  const context = { message, title, name, document_title };
  console.log(context);

  await sendEmail({
    email: user.email,
    subject: "Email Verification",
    // message: `Please click on the link below to verify your email address: \n\n ${verificationUrl}`,
    context,
  });

  // Hash the verification token and save to the user data in the database
  const hashedVerificationToken = encryptString(otp.toString(), 10);
  return hashedVerificationToken;
};

module.exports = createVerificationTokenAndSendToEmail;
