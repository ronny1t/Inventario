import express from 'express';
import Product from '../models/Product.js';
import Movement from '../models/Movement.js';
import Simulation from '../models/Simulation.js';
import auth from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

function calcularEstadisticas(datos) {
  if (datos.length === 0) return { promedio: 0, desviacion: 0 };
  const suma = datos.reduce((acc, val) => acc + val, 0);
  const promedio = suma / datos.length;
  const varianza = datos.reduce((acc, val) => acc + Math.pow(val - promedio, 2), 0) / datos.length;
  const desviacion = Math.sqrt(varianza);
  return { promedio, desviacion };
}

function simularMonteCarlo(ventasDiarias, stockInicial, diasSimulacion = 30, escenarios = 10000) {
  const { promedio, desviacion } = calcularEstadisticas(ventasDiarias);
  const ventaDiariaPromedio = promedio > 0 ? promedio : 1;
  const ventaDiariaDesviacion = desviacion > 0 ? desviacion : 0.5;
  const resultados = [];

  for (let e = 0; e < escenarios; e++) {
    let stockActual = stockInicial;
    let diaAgotamiento = diasSimulacion + 1;

    for (let dia = 1; dia <= diasSimulacion; dia++) {
      let ventaDia = Math.max(0,
        ventaDiariaPromedio +
        (Math.random() * 2 - 1) * ventaDiariaDesviacion * 2
      );
      stockActual -= ventaDia;
      if (stockActual <= 0 && diaAgotamiento > diasSimulacion) {
        diaAgotamiento = dia;
        break;
      }
    }
    resultados.push(diaAgotamiento);
  }

  const probabilidades = [];
  for (let dia = 1; dia <= diasSimulacion; dia++) {
    const vecesAgotado = resultados.filter(d => d <= dia).length;
    probabilidades.push((vecesAgotado / escenarios) * 100);
  }
  return probabilidades;
}

function simularMarkov(ventasDiarias, stockInicial, stockMinimo, diasSimulacion = 30) {
  const transiciones = {
    '0->0': 0, '0->1': 0, '0->2': 0,
    '1->0': 0, '1->1': 0, '1->2': 0,
    '2->0': 0, '2->1': 0, '2->2': 0
  };

  let stockSimulado = stockInicial;
  let estadoAnterior = stockSimulado > stockMinimo ? 0 : stockSimulado > 0 ? 1 : 2;

  for (const ventaDia of ventasDiarias) {
    stockSimulado = Math.max(0, stockSimulado - ventaDia);
    let estadoActual = stockSimulado > stockMinimo ? 0 : stockSimulado > 0 ? 1 : 2;
    const clave = `${estadoAnterior}->${estadoActual}`;
    if (transiciones[clave] !== undefined) transiciones[clave]++;
    estadoAnterior = estadoActual;
  }

  const matriz = Array(3).fill().map(() => Array(3).fill(0));
  for (let i = 0; i < 3; i++) {
    const totalSalidas = transiciones[`${i}->0`] + transiciones[`${i}->1`] + transiciones[`${i}->2`];
    if (totalSalidas > 0) {
      matriz[i][0] = transiciones[`${i}->0`] / totalSalidas;
      matriz[i][1] = transiciones[`${i}->1`] / totalSalidas;
      matriz[i][2] = transiciones[`${i}->2`] / totalSalidas;
    } else {
      matriz[i][i] = 1;
    }
  }

  const probabilidadesEstados = Array(3).fill().map(() => Array(diasSimulacion + 1).fill(0));
  let estadoInicial = stockInicial > stockMinimo ? 0 : stockInicial > 0 ? 1 : 2;
  probabilidadesEstados[estadoInicial][0] = 1;

  for (let dia = 1; dia <= diasSimulacion; dia++) {
    for (let estadoActual = 0; estadoActual < 3; estadoActual++) {
      probabilidadesEstados[estadoActual][dia] =
        probabilidadesEstados[0][dia - 1] * matriz[0][estadoActual] +
        probabilidadesEstados[1][dia - 1] * matriz[1][estadoActual] +
        probabilidadesEstados[2][dia - 1] * matriz[2][estadoActual];
    }
  }

  const probabilidadesPorDia = [];
  for (let dia = 1; dia <= diasSimulacion; dia++) {
    probabilidadesPorDia.push({
      dia,
      normal: probabilidadesEstados[0][dia] * 100,
      bajo: probabilidadesEstados[1][dia] * 100,
      agotado: probabilidadesEstados[2][dia] * 100
    });
  }

  return { matrizTransicion: matriz, probabilidadesPorDia };
}

