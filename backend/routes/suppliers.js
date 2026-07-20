import express from 'express';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../controllers/supplierController.js';
import protect from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

router.get('/', protect, checkRole('admin'), getSuppliers);
router.post('/', protect, checkRole('admin'), createSupplier);
router.put('/:id', protect, checkRole('admin'), updateSupplier);
router.delete('/:id', protect, checkRole('admin'), deleteSupplier);

export default router;