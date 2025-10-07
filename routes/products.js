// routes/products.js
import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listProducts);
router.get('/:id', authenticate, getProduct);
router.post('/', authenticate, authorizeRoles('Administrador', 'Empleado'), createProduct);
router.put('/:id', authenticate, authorizeRoles('Administrador', 'Empleado'), updateProduct);
router.delete('/:id', authenticate, authorizeRoles('Administrador', 'Empleado'), deleteProduct);

export default router;