router.post('/', auth, checkRole('admin'), async (req, res) => {
  try {
    const { productoId, incrementoDemanda = 0, diasRetraso = 0, cantidadReponer = 0 } = req.body;

    const producto = await Product.findById(productoId);
    if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
    if (producto.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const movimientosSalida = await Movement.find({
      negocioId: req.user.business, productoId, tipo: 'salida'
    }).sort({ fecha: 1 });

    const ventasDiarias = movimientosSalida.map(m => m.cantidad);
    const ventasHistoricas = ventasDiarias.length > 0 ? ventasDiarias : [Math.max(1, producto.stock / 30)];
    const ventasConIncremento = ventasHistoricas.map(v => v * (1 + incrementoDemanda / 100));

    const probabilidadesMonteCarlo = simularMonteCarlo(ventasConIncremento, producto.stock, 30, 10000);
    const resultadoMarkov = simularMarkov(ventasConIncremento, producto.stock, producto.stockMinimo, 30);

    let diaRecomendado = 30;
    let probabilidadSemana = probabilidadesMonteCarlo[6] || 0;

    for (let dia = 0; dia < 30; dia++) {
      if (probabilidadesMonteCarlo[dia] >= 50) {
        diaRecomendado = dia + 1;
        break;
      }
    }

    const resultadoMonteCarlo = probabilidadesMonteCarlo.map((prob, indice) => ({ dia: indice + 1, probabilidad: prob }));
    const recomendacionTexto = `Basado en su historial, se recomienda reponer antes del día ${diaRecomendado}. Probabilidad de agotarse esta semana: ${Math.round(probabilidadSemana * 10) / 10}%.`;

    const simulation = await Simulation.create({
      negocioId: req.user.business,
      productoId: producto._id,
      productoNombre: producto.name,
      parametros: { incrementoDemanda, diasRetraso, cantidadReponer },
      resultadoMonteCarlo,
      resultadoMarkov: { matrizTransicion: resultadoMarkov.matrizTransicion, probabilidadesPorDia: resultadoMarkov.probabilidadesPorDia },
      recomendacion: recomendacionTexto,
    });

    res.json({
      _id: simulation._id,
      producto: { id: producto._id, name: producto.name, codigoSKU: producto.codigoSKU, stockActual: producto.stock, stockMinimo: producto.stockMinimo },
      parametros: { incrementoDemanda, diasRetraso, cantidadReponer },
      montecarlo: { probabilidadesPorDia: resultadoMonteCarlo },
      markov: { matrizTransicion: resultadoMarkov.matrizTransicion, probabilidadesPorDia: resultadoMarkov.probabilidadesPorDia },
      recomendacion: { diaRecomendado, probabilidadSemana: Math.round(probabilidadSemana * 10) / 10, texto: recomendacionTexto },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

router.get('/history', auth, checkRole('admin'), async (req, res) => {
  try {
    const simulations = await Simulation.find({ negocioId: req.user.business })
      .populate('productoId', 'name codigoSKU')
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(simulations);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

router.delete('/:id', auth, checkRole('admin'), async (req, res) => {
  try {
    const sim = await Simulation.findById(req.params.id);
    if (!sim) return res.status(404).json({ message: 'Simulación no encontrada' });
    if (sim.negocioId.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    await sim.deleteOne();
    res.json({ message: 'Simulación eliminada' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

export default router;
