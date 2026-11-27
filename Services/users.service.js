const User = require("../models/users.schema");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/sendEmail");
const appError = require("../utils/appError");
const httpStatusText = require("../utils/httpStatusText");
const generateJWT = require('../utils/generateJWT')

const getAllusers = async (querydata = {}) => {
  const { limit = 10, page = 1 } = querydata;

  const numericLimit = Number(limit);
  const numericPage = Number(page);

  if (
    !Number.isInteger(numericLimit) ||
    numericLimit <= 0 ||
    numericLimit > 100
  ) {
    throw appError.create(
      "Limit must be an integer between 1 and 100",
      400,
      httpStatusText.FAIL,
    );
  }

  if (!Number.isInteger(numericPage) || numericPage <= 0) {
    throw appError.create(
      "Page must be a positive integer",
      400,
      httpStatusText.FAIL,
    );
  }

  const skip = (numericPage - 1) * numericLimit;

  const users = await User.find()
    .select("-__v -password")
    .limit(numericLimit)
    .skip(skip);
  return users;
};

const escapeHtml = (text) => {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const registerUser = async (userData) => {
  const { firstName, lastName, email, password, avatar } = userData;

  const oldUser = await User.findOne({ email });

  if (oldUser) {
    throw appError.create(
        "This user already exists",
        409, 
        httpStatusText.FAIL
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    avatar,
  });

  try {
    await newUser.save();
  } catch (error) {
    if (error.code === 11000) {
      throw appError.create(
        "This email is already registered",
        409,
        httpStatusText.FAIL,
      );
    }

    throw error;
  }

  // Send Welcome Email

  const safeFirstName = escapeHtml(newUser.firstName);
  try {
    await sendEmail({
      to: newUser.email,
      subject: "🎉 Welcome Aboard! We're Happy to Have You",
      text: `Hey ${newUser.firstName}! 👋

We're so excited to have you with us! 💙

Your account has been successfully created, and you're all set to get started. 🚀

We hope you enjoy your experience and make the most of everything waiting for you.

Thanks for joining us! ❤️

Best wishes,
The Team ✨`,

      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background-color: #f8fafc; border-radius: 12px; color: #334155;">

            <div style="text-align: center; padding: 20px;">
                <h1 style="color: #2563eb;">
                    🎉 Welcome, ${safeFirstName}!
                </h1>
                <p style="font-size: 17px;">
                    We're so excited to have you with us! 💙
                </p>
            </div>

            <div style="background-color: white; padding: 25px; border-radius: 10px;">

                <p>Hey ${safeFirstName}! 👋</p>

                <p>
                    Your account has been successfully created,
                    and you're all set to get started. 🚀
                </p>

                <p>
                    We hope you enjoy your experience and make
                    the most of everything waiting for you.
                </p>

                <h3 style="color: #2563eb; text-align: center;">
                    Thanks for joining us! ❤️
                </h3>

                <p>
                    Best wishes,<br>
                    <strong>The Team ✨</strong>
                </p>

            </div>

            <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 20px;">
                We're glad you're here! 💙
            </p>

        </div>
    `,
    });
  } catch (err) {
    console.error("Welcome email failed:", err.message);
  }

  const userResponse = {
    id: newUser._id,
    firstName: newUser.firstName,
    lastName: newUser.lastName,
    email: newUser.email,
    avatar: newUser.avatar,
  };

  return userResponse;
};

const loginUser = async (userData) => {
    const { email, password } = userData;

    if (!email || !password){
        throw appError.create(
            'email and password are required', 
            400, 
            httpStatusText.FAIL
        )
    }

    const user = await User.findOne({email})

    if (!user){
        throw appError.create(
            'Invalid email or password', 
            401, 
            httpStatusText.FAIL
        )
    }

    const matchedPassword = await bcrypt.compare(password, user.password)

    if (!matchedPassword){
        throw appError.create(
                'Invalid email or password', 
                401, 
                httpStatusText.FAIL
            )
    }

    const token = await generateJWT({
      email: user.email,
      id: user._id,
      role: user.role,
    });

    return token

};

module.exports = {
  getAllusers,
  registerUser,
  loginUser
};
