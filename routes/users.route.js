const userController = require("../Controllers/users.controller");
const express = require("express");

const multer = require("multer");

const diskStorage = multer.diskStorage({
        destination: function (req, file, cb) {
                console.log("FILE", file);
                cb(null, "uploads");
        },
        filename: function(req, file, cb){
                const ext = file.mimetype.split("/")[1]
                const fileName = `user-${Date.now()}.${ext}`
                cb(null, fileName)
        }
});

const fileFilter = (req, file, cb)=>{
        const imageType = file.mimetype.split("/")[0]
        if (imageType === "image"){
                return cb(null, true)
        } else{
                return cb(appError.create('file must be an image'), 400, false)
        }
}

const upload = multer(
        { 
                storage: diskStorage,
                fileFilter
 });

const verifyToken = require("../middleware/verifyToken");
const appError = require("../utils/appError");

const router = express.Router();

router.route("/").get(verifyToken, userController.getAllUsers);

router
  .route("/register")
  .post(upload.single("avatar"), userController.register);

router.route("/login").post(userController.login);

module.exports = router;
