const httpStatusText = require("../utils/httpStatusText")
const asyncWrapper = require("../middleware/asyncWrapper")
const usersService = require("../Services/users.service");

const getAllUsers = asyncWrapper(async(req, res)=>{
    const queryData = req.query

    const users = await usersService.getAllusers(queryData)

    res.status(200).json({status: httpStatusText.SUCCESS, data: users})
})

const register = asyncWrapper(async(req, res)=>{

    const userData = {
        ...req.body,
        avatar: req.file ? req.file.filename : undefined
    };

    const newUser = await usersService.registerUser(userData);

    res.status(201).json({
        status: httpStatusText.SUCCESS,
        message: "User registered successfully",
        data: {
            user: newUser
        }
    });

});

const login = asyncWrapper(async (req, res) => {

    const userData = req.body;

    const token = await usersService.loginUser(userData);

    res.status(200).json({
        status: httpStatusText.SUCCESS,
        data: {
            token
        }
    });

});


module.exports = {
    getAllUsers,
    register,
    login
}