// routes/sales.js
import { Router } from "express";
import { listSales, createSale, getClientSales } from "../controllers/salesController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, authorizeRoles("Administrador", "Empleado"), listSales);
router.post("/", authenticate, authorizeRoles("Administrador", "Empleado", "Cliente"), createSale);
router.get("/client", authenticate, authorizeRoles("Cliente"), getClientSales);

export default router;
