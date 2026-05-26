import express from 'express';
import { getSales, createSale, getSale } from '../controllers/saleController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getSales);
router.post('/', protect, createSale);
router.get('/:id', protect, getSale);

export default router;