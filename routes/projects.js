// routes/projects.js
import { Router } from 'express';
import {
  listProjects,
  createProject,
  updateProject,
  deleteProject
} from '../controllers/projectsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listProjects);
router.post('/', authenticate, createProject);
router.put('/:id', authenticate, updateProject);
router.delete('/:id', authenticate, deleteProject);

export default router;
