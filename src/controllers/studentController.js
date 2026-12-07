import { validateAndNormalizeStudent } from "../utils/validateStudent.js";

function parseStudentId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Factory creating Express route handlers bound to a student repository.
 */
export function createStudentController(repository) {
  return {
    async registerStudent(req, res, next) {
      try {
        const { isValid, errors, data } = validateAndNormalizeStudent(req.body);
        if (!isValid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors,
          });
        }

        const created = await repository.create(data);
        return res.status(201).json({
          success: true,
          message: "Student registered successfully.",
          data: created,
        });
      } catch (error) {
        if (error.code === "ER_DUP_ENTRY" || error.code === "DUPLICATE_ENTRY") {
          return res.status(409).json({
            success: false,
            message: "A student with this roll number or email already exists.",
          });
        }
        return next(error);
      }
    },

    async getAllStudents(req, res, next) {
      try {
        const search = String(req.query.search || "").trim();
        const department = String(req.query.department || "").trim();
        const students = await repository.findAll({ search, department });

        return res.status(200).json({
          success: true,
          count: students.length,
          data: students,
        });
      } catch (error) {
        return next(error);
      }
    },

    async getStudentById(req, res, next) {
      try {
        const id = parseStudentId(req.params.id);
        if (!id) {
          return res.status(400).json({
            success: false,
            message: "Invalid student ID.",
          });
        }

        const student = await repository.findById(id);
        if (!student) {
          return res.status(404).json({
            success: false,
            message: "Student not found.",
          });
        }

        return res.status(200).json({
          success: true,
          data: student,
        });
      } catch (error) {
        return next(error);
      }
    },

    async updateStudent(req, res, next) {
      try {
        const id = parseStudentId(req.params.id);
        if (!id) {
          return res.status(400).json({
            success: false,
            message: "Invalid student ID.",
          });
        }

        const { isValid, errors, data } = validateAndNormalizeStudent(req.body);
        if (!isValid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors,
          });
        }

        const updated = await repository.update(id, data);
        if (!updated) {
          return res.status(404).json({
            success: false,
            message: "Student not found.",
          });
        }

        return res.status(200).json({
          success: true,
          message: "Student updated successfully.",
          data: updated,
        });
      } catch (error) {
        if (error.code === "ER_DUP_ENTRY" || error.code === "DUPLICATE_ENTRY") {
          return res.status(409).json({
            success: false,
            message: "A student with this roll number or email already exists.",
          });
        }
        return next(error);
      }
    },

    async deleteStudent(req, res, next) {
      try {
        const id = parseStudentId(req.params.id);
        if (!id) {
          return res.status(400).json({
            success: false,
            message: "Invalid student ID.",
          });
        }

        const deleted = await repository.delete(id);
        if (!deleted) {
          return res.status(404).json({
            success: false,
            message: "Student not found.",
          });
        }

        return res.status(200).json({
          success: true,
          message: "Student deleted successfully.",
        });
      } catch (error) {
        return next(error);
      }
    },
  };
}
