import express from 'express';
import Movement from '../models/Movement.js';
import Product from '../models/Product.js';
import auth from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

// Registrar un nuevo movimiento
router.post('/', auth, checkRole('admin', 'employee'), async (req, res) => {
  try {
    const { productoId, tipo, nota } = req.body;
    const cantidad = Number(req.body.cantidad);

    if (!['entrada', 'salida', 'ajuste'].includes(tipo)) {
      return res.status(400).json({ message: 'Tipo de movimiento inválido' });
    }

    if (isNaN(cantidad) || cantidad < 0) {
      return res.status(400).json({ message: 'La cantidad no puede ser negativa' });
    }

    if (cantidad === 0 && tipo !== 'ajuste') {
      return res.status(400).json({ message: 'La cantidad debe ser mayor a 0' });
    }

    const producto = await Product.findById(productoId);
    if (!producto) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    if (producto.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    let nuevoStock = producto.stock;

    if (tipo === 'salida') {
      if (cantidad > producto.stock) {
        return res.status(400).json({ message: 'Stock insuficiente' });
      }
      nuevoStock = producto.stock - cantidad;
    } else if (tipo === 'entrada') {
      nuevoStock = producto.stock + cantidad;
    } else if (tipo === 'ajuste') {
      nuevoStock = cantidad;
    }

    const movement = await Movement.create({
      negocioId: req.user.business,
      productoId,
      tipo,
      cantidad,
      nota,
    });

    producto.stock = nuevoStock;
    await producto.save();

    const populated = await Movement.findById(movement._id).populate('productoId', 'name codigoSKU');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

// Listar movimientos del negocio con filtros opcionales
router.get('/', auth, checkRole('admin', 'employee'), async (req, res) => {
  try {
    const { productoId, tipo } = req.query;

    const filter = { negocioId: req.user.business };
    if (productoId) filter.productoId = productoId;
    if (tipo) filter.tipo = tipo;

    const movements = await Movement.find(filter)
      .populate('productoId', 'name codigoSKU')
      .sort({ fecha: -1 });

    res.json(movements);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

export default router;