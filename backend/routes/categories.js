import express from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import protect from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

router.get('/', protect, checkRole('admin'), getCategories);
router.post('/', protect, checkRole('admin'), createCategory);
router.put('/:id', protect, checkRole('admin'), updateCategory);
router.delete('/:id', protect, checkRole('admin'), deleteCategory);

export default router;