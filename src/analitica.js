// Indicadores básicos de Café Origen, calculados con ciclos for...of.
// Ninguna función usa variables globales: todo llega por parámetro.

// Valor de una línea de venta: cantidad × precio unitario.
function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

// Patrón ACUMULADOR: suma el valor de todas las ventas.
// Arreglo vacío -> 0
function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    total += valorVenta(venta);
  }
  return total;
}

// Patrón ACUMULADOR: suma las unidades vendidas.
// Arreglo vacío -> 0
function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades += venta.cantidad;
  }
  return unidades;
}

// Patrón MÁXIMO: devuelve el registro completo con mayor valor.
// Arreglo vacío -> null (no existe una "venta mayor" que devolver).
// En caso de empate se conserva la primera (por eso se usa > y no >=).
function ventaMayor(ventas) {
  let mayor = null;
  for (const venta of ventas) {
    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
      mayor = venta;
    }
  }
  return mayor;
}

// Patrones ACUMULADOR + CONTADOR: total / número de ventas válidas (cantidad > 0).
// Sin ventas válidas (arreglo vacío o solo cantidades 0) -> 0, para evitar 0/0 = NaN.
function ticketPromedio(ventas) {
  let total = 0;
  let validas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      validas++;
    }
  }
  if (validas === 0) {
    return 0;
  }
  return total / validas;
}

