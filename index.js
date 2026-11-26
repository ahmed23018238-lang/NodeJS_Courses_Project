const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express")
const cors = require("cors")
require("dotenv").config()
const app = express()
const mongoose = require("mongoose")
const httpStatusText = require("./utils/httpStatusText")
const path = require("path")

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Database connected successfully");
    } catch (error) {
        console.log("Database connection failed:", error.message);
        process.exit(1);
    }
};

connectDB();

app.use(cors())
app.use(express.json())

app.use('/uploads', express.static(path.join(__dirname,'uploads')))

const coursesRouter = require("./routes/courses.route");
const usersRouter = require("./routes/users.route");

app.use("/api/courses", coursesRouter)
app.use("/api/users", usersRouter)

app.use((req, res, next)=>{
    return res.status(404).json({status: httpStatusText.ERROR, message: 'this resource is not available'})
})

app.use((error, req, res, next)=>{
    res.status(error.statusCode || 500).json({status: error.statusText || httpStatusText.ERROR, message: error.message, code: error.statusCode || 500, data: null})
})

app.listen(process.env.PORT || 2500, ()=>{
    console.log("Server is listening on port: 2500");
})