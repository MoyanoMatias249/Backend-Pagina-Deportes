// routes/inventory.js
import { Router } from 'express';
import { listMovements, getStock } from '../controllers/inventoryController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/movements', authenticate, listMovements);
router.get('/stock/:id', authenticate, getStock);

export default router;
