const ALLOWED_STATUSES = ["Active", "Graduating", "On Leave"];

/**
 * Normalizes and validates incoming student JSON payloads.
 * Accepts both camelCase (frontend) and snake_case field names.
 */
export function validateAndNormalizeStudent(body = {}) {
  const errors = [];

  const rollNumber = String(body.rollNumber ?? body.roll_number ?? "")
    .trim()
    .toUpperCase();
  const fullName = String(body.fullName ?? body.full_name ?? "").trim();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const department = String(body.department ?? "").trim();
  const semester = Number(body.semester);
  const cgpa = Number(body.cgpa);
  const status = String(body.status || "Active").trim();

  if (!/^[A-Z0-9-]{4,20}$/.test(rollNumber)) {
    errors.push("rollNumber must be 4-20 alphanumeric characters.");
  }
  if (fullName.length < 3 || fullName.length > 100) {
    errors.push("fullName must be between 3 and 100 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("email must be a valid email address.");
  }
  if (!/^\d{10}$/.test(phone)) {
    errors.push("phone must be a valid 10-digit number.");
  }
  if (department.length < 2 || department.length > 80) {
    errors.push("department is required.");
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    errors.push("semester must be an integer between 1 and 8.");
  }
  if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.push("cgpa must be a number between 0 and 10.");
  }
  if (!ALLOWED_STATUSES.includes(status)) {
    errors.push(`status must be one of: ${ALLOWED_STATUSES.join(", ")}.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      rollNumber,
      fullName,
      email,
      phone,
      department,
      semester,
      cgpa: Number(cgpa.toFixed(2)),
      status,
    },
  };
}
