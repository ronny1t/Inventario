import express from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Supplier from '../models/Supplier.js';
import Report from '../models/Report.js';
import auth from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

router.post('/generate', auth, checkRole('admin'), async (req, res) => {
  try {
    const products = await Product.find({ business: req.user.business }).lean();
    const categories = await Category.find({ business: req.user.business }).lean();
    const suppliers = await Supplier.find({ business: req.user.business }).lean();

    const totalProductos = products.length;
    const valorInventario = products.reduce((s, p) => s + (p.stock * p.precio || 0), 0);
    const valorCosto = products.reduce((s, p) => s + (p.stock * p.precioCosto || 0), 0);
    const productosAgotados = products.filter(p => p.stock === 0).length;
    const productosStockBajo = products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo).length;

    const catMap = {};
    products.forEach(p => {
      const c = p.category || 'Sin categoría';
      if (!catMap[c]) catMap[c] = { name: c, cantidad: 0, valor: 0 };
      catMap[c].cantidad++;
      catMap[c].valor += p.stock * (p.precio || 0);
    });

    const report = await Report.create({
      negocioId: req.user.business,
      nombre: `Inventario - ${new Date().toLocaleDateString('es')}`,
      resumen: {
        totalProductos,
        valorInventario: Math.round(valorInventario * 100) / 100,
        valorCosto: Math.round(valorCosto * 100) / 100,
        gananciaPotencial: Math.round((valorInventario - valorCosto) * 100) / 100,
        productosAgotados,
        productosStockBajo,
        totalCategorias: categories.length,
        totalProveedores: suppliers.length,
      },
      productos: products.map(p => ({
        name: p.name,
        codigoSKU: p.codigoSKU,
        category: p.category || 'Sin categoría',
        proveedor: p.proveedor || 'Sin proveedor',
        stock: p.stock,
        stockMinimo: p.stockMinimo,
        precio: p.precio,
        precioCosto: p.precioCosto,
        ubicacion: p.ubicacion || '—',
      })),
      categorias: Object.values(catMap),
    });

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte', error: error.message });
  }
});

router.get('/history', auth, checkRole('admin'), async (req, res) => {
  try {
    const reports = await Report.find({ negocioId: req.user.business })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

router.get('/:id', auth, checkRole('admin'), async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Reporte no encontrado' });
    if (report.negocioId.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

router.delete('/:id', auth, checkRole('admin'), async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Reporte no encontrado' });
    if (report.negocioId.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    await report.deleteOne();
    res.json({ message: 'Reporte eliminado' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

export default router;
