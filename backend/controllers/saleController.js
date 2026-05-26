import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import Movement from '../models/Movement.js';

export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find({ business: req.user.business })
      .populate('items.product', 'name codigoSKU precio')
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const createSale = async (req, res) => {
  try {
    const { customerName, items, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Debe incluir al menos un producto' });
    }

    let total = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Producto ${item.product} no encontrado` });
      if (product.business.toString() !== req.user.business.toString()) return res.status(403).json({ message: 'No autorizado' });
      if (item.quantity > product.stock) return res.status(400).json({ message: `Stock insuficiente para ${product.name}` });

      const itemPrice = item.price || product.precio;
      total += itemPrice * item.quantity;

      saleItems.push({
        product: product._id,
        quantity: item.quantity,
        price: itemPrice,
      });

      product.stock -= item.quantity;
      await product.save();

      await Movement.create({
        negocioId: req.user.business,
        productoId: product._id,
        tipo: 'salida',
        cantidad: item.quantity,
        nota: `Venta - ${customerName || 'Cliente'}`
      });
    }

    const sale = await Sale.create({
      customerName,
      items: saleItems,
      total,
      paymentMethod: paymentMethod || 'efectivo',
      createdBy: req.user._id,
      business: req.user.business,
    });

    const populated = await Sale.findById(sale._id).populate('items.product', 'name codigoSKU precio');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('items.product', 'name codigoSKU precio');
    if (!sale) return res.status(404).json({ message: 'Venta no encontrada' });
    if (sale.business.toString() !== req.user.business.toString()) return res.status(403).json({ message: 'No autorizado' });
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};