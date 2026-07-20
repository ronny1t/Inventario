import express from 'express';
import { getSales, createSale, getSale } from '../controllers/saleController.js';
import protect from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

router.get('/', protect, checkRole('admin', 'employee'), getSales);
router.post('/', protect, checkRole('admin', 'employee'), createSale);
router.get('/:id', protect, checkRole('admin', 'employee'), getSale);

export default router;