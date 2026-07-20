import express from 'express';
import { createBusiness, getBusiness, updateBusiness } from '../controllers/businessController.js';
import protect from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

router.post('/', protect, checkRole('admin'), createBusiness);
router.get('/', protect, checkRole('admin', 'employee'), getBusiness);
router.put('/', protect, checkRole('admin'), updateBusiness);

export default router;