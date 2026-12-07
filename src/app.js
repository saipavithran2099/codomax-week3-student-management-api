import express from "express";
import cors from "cors";
import { createStudentRouter } from "./routes/studentRoutes.js";
import { mysqlStudentRepository } from "./repositories/studentRepository.js";

/**
 * Builds the Express application with configurable repository for testability.
 */
export function createApp(repository = mysqlStudentRepository) {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "*",
    })
  );
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      service: "Codomax Week 3 — Student Management REST API",
      endpoints: {
        health: "GET /api/health",
        listStudents: "GET /api/students",
        getStudent: "GET /api/students/:id",
        registerStudent: "POST /api/students",
        updateStudent: "PUT /api/students/:id",
        deleteStudent: "DELETE /api/students/:id",
      },
    });
  });

  app.get("/api/health", async (_req, res) => {
    try {
      await repository.ping();
      return res.status(200).json({
        success: true,
        status: "healthy",
        database: "connected",
      });
    } catch (error) {
      return res.status(503).json({
        success: false,
        status: "degraded",
        database: "disconnected",
        error: error.message,
      });
    }
  });

  app.use("/api/students", createStudentRouter(repository));

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: "API route not found.",
    });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        success: false,
        message: "Malformed JSON payload in request body.",
      });
    }
    console.error("Unhandled server error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  });

  return app;
}
