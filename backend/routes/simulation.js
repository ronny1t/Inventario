import express from 'express';
import Product from '../models/Product.js';
import Movement from '../models/Movement.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Función para calcular estadísticas básicas
function calcularEstadisticas(datos) {
  if (datos.length === 0) return { promedio: 0, desviacion: 0 };
  
  const suma = datos.reduce((acc, val) => acc + val, 0);
  const promedio = suma / datos.length;
  
  const varianza = datos.reduce((acc, val) => acc + Math.pow(val - promedio, 2), 0) / datos.length;
  const desviacion = Math.sqrt(varianza);
  
  return { promedio, desviacion };
}

// Simulación Monte Carlo
function simularMonteCarlo(ventasDiarias, stockInicial, diasSimulacion = 30, escenarios = 10000) {
  const { promedio, desviacion } = calcularEstadisticas(ventasDiarias);
  
  // Si no hay datos de ventas, asumimos una venta diaria mínima
  const ventaDiariaPromedio = promedio > 0 ? promedio : 1;
  const ventaDiariaDesviacion = desviacion > 0 ? desviacion : 0.5;
  
  const resultados = [];
  
  for (let e = 0; e < escenarios; e++) {
    let stockActual = stockInicial;
    let diaAgotamiento = diasSimulacion + 1; // Si no se agota, es mayor al período
    
    for (let dia = 1; dia <= diasSimulacion; dia++) {
      // Generar venta aleatoria del día (distribución normal, no negativa)
      let ventaDia = Math.max(0, 
        ventaDiariaPromedio + 
        (Math.random() * 2 - 1) * ventaDiariaDesviacion * 2 // Aproximación simple de normal
      );
      
      stockActual -= ventaDia;
      
      if (stockActual <= 0 && diaAgotamiento > diasSimulacion) {
        diaAgotamiento = dia;
        break;
      }
    }
    
    resultados.push(diaAgotamiento);
  }
  
  // Calcular probabilidad de agotarse para cada día
  const probabilidades = [];
  for (let dia = 1; dia <= diasSimulacion; dia++) {
    const vecesAgotado = resultados.filter(d => d <= dia).length;
    probabilidades.push((vecesAgotado / escenarios) * 100);
  }
  
  return probabilidades;
}

// Simulación Cadenas de Markov
function simularMarkov(ventasDiarias, stockInicial, stockMinimo, diasSimulacion = 30) {
  // Definir estados: 0 = normal (stock > stockMinimo), 1 = bajo (0 < stock <= stockMinimo), 2 = agotado (stock = 0)
  const estados = [0, 1, 2];
  
  // Calcular matriz de transición basada en historial
  // Para simplificar, vamos a estimar transiciones basadas en variación de stock
  const transiciones = {
    '0->0': 0, '0->1': 0, '0->2': 0,
    '1->0': 0, '1->1': 0, '1->2': 0,
    '2->0': 0, '2->1': 0, '2->2': 0
  };
  
  // Simular historial de estados basado en ventas
  let stockSimulado = stockInicial;
  let estadoAnterior = stockSimulado > stockMinimo ? 0 : stockSimulado > 0 ? 1 : 2;
  
  for (const ventaDia of ventasDiarias) {
    stockSimulado = Math.max(0, stockSimulado - ventaDia);
    let estadoActual = stockSimulado > stockMinimo ? 0 : stockSimulado > 0 ? 1 : 2;
    
    // Contar transición
    const clave = `${estadoAnterior}->${estadoActual}`;
    if (transiciones[clave] !== undefined) {
      transiciones[clave]++;
    }
    
    estadoAnterior = estadoActual;
  }
  
  // Convertir conteos a probabilidades
  const matriz = Array(3).fill().map(() => Array(3).fill(0));
  
  for (let i = 0; i < 3; i++) {
    const totalSalidas = 
      transiciones[`${i}->0`] + 
      transiciones[`${i}->1`] + 
      transiciones[`${i}->2`];
    
    if (totalSalidas > 0) {
      matriz[i][0] = transiciones[`${i}->0`] / totalSalidas;
      matriz[i][1] = transiciones[`${i}->1`] / totalSalidas;
      matriz[i][2] = transiciones[`${i}->2`] / totalSalidas;
    } else {
      // Si no hay transiciones, mantener estado actual
      matriz[i][i] = 1;
    }
  }
  
  // Calcular probabilidades para cada día futuro
  const probabilidadesEstados = Array(3).fill().map(() => Array(diasSimulacion + 1).fill(0));
  
  // Estado inicial basado en stock actual
  let estadoInicial = stockInicial > stockMinimo ? 0 : stockInicial > 0 ? 1 : 2;
  probabilidadesEstados[estadoInicial][0] = 1;
  
  // Calcular probabilidades para cada día
  for (let dia = 1; dia <= diasSimulacion; dia++) {
    for (let estadoActual = 0; estadoActual < 3; estadoActual++) {
      probabilidadesEstados[estadoActual][dia] = 
        probabilidadesEstados[0][dia-1] * matriz[0][estadoActual] +
        probabilidadesEstados[1][dia-1] * matriz[1][estadoActual] +
        probabilidadesEstados[2][dia-1] * matriz[2][estadoActual];
    }
  }
  
  // Devolver probabilidades para cada día (índice 0 es día actual)
  const probabilidadesPorDia = [];
  for (let dia = 1; dia <= diasSimulacion; dia++) {
    probabilidadesPorDia.push({
      dia,
      normal: probabilidadesEstados[0][dia] * 100,
      bajo: probabilidadesEstados[1][dia] * 100,
      agotado: probabilidadesEstados[2][dia] * 100
    });
  }
  
  return {
    matrizTransicion: matriz,
    probabilidadesPorDia
  };
}

