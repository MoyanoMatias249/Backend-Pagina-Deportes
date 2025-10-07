// routes/clients.js
import { Router } from 'express';
import {
  listClients,
  createClient,
  getClient,
  updateClient,
  deleteClient
} from '../controllers/clientsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listClients);
router.post('/', authenticate, createClient);
router.get('/:id', authenticate, getClient);
router.put('/:id', authenticate, updateClient);
router.delete('/:id', authenticate, deleteClient);

export default router;
