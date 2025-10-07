// routes/users.js
import { Router } from "express";
import {
  getUsers,
  createUser,
  updateUserRole,
  deleteUser,
} from "../controllers/usersController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, authorizeRoles("Administrador"), getUsers);
router.post("/", authenticate, authorizeRoles("Administrador"), createUser);
router.put("/:id", authenticate, authorizeRoles("Administrador"), updateUserRole);
router.delete("/:id", authenticate, authorizeRoles("Administrador"), deleteUser);

export default router;
