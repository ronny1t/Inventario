import express from 'express';
import Movement from '../models/Movement.js';
import Product from '../models/Product.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Registrar un nuevo movimiento
router.post('/', auth, async (req, res) => {
  try {
    const { productoId, tipo, cantidad, nota } = req.body;
    
    // Validar tipo de movimiento
    if (!['entrada', 'salida', 'ajuste'].includes(tipo)) {
      return res.status(400).json({ message: 'Tipo de movimiento inválido' });
    }
    
    // Validar cantidad positiva
    if (cantidad < 0) {
      return res.status(400).json({ message: 'La cantidad no puede ser negativa' });
    }
    
    // Verificar que el producto pertenece al negocio del usuario
    const producto = await Product.findById(productoId);
    if (!producto) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    
    if (producto.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    
    let nuevoStock = producto.stock;
    
    // Validar según el tipo de movimiento
    if (tipo === 'salida') {
      if (cantidad === 0) {
        return res.status(400).json({ message: 'La cantidad de salida debe ser mayor a 0' });
      }
      if (cantidad > producto.stock) {
        return res.status(400).json({ message: 'Stock insuficiente' });
      }
      nuevoStock = producto.stock - cantidad;
    } else if (tipo === 'entrada') {
      if (cantidad === 0) {
        return res.status(400).json({ message: 'La cantidad de entrada debe ser mayor a 0' });
      }
      nuevoStock = producto.stock + cantidad;
    } else if (tipo === 'ajuste') {
      nuevoStock = cantidad; // Establecer directamente el valor
    }
    
    // Crear el movimiento
    const movement = await Movement.create({
      negocioId: req.user.business,
      productoId,
      tipo,
      cantidad,
      nota,
    });
    
    // Actualizar el stock del producto
    producto.stock = nuevoStock;
    await producto.save();
    
    res.status(201).json(movement);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

// Listar movimientos del negocio con filtros opcionales
router.get('/', auth, async (req, res) => {
  try {
    const { productoId, tipo } = req.query;
    
    // Construir filtro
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