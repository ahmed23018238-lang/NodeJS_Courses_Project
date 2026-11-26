const {validationResult} = require("express-validator")
const mongoose = require("mongoose")
const Course = require("../models/courses.schema");
const httpStatusText = require("../utils/httpStatusText");
const asyncWrapper = require("../middleware/asyncWrapper");
const appError = require("../utils/appError");

const getCourses = asyncWrapper(async(req, res)=>{
    const query = req.query

    const limit = +query.limit || 10
    const page = +query.page || 1
    const skip = (page - 1) * limit

    const courses = await Course.find({}, {"__v": false}).limit(limit).skip(skip)
    res.status(200).json({status: httpStatusText.SUCCESS, data: courses})
})

const getCourse = asyncWrapper(async (req, res, next)=>{
    const course = await Course.findById(req.params.courseId, {"__v": false})
    if(!course){
        const error = appError.create('Course not found', 404, httpStatusText.FAIL)
        return next(error)
    }
    return res.status(200).json({status: httpStatusText.SUCCESS, data: course})
})

const createCourse = asyncWrapper(async (req, res, next)=>{
    const errors = validationResult(req)
    if(!errors.isEmpty()){
        const error = appError.create(errors.array(), 400, httpStatusText.FAIL)
        return next(error)
    }
    const newCourse = new Course(req.body)

    await newCourse.save()

    res.status(201).json({status: httpStatusText.SUCCESS, data: newCourse})
})

const ubpdateCourse =asyncWrapper(async (req, res, next)=>{
    const courseId = req.params.courseId
    if (!mongoose.isObjectIdOrHexString(courseId)) {
        const error = appError.create(
            "Invalid Course ID",
            400,
            httpStatusText.ERROR
        );

        return next(error);
    }

    const ubdatedCourse = await Course.updateOne( {_id: courseId}, {$set: {...req.body}})
    if(ubdatedCourse.matchedCount == 0){
        const error = appError.create("Course not found", 404, httpStatusText.ERROR)
        return next(error)
    }
    return res.status(200).json({status: httpStatusText.SUCCESS, data: ubdatedCourse})
})

const deleteCourse = asyncWrapper(async(req, res, next)=>{
    const courseId = req.params.courseId
    if (!mongoose.isObjectIdOrHexString(courseId)) {
        const error = appError.create(
            "Invalid Course ID",
            400,
            httpStatusText.ERROR
        );

        return next(error);
    }

    const deletedCourse = await Course.deleteOne({_id: courseId})

    if (deletedCourse.deletedCount === 0) {
    const error = appError.create(
            "Course not found",
            404,
            httpStatusText.FAIL
        );

        return next(error);
}

    res.status(200).json({
        status: httpStatusText.SUCCESS,
        data: null
    })
})

module.exports={
    getCourses,
    getCourse,
    createCourse,
    ubpdateCourse,
    deleteCourse
}