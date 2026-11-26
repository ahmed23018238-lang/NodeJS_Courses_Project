# CodeZone – Course Management API

A RESTful API for a course management platform built with Node.js, Express.js, and MongoDB.

## 📌 About The Project

CodeZone is a backend application developed as part of my Node.js learning journey. It provides APIs for managing courses and users, with authentication, authorization, and data validation.

The project focuses on building a structured backend application using Node.js and Express.js.

## 🚀 Features

- **Course Management:** Create, read, update, and delete courses.
- **User Management:** Manage user accounts and user data.
- **Authentication:** Secure user authentication using JSON Web Tokens (JWT).
- **Authorization:** Role-based access control (ADMIN, USER, MANAGER).
- **Password Security:** Password hashing using bcrypt.
- **Data Validation:** Request validation using express-validator.
- **Error Handling:** Centralized error handling and asynchronous error management.
- **File Upload:** Upload user images using Multer.
- **MongoDB Integration:** Store and manage application data using MongoDB and Mongoose.

## 🛠️ Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript
- JSON Web Token (JWT)
- bcryptjs
- express-validator
- Multer
- dotenv
- Git & GitHub
- Postman

## 📁 Project Structure

```text
CodeZone/
│
├── Controllers/
│   ├── courses.controller.js
│   └── users.controller.js
│
├── data/
│   └── courses.js
│
├── middleware/
│   ├── allowedTo.js
│   ├── asyncWrapper.js
│   ├── validationSchema.js
│   └── verifyToken.js
│
├── models/
│   ├── courses.schema.js
│   └── users.schema.js
│
├── routes/
│   ├── courses.route.js
│   └── users.route.js
│
├── utils/
│   ├── appError.js
│   ├── generateJWT.js
│   ├── httpStatusText.js
│   └── userRoles.js
│
├── .gitignore
├── index.js
├── package.json
└── package-lock.json
```

## ⚙️ Installation & Setup

1. Clone the repository:

```bash
git clone https://github.com/ahmed23018238-lang/CodeZone.git
```

2. Navigate to the project directory:

```bash
cd CodeZone
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the root directory and configure the required environment variables.

5. Start the development server:

```bash
npm run dev
```

## 🔐 Environment Variables

Configure the environment variables required by the application in your `.env` file.

Do not commit your `.env` file or expose your database credentials or JWT secret.

## 🧪 API Testing

API endpoints can be tested using [Postman](https://www.postman.com/).

## 👨‍💻 Author

**Ahmed Shaaban**

- GitHub: [ahmed23018238-lang](https://github.com/ahmed23018238-lang)

---

*Developed as a practical backend project while learning Node.js and Express.js.*