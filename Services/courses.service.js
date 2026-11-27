const mongoose = require("mongoose");
const Course = require("../models/courses.schema");
const appError = require("../utils/appError");
const httpStatusText = require("../utils/httpStatusText");

const getCourses = async (queryData = {}) => {
  const { limit = 10, page = 1, title, minPrice, maxPrice } = queryData;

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

  const filter = {}
  const priceFilter = {};

  if (title){
    filter.title = { $regex: title, $options: "i" };
  } 
  if(minPrice !== undefined){
    priceFilter.$gte = Number(minPrice) 
  } 
  if(maxPrice !== undefined){
    priceFilter.$lte = Number(maxPrice) 
  }
  if (Object.keys(priceFilter).length > 0) {
    filter.price = priceFilter;
}

  const skip = (numericPage - 1) * numericLimit;

  const courses = await Course.find(filter)
    .select("-__v")
    .sort({ _id: 1 })
    .limit(numericLimit)
    .skip(skip);

    const totalCourses = await Course.countDocuments(filter)

    const totalPages = Math.ceil(totalCourses/numericLimit)

  return {
    courses,
    pagination: {
        totalCourses,
        totalPages,
        currentPage: numericPage,
        limit: numericLimit
    }
};
};

const getCourse = async (courseId) => {
  if (!mongoose.isObjectIdOrHexString(courseId)) {
    throw appError.create("invalid course id", 400, httpStatusText.FAIL);
  }

  const course = await Course.findById(courseId).select("-__v");


  if (!course) {
    throw appError.create("Course not found", 404, httpStatusText.FAIL);
  }

  return course;
};

const createCourse = async (courseData) => {
  const newCourse = new Course(courseData);

  await newCourse.save();

  return newCourse;
};

const updateCourse = async (courseId, courseData) => {
  if (!mongoose.isObjectIdOrHexString(courseId)) {
    throw appError.create("Invalid Course ID", 400, httpStatusText.FAIL);
  }

  const updatedCourse = await Course.updateOne(
    { _id: courseId },
    { $set: { ...courseData } },
  );

  if (updatedCourse.matchedCount === 0) {
    throw appError.create("Course not found", 404, httpStatusText.FAIL);
  }

  return updatedCourse;
};

const deleteCourse = async (courseId) => {
  if (!mongoose.isObjectIdOrHexString(courseId)) {
    throw appError.create("Invalid Course ID", 400, httpStatusText.FAIL);
  }

  const deletedCourse = await Course.deleteOne({ _id: courseId });

  if (deletedCourse.deletedCount === 0) {
    throw appError.create("Course not found", 404, httpStatusText.FAIL);
  }

  return null;
};

module.exports = {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
