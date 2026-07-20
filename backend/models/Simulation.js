import mongoose from 'mongoose';

const simulationSchema = new mongoose.Schema({
  negocioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  productoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productoNombre: { type: String, required: true },
  parametros: {
    incrementoDemanda: { type: Number, default: 0 },
    diasRetraso: { type: Number, default: 0 },
    cantidadReponer: { type: Number, default: 0 },
  },
  resultadoMonteCarlo: [{ dia: Number, probabilidad: Number }],
  resultadoMarkov: {
    matrizTransicion: [[Number]],
    probabilidadesPorDia: [{ dia: Number, normal: Number, bajo: Number, agotado: Number }],
  },
  recomendacion: { type: String },
}, { timestamps: true });

export default mongoose.model('Simulation', simulationSchema);
