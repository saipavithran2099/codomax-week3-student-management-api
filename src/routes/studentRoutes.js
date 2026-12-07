import { Router } from "express";
import { createStudentController } from "../controllers/studentController.js";

export function createStudentRouter(repository) {
  const router = Router();
  const controller = createStudentController(repository);

  router.post("/", controller.registerStudent);
  router.get("/", controller.getAllStudents);
  router.get("/:id", controller.getStudentById);
  router.put("/:id", controller.updateStudent);
  router.delete("/:id", controller.deleteStudent);

  return router;
}
