const coursesController = require("../Controllers/courses.controller")
const express = require("express")
const { validationSchema } = require("../middleware/validationSchema")
const verifyToken = require("../middleware/verifyToken")
const userRoles = require("../utils/userRoles")
const allowedTo = require("../middleware/allowedTo")

const router = express.Router()

router.route("/")
        .get(verifyToken, coursesController.getCourses)
        .post(verifyToken, allowedTo(userRoles.MANAGER), validationSchema(), coursesController.createCourse)

router.route("/:courseId")
        .get(coursesController.getCourse)
        .patch(verifyToken, allowedTo(userRoles.MANAGER), coursesController.ubpdateCourse)
        .delete(verifyToken, allowedTo(userRoles.ADMIN, userRoles.MANAGER), coursesController.deleteCourse)

module.exports = router