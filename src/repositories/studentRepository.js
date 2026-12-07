import pool from "../config/db.js";

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    rollNumber: row.roll_number,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    department: row.department,
    semester: Number(row.semester),
    cgpa: Number(row.cgpa),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * MySQL-backed repository for student CRUD and search operations.
 */
export const mysqlStudentRepository = {
  async findAll({ search = "", department = "" } = {}) {
    const conditions = [];
    const params = [];

    if (search) {
      const term = `%${search}%`;
      conditions.push(
        "(roll_number LIKE ? OR full_name LIKE ? OR email LIKE ? OR department LIKE ?)"
      );
      params.push(term, term, term, term);
    }

    if (department && department !== "ALL") {
      conditions.push("department = ?");
      params.push(department);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT * FROM students ${whereClause} ORDER BY created_at DESC, id DESC`,
      params
    );

    return rows.map(mapRow);
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM students WHERE id = ?", [id]);
    return mapRow(rows[0]);
  },

  async create(student) {
    const [result] = await pool.query(
      `INSERT INTO students
        (roll_number, full_name, email, phone, department, semester, cgpa, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student.rollNumber,
        student.fullName,
        student.email,
        student.phone,
        student.department,
        student.semester,
        student.cgpa,
        student.status,
      ]
    );
    return this.findById(result.insertId);
  },

  async update(id, student) {
    const [result] = await pool.query(
      `UPDATE students
       SET roll_number = ?, full_name = ?, email = ?, phone = ?,
           department = ?, semester = ?, cgpa = ?, status = ?
       WHERE id = ?`,
      [
        student.rollNumber,
        student.fullName,
        student.email,
        student.phone,
        student.department,
        student.semester,
        student.cgpa,
        student.status,
        id,
      ]
    );
    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM students WHERE id = ?", [id]);
    return result.affectedRows > 0;
  },

  async ping() {
    await pool.query("SELECT 1");
    return true;
  },
};