// Patrón ACUMULADOR con condición: total vendido en una ciudad.
// La comparación ignora mayúsculas y espacios sobrantes.
// Arreglo vacío o ciudad sin ventas -> 0
function ventasPorCiudad(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();
  let total = 0;
  for (const venta of ventas) {
    if (venta.ciudad.trim().toLowerCase() === ciudadBuscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

// ---------------------------------------------------------------
// MiniReto 3: versiones con métodos de arreglo, agrupaciones y rankings
// ---------------------------------------------------------------

// Normaliza el nombre de una ciudad: sin espacios sobrantes y con la
// primera letra de cada palabra en mayúscula ("medellín " -> "Medellín").
function normalizarCiudad(ciudad) {
  return ciudad
    .trim()
    .toLowerCase()
    .split(" ")
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(" ");
}

// Versión con métodos de totalVendido.
// map transforma cada venta en su valor; reduce los acumula (inicio en 0).
function totalVendidoM(ventas) {
  return ventas
    .map((venta) => valorVenta(venta))
    .reduce((acumulado, valor) => acumulado + valor, 0);
}

// Versión con métodos de unidadesVendidas.
function unidadesVendidasM(ventas) {
  return ventas
    .map((venta) => venta.cantidad)
    .reduce((acumulado, cantidad) => acumulado + cantidad, 0);
}

// Versión con métodos de ventasPorCiudad.
// filter se queda con la ciudad buscada; map transforma a valor; reduce suma.
function ventasPorCiudadM(ventas, ciudad) {
  const ciudadBuscada = ciudad.trim().toLowerCase();
  return ventas
    .filter((venta) => venta.ciudad.trim().toLowerCase() === ciudadBuscada)
    .map((venta) => valorVenta(venta))
    .reduce((acumulado, valor) => acumulado + valor, 0);
}

// Agrupa por ciudad (nombre normalizado) y suma el valor vendido.
// Devuelve un objeto tipo diccionario: { Medellín: 356000, ... }
// Arreglo vacío -> {}
function totalPorCiudad(ventas) {
  return ventas.reduce((grupos, venta) => {
    const ciudad = normalizarCiudad(venta.ciudad);
    grupos[ciudad] = (grupos[ciudad] || 0) + valorVenta(venta);
    return grupos;
  }, {});
}

// Agrupa por producto y suma las unidades vendidas.
// Arreglo vacío -> {}
function unidadesPorProducto(ventas) {
  return ventas.reduce((grupos, venta) => {
    const producto = venta.producto.trim();
    grupos[producto] = (grupos[producto] || 0) + venta.cantidad;
    return grupos;
  }, {});
}

// Devuelve los k productos que más dinero generaron, de mayor a menor.
// Cada elemento tiene la forma { producto, valor }.
// k <= 0 o arreglo vacío -> []; si k supera la cantidad de productos, devuelve todos.
// No modifica el arreglo `ventas` ni ningún arreglo recibido.
function topProductosPorValor(ventas, k) {
  if (k <= 0) {
    return [];
  }

  const valorPorProducto = ventas.reduce((grupos, venta) => {
    const producto = venta.producto.trim();
    grupos[producto] = (grupos[producto] || 0) + valorVenta(venta);
    return grupos;
  }, {});

  const productos = Object.entries(valorPorProducto).map(([producto, valor]) => ({
    producto,
    valor,
  }));

  // [...productos] crea una copia: sort modifica el arreglo sobre el que se llama.
  return [...productos].sort((a, b) => b.valor - a.valor).slice(0, k);
}

// ---------------------------------------------------------------
// MiniReto 4: resumen de un día
// ---------------------------------------------------------------

// Devuelve el resumen de las ventas de una fecha (formato AAAA-MM-DD).
// Día sin ventas -> todo en 0 y ventaMayor en null (nunca NaN ni error).
// "ventasValidas" cuenta solo las ventas con cantidad > 0, igual que ticketPromedio.
function ventasDelDia(ventas, fecha) {
  const fechaBuscada = fecha.trim();
  const delDia = ventas.filter((venta) => venta.fecha.trim() === fechaBuscada);
  const validas = delDia.filter((venta) => venta.cantidad > 0);

  return {
    fecha: fechaBuscada,
    registros: delDia.length,
    ventasValidas: validas.length,
    unidades: unidadesVendidas(delDia),
    total: totalVendido(delDia),
    ticketPromedio: ticketPromedio(delDia),
    ventaMayor: ventaMayor(delDia),
  };
}

module.exports = {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  normalizarCiudad,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
};

// MiniReto 5: contador de operaciones

function totalVendidoInstrumentado(ventas, contador) {
  let total = 0;

  for (const venta of ventas) {
    contador.operaciones++;
    total += valorVenta(venta);
  }

  return total;
}

function ventaMayorInstrumentada(ventas, contador) {
  let mayor = null;

  for (const venta of ventas) {
    contador.operaciones++;

    if (mayor !== null) {
      contador.operaciones++;
    }

    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
      mayor = venta;
    }
  }

  return mayor;
}

function totalPorCiudadInstrumentado(ventas, contador) {
  const grupos = {};

  for (const venta of ventas) {
    contador.operaciones++;

    const ciudad = normalizarCiudad(venta.ciudad);

    grupos[ciudad] =
      (grupos[ciudad] || 0) + valorVenta(venta);
  }

  return grupos;
}

function primeraVenta(ventas, contador) {
  contador.operaciones++;
  return ventas[0] || null;
}

Object.assign(module.exports, {
  totalVendidoInstrumentado,
  ventaMayorInstrumentada,
  totalPorCiudadInstrumentado,
  primeraVenta
});

// MiniReto 6: clientes recurrentes por fuerza bruta

function clientesRecurrentes(ventas) {
  const recurrentes = [];

  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (
        ventas[i].cliente === ventas[j].cliente &&
        !recurrentes.includes(ventas[i].cliente)
      ) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }

  return recurrentes;
}

module.exports.clientesRecurrentes = clientesRecurrentes;

function totalCiudadCadena(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);

  return ventas
    .map(venta => ({
      ...venta,
      ciudad: normalizarCiudad(venta.ciudad)
    }))
    .filter(venta => venta.ciudad === buscada)
    .map(venta => valorVenta(venta))
    .reduce((total, valor) => total + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  let total = 0;

  for (const venta of ventas) {
    if (normalizarCiudad(venta.ciudad) === buscada) {
      total += valorVenta(venta);
    }
  }

  return total;
}

Object.assign(module.exports, {
  totalCiudadCadena,
  totalCiudadUnaPasada
});

function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    if (vistos.has(venta.cliente)) {
      recurrentes.add(venta.cliente);
    }

    vistos.add(venta.cliente);
  }

  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const compras = new Map();

  for (const venta of ventas) {
    compras.set(
      venta.cliente,
      (compras.get(venta.cliente) || 0) + 1
    );
  }

  return compras;
}

