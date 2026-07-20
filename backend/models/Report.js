import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  negocioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  tipo: { type: String, enum: ['inventario'], default: 'inventario' },
  nombre: { type: String, required: true },
  resumen: {
    totalProductos: Number,
    valorInventario: Number,
    valorCosto: Number,
    gananciaPotencial: Number,
    productosAgotados: Number,
    productosStockBajo: Number,
    totalCategorias: Number,
    totalProveedores: Number,
  },
  productos: [{
    name: String,
    codigoSKU: String,
    category: String,
    proveedor: String,
    stock: Number,
    stockMinimo: Number,
    precio: Number,
    precioCosto: Number,
    ubicacion: String,
  }],
  categorias: [{ name: String, cantidad: Number, valor: Number }],
}, { timestamps: true });

export default mongoose.model('Report', reportSchema);
