import Product from '../models/Product.js';
import Movement from '../models/Movement.js';
import { cloudinary } from '../config/cloudinary.js';

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ business: req.user.business })
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden crear productos' });
    }
    const { name, codigoSKU, descripcion, price, precioCosto, stock, stockMinimo, category, proveedor, ubicacion } = req.body;

    const initialStock = Number(stock) || 0;

    const product = await Product.create({
      name,
      codigoSKU,
      descripcion,
      precio: price,
      precioCosto,
      stock: initialStock,
      stockMinimo,
      category,
      proveedor,
      ubicacion,
      business: req.user.business,
      createdBy: req.user._id,
    });

    if (initialStock > 0) {
      await Movement.create({
        negocioId: req.user.business,
        productoId: product._id,
        tipo: 'entrada',
        cantidad: initialStock,
        nota: 'Stock inicial al crear producto',
      });
    }

    res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'El código SKU ya existe en este negocio' });
    }
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden editar productos' });
    }
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    if (product.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const { name, codigoSKU, descripcion, price, precioCosto, stock, stockMinimo, category, proveedor, ubicacion } = req.body;
    const oldStock = product.stock;
    const newStock = stock !== undefined ? Number(stock) : oldStock;

    product.name = name || product.name;
    product.codigoSKU = codigoSKU || product.codigoSKU;
    product.descripcion = descripcion ?? product.descripcion;
    product.precio = price ?? product.precio;
    product.precioCosto = precioCosto ?? product.precioCosto;
    product.stock = newStock;
    product.stockMinimo = stockMinimo ?? product.stockMinimo;
    product.category = category ?? product.category;
    product.proveedor = proveedor ?? product.proveedor;
    product.ubicacion = ubicacion ?? product.ubicacion;

    const updated = await product.save();

    if (stock !== undefined && newStock !== oldStock) {
      const diff = newStock - oldStock;
      await Movement.create({
        negocioId: req.user.business,
        productoId: product._id,
        tipo: diff > 0 ? 'entrada' : 'salida',
        cantidad: Math.abs(diff),
        nota: `Ajuste desde edición de producto (${oldStock} → ${newStock})`,
      });
    }

    res.json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'El código SKU ya existe en este negocio' });
    }
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden eliminar productos' });
    }
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    if (product.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    if (product.imagenPublicId) {
      await cloudinary.uploader.destroy(product.imagenPublicId).catch(() => {});
    }

    await product.deleteOne();
    res.json({ message: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const uploadImage = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    if (product.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    if (!req.file) return res.status(400).json({ message: 'No se envió ninguna imagen' });

    if (product.imagenPublicId) {
      await cloudinary.uploader.destroy(product.imagenPublicId).catch(() => {});
    }

    product.imagen = req.file.path;
    product.imagenPublicId = req.file.filename;
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Error al subir imagen', error: error.message });
  }
};

export const deleteImage = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    if (product.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    if (product.imagenPublicId) {
      await cloudinary.uploader.destroy(product.imagenPublicId);
    }

    product.imagen = '';
    product.imagenPublicId = '';
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar imagen', error: error.message });
  }
};
