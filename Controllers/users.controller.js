const User = require("../models/users.schema")
const httpStatusText = require("../utils/httpStatusText")
const asyncWrapper = require("../middleware/asyncWrapper")
const appError = require("../utils/appError")
const bcrypt = require("bcryptjs")
const generateJWT = require("../utils/generateJWT")
const sendEmail = require("../utils/sendEmail")
require("dotenv").config()

const getAllUsers = asyncWrapper(async(req, res)=>{
    const query = req.query

    const limit = +query.limit || 10
    const page = +query.page || 1
    const skip = (page - 1) * limit

    const users = await User.find({}, {"__v": false, "password": false}).limit(limit).skip(skip)
    res.status(200).json({status: httpStatusText.SUCCESS, data: users})
})

const register = asyncWrapper(async(req, res, next)=>{

    const { firstName, lastName, email, password, role } = req.body;

    const oldUser = await User.findOne({email: email});

    if (oldUser){
        const error = appError.create(
            'user already exists',
            400,
            httpStatusText.FAIL
        );

        return next(error);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role,
        avatar: req.file ? req.file.filename : undefined
    });

    await newUser.save();

    // Send Welcome Email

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
                    🎉 Welcome, ${newUser.firstName}!
                </h1>
                <p style="font-size: 17px;">
                    We're so excited to have you with us! 💙
                </p>
            </div>

            <div style="background-color: white; padding: 25px; border-radius: 10px;">

                <p>Hey ${newUser.firstName}! 👋</p>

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
    `
});

    res.status(201).json({
        status: httpStatusText.SUCCESS,
        message: "User registered successfully and welcome email sent",
        data: {
            user: {
                id: newUser._id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email
            }
        }
    });
});

const login = asyncWrapper(async(req, res, next)=>{
    const { email, password } = req.body

    if (!email || !password){
        const error = appError.create('email and password are required', 400, httpStatusText.FAIL)
        return next(error)
    }

    const user = await User.findOne({email: email})

    if (!user){
        const error = appError.create('user not found', 404, httpStatusText.FAIL)
        return next(error)
    }

    const matchedPassword = await bcrypt.compare(password, user.password)

    
    if (matchedPassword){
        const token = await generateJWT({email: user.email, id: user._id, role: user.role})
        return res.status(200).json({status: httpStatusText.SUCCESS, data:{token}})
    } else{
        const error = appError.create('invalid email or password', 401, httpStatusText.ERROR)
        return next(error)
    }


})

module.exports = {
    getAllUsers,
    register,
    login
}