# Week 3 — Student Management REST API (Node.js, Express.js, MySQL)

RESTful backend service for student registration, retrieval, search, update, and deletion backed by MySQL.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server & MySQL connectivity check |
| `POST` | `/api/students` | Register a new student |
| `GET` | `/api/students` | Retrieve all students (`?search=` and `?department=` supported) |
| `GET` | `/api/students/:id` | Retrieve a single student by ID |
| `PUT` | `/api/students/:id` | Update student details |
| `DELETE` | `/api/students/:id` | Delete a student record |

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your MySQL credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=student_management_db
   CORS_ORIGIN=http://localhost:5173
   ```
3. **Create the MySQL database & `students` table:**
   Run either the automated initializer:
   ```bash
   npm run db:init
   ```
   Or execute `sql/schema.sql` inside MySQL Workbench / CLI.
4. **Start the server:**
   ```bash
   npm run dev
   ```
5. **Run automated API tests:**
   ```bash
   npm test
   ```
6. **Test in Postman:**
   Import `postman/Student_Management_API.postman_collection.json` into Postman and run the collection against `http://localhost:5000/api`.
