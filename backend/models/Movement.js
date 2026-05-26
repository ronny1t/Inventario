import mongoose from 'mongoose';

const movementSchema = new mongoose.Schema({
  negocioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true,
  },
  productoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  tipo: {
    type: String,
    enum: ['entrada', 'salida', 'ajuste'],
    required: true,
  },
  cantidad: {
    type: Number,
    required: true,
  },
  nota: {
    type: String,
    trim: true,
  },
  fecha: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

export default mongoose.model('Movement', movementSchema);