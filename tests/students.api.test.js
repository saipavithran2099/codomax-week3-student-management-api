import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

function createInMemoryRepository() {
  const rows = [];
  let nextId = 1;

  return {
    async ping() {
      return true;
    },
    async findAll({ search = "", department = "" } = {}) {
      const q = search.toLowerCase();
      return rows.filter((row) => {
        if (department && department !== "ALL" && row.department !== department) {
          return false;
        }
        if (!q) return true;
        return (
          row.rollNumber.toLowerCase().includes(q) ||
          row.fullName.toLowerCase().includes(q) ||
          row.email.toLowerCase().includes(q) ||
          row.department.toLowerCase().includes(q)
        );
      });
    },
    async findById(id) {
      return rows.find((r) => r.id === id) || null;
    },
    async create(student) {
      const duplicate = rows.some(
        (r) => r.rollNumber === student.rollNumber || r.email === student.email
      );
      if (duplicate) {
        const err = new Error("Duplicate entry");
        err.code = "ER_DUP_ENTRY";
        throw err;
      }
      const record = {
        id: nextId++,
        ...student,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      rows.unshift(record);
      return record;
    },
    async update(id, student) {
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return null;
      const duplicate = rows.some(
        (r) =>
          r.id !== id &&
          (r.rollNumber === student.rollNumber || r.email === student.email)
      );
      if (duplicate) {
        const err = new Error("Duplicate entry");
        err.code = "ER_DUP_ENTRY";
        throw err;
      }
      rows[index] = {
        ...rows[index],
        ...student,
        updatedAt: new Date().toISOString(),
      };
      return rows[index];
    },
    async delete(id) {
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return false;
      rows.splice(index, 1);
      return true;
    },
  };
}

test("Student Management REST API full CRUD lifecycle", async (t) => {
  const app = createApp(createInMemoryRepository());
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  t.after(() => server.close());

  await t.test("GET / returns API metadata and endpoints", async () => {
    const res = await fetch(`http://127.0.0.1:${port}/`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.endpoints);
  });

  await t.test("GET /api/health returns healthy status", async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.database, "connected");
  });

  let createdId;

  await t.test("POST /api/students registers a valid student", async () => {
    const res = await fetch(`${baseUrl}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "CS2026101",
        fullName: "Saipavithran MD",
        email: "saipavithran@college.edu",
        phone: "9876543210",
        department: "Computer Science",
        semester: 6,
        cgpa: 8.95,
        status: "Active",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.rollNumber, "CS2026101");
    createdId = body.data.id;
  });

  await t.test("POST /api/students rejects duplicate rollNumber with 409", async () => {
    const res = await fetch(`${baseUrl}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "CS2026101",
        fullName: "Another Student",
        email: "another@college.edu",
        phone: "9123456780",
        department: "Computer Science",
        semester: 4,
        cgpa: 8.1,
      }),
    });
    assert.equal(res.status, 409);
  });

  await t.test("POST /api/students returns 400 on invalid input", async () => {
    const res = await fetch(`${baseUrl}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "A" }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.ok(Array.isArray(body.errors) && body.errors.length > 0);
  });

  await t.test("GET /api/students retrieves and filters students", async () => {
    const res = await fetch(`${baseUrl}/students?search=Saipavithran`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.count, 1);
    assert.equal(body.data[0].id, createdId);
  });

  await t.test("GET /api/students/:id retrieves single student", async () => {
    const res = await fetch(`${baseUrl}/students/${createdId}`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.fullName, "Saipavithran MD");
  });

  await t.test("PUT /api/students/:id updates student record", async () => {
    const res = await fetch(`${baseUrl}/students/${createdId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNumber: "CS2026101",
        fullName: "Saipavithran MD",
        email: "saipavithran@college.edu",
        phone: "9876543210",
        department: "Computer Science",
        semester: 7,
        cgpa: 9.12,
        status: "Graduating",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.semester, 7);
    assert.equal(body.data.cgpa, 9.12);
    assert.equal(body.data.status, "Graduating");
  });

  await t.test("DELETE /api/students/:id deletes student and subsequent GET returns 404", async () => {
    const delRes = await fetch(`${baseUrl}/students/${createdId}`, {
      method: "DELETE",
    });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/students/${createdId}`);
    assert.equal(getRes.status, 404);
  });

  await t.test("POST /api/students returns 400 for malformed JSON", async () => {
    const res = await fetch(`${baseUrl}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(res.status, 400);
  });

  await t.test("Unknown route returns 404 JSON error", async () => {
    const res = await fetch(`${baseUrl}/unknown-route`);
    assert.equal(res.status, 404);
  });
});
