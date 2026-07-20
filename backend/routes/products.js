import express from 'express';
import { getProducts, createProduct, updateProduct, deleteProduct, uploadImage, deleteImage } from '../controllers/productController.js';
import protect from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', protect, checkRole('admin', 'employee'), getProducts);
router.post('/', protect, checkRole('admin'), createProduct);
router.put('/:id', protect, checkRole('admin'), updateProduct);
router.delete('/:id', protect, checkRole('admin'), deleteProduct);
router.post('/:id/imagen', protect, checkRole('admin'), (req, res, next) => {
  upload.single('imagen')(req, res, (err) => {
    if (err) {
      console.error('Error multer:', err);
      return res.status(400).json({ message: err.message || 'Error al subir imagen' });
    }
    next();
  });
}, uploadImage);
router.delete('/:id/imagen', protect, checkRole('admin'), deleteImage);

export default router;