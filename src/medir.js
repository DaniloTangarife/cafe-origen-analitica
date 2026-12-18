const { generarVentas } = require("./generador");

const {
  totalVendidoInstrumentado,
  ventaMayorInstrumentada,
  totalPorCiudadInstrumentado,
  primeraVenta
} = require("./analitica");

const tamanos = [100, 1000, 10000, 100000];
const resultados = [];

for (const n of tamanos) {
  const ventas = generarVentas(n);

  const total = { operaciones: 0 };
  const mayor = { operaciones: 0 };
  const ciudad = { operaciones: 0 };
  const primera = { operaciones: 0 };

  totalVendidoInstrumentado(ventas, total);
  ventaMayorInstrumentada(ventas, mayor);
  totalPorCiudadInstrumentado(ventas, ciudad);
  primeraVenta(ventas, primera);

  resultados.push({
    n,
    totalVendido: total.operaciones,
    ventaMayor: mayor.operaciones,
    totalPorCiudad: ciudad.operaciones,
    primeraVenta: primera.operaciones
  });
}

console.table(resultados);