router.post('/', auth, async (req, res) => {
  try {
    const { productoId, incrementoDemanda = 0, diasRetraso = 0, cantidadReponer = 0 } = req.body;
    
    // Verificar que el producto pertenece al negocio del usuario
    const producto = await Product.findById(productoId);
    if (!producto) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    
    if (producto.business.toString() !== req.user.business.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    
    // Obtener historial de movimientos de salida (ventas) para este producto
    const movimientosSalida = await Movement.find({
      negocioId: req.user.business,
      productoId: productoId,
      tipo: 'salida'
    }).sort({ fecha: 1 }); // Ordenados por fecha ascendente
    
    // Convertir a ventas diarias (simplificación: asumimos que cada movimiento es de un día diferente)
    // En una implementación real, agruparíamos por fecha
    const ventasDiarias = movimientosSalida.map(m => m.cantidad);
    
    // Si no hay historial, usar valores por defecto basados en stock
    const ventasHistoricas = ventasDiarias.length > 0 ? ventasDiarias : [Math.max(1, producto.stock / 30)];
    
    // Aplicar incremento de demanda
    const ventasConIncremento = ventasHistoricas.map(v => v * (1 + incrementoDemanda / 100));
    
    // Simulación Monte Carlo
    const probabilidadesMonteCarlo = simularMonteCarlo(
      ventasConIncremento, 
      producto.stock, 
      30, 
      10000
    );
    
    // Simulación Cadenas de Markov
    const resultadoMarkov = simularMarkov(
      ventasConIncremento, 
      producto.stock, 
      producto.stockMinimo, 
      30
    );
    
    // Calcular recomendación basada en Monte Carlo
    let diaRecomendado = 30;
    let probabilidadSemana = probabilidadesMonteCarlo[6] || 0; // Día 7 (índice 6)
    
    for (let dia = 0; dia < 30; dia++) {
      if (probabilidadesMonteCarlo[dia] >= 50) { // 50% probabilidad de agotarse
        diaRecomendado = dia + 1;
        break;
      }
    }
    
    res.json({
      producto: {
        id: producto._id,
        name: producto.name,
        codigoSKU: producto.codigoSKU,
        stockActual: producto.stock,
        stockMinimo: producto.stockMinimo
      },
      parametros: {
        incrementoDemanda,
        diasRetraso,
        cantidadReponer
      },
      montecarlo: {
        probabilidadesPorDia: probabilidadesMonteCarlo.map((prob, indice) => ({
          dia: indice + 1,
          probabilidad: prob
        }))
      },
      markov: {
        matrizTransicion: resultadoMarkov.matrizTransicion,
        probabilidadesPorDia: resultadoMarkov.probabilidadesPorDia
      },
      recomendacion: {
        diaRecomendado,
        probabilidadSemana: Math.round(probabilidadSemana * 10) / 10,
        texto: `Basado en su historial, se recomienda reponer antes del día ${diaRecomendado}. Probabilidad de agotarse esta semana: ${Math.round(probabilidadSemana * 10) / 10}%.`
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

export default router;