function clientesRecurrentesMap(ventas) {
  const recurrentes = [];

  for (const [cliente, cantidad] of comprasPorCliente(ventas)) {
    if (cantidad > 1) {
      recurrentes.push(cliente);
    }
  }

  return recurrentes;
}

Object.assign(module.exports, {
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap
});

function comboRegaloBruto(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i].producto, catalogo[j].producto];
      }
    }
  }

  return null;
}

function comboRegalo(catalogo, valor) {
  const vistos = new Map();

  for (const item of catalogo) {
    const complemento = valor - item.precio;

    if (vistos.has(complemento)) {
      return [
        vistos.get(complemento),
        item.producto
      ];
    }

    vistos.set(item.precio, item.producto);
  }

  return null;
}

function productoEstrellaPorCiudad(ventas) {
  const ciudades = new Map();

  for (const venta of ventas) {
    const ciudad = normalizarCiudad(venta.ciudad);
    const producto = venta.producto.trim();

    if (!ciudades.has(ciudad)) {
      ciudades.set(ciudad, new Map());
    }

    const productos = ciudades.get(ciudad);

    productos.set(
      producto,
      (productos.get(producto) || 0) + 1
    );
  }

  const resultado = {};

  for (const [ciudad, productos] of ciudades) {
    let estrella = null;
    let mayor = 0;

    for (const [producto, frecuencia] of productos) {
      if (frecuencia > mayor) {
        estrella = producto;
        mayor = frecuencia;
      }
    }

    resultado[ciudad] = estrella;
  }

  return resultado;
}

function primerClienteUnico(ventas) {
  const compras = comprasPorCliente(ventas);

  for (const venta of ventas) {
    if (compras.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }

  return null;
}

Object.assign(module.exports, {
  comboRegaloBruto,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico
});

function mejorSemanaBruta(dias, k) {
  if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
    return null;
  }

  let maximo = -Infinity;
  let inicio = 0;

  for (let i = 0; i <= dias.length - k; i++) {
    let total = 0;

    for (let j = i; j < i + k; j++) {
      total += dias[j];
    }

    if (total > maximo) {
      maximo = total;
      inicio = i;
    }
  }

  return { diaInicio: inicio + 1, total: maximo };
}

function mejorSemana(dias, k) {
  if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
    return null;
  }

  let total = 0;

  for (let i = 0; i < k; i++) {
    total += dias[i];
  }

  let maximo = total;
  let inicio = 0;

  for (let i = k; i < dias.length; i++) {
    total += dias[i] - dias[i - k];

    if (total > maximo) {
      maximo = total;
      inicio = i - k + 1;
    }
  }

  return { diaInicio: inicio + 1, total: maximo };
}

function parMasCercano(precios, presupuesto) {
  const ordenados = [...precios].sort(
    (a, b) => a.precio - b.precio
  );

  let izquierda = 0;
  let derecha = ordenados.length - 1;

  let mejor = null;
  let mayorSuma = -Infinity;

  while (izquierda < derecha) {
    const suma =
      ordenados[izquierda].precio +
      ordenados[derecha].precio;

    if (suma > presupuesto) {
      derecha--;
    } else {
      if (suma > mayorSuma) {
        mayorSuma = suma;
        mejor = {
          productos: [
            ordenados[izquierda].producto,
            ordenados[derecha].producto
          ],
          total: suma
        };
      }

      if (suma === presupuesto) {
        return mejor;
      }

      izquierda++;
    }
  }

  return mejor;
}

Object.assign(module.exports, {
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
});