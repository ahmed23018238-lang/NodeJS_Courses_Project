const { validationResult } = require("express-validator");
const httpStatusText = require("../utils/httpStatusText");
const asyncWrapper = require("../middleware/asyncWrapper");
const appError = require("../utils/appError");
const courseService = require("../Services/courses.service");

const getCourses = asyncWrapper(async (req, res) => {
  const queryData = req.query;
  const courses = await courseService.getCourses(queryData);
  res.status(200).json({ status: httpStatusText.SUCCESS, data: courses });
});

const getCourse = asyncWrapper(async (req, res) => {
  const courseId = req.params.courseId;
  const course = await courseService.getCourse(courseId);
  return res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: course,
  });
});

const createCourse = asyncWrapper(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = appError.create(errors.array(), 400, httpStatusText.FAIL);
    return next(error);
  }
  const courseData = req.body;
  const newCourse = await courseService.createCourse(courseData);

  res.status(201).json({ status: httpStatusText.SUCCESS, data: newCourse });
});

const updateCourse = asyncWrapper(async (req, res) => {
  const courseId = req.params.courseId;

  const updatedCourse = await courseService.updateCourse(courseId, req.body);

  return res
    .status(200)
    .json({ status: httpStatusText.SUCCESS, data: updatedCourse });
});

const deleteCourse = asyncWrapper(async (req, res) => {
  const courseId = req.params.courseId;

  await courseService.deleteCourse(courseId);

  res.status(200).json({
    status: httpStatusText.SUCCESS,
    data: null,
  });
});

module.exports = {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
