const { generarVentas } = require("./generador");
const a = require("./analitica");

const datos = generarVentas(10000);

const pruebas = {
  valorVenta: () => a.valorVenta(datos[0]),
  normalizarCiudad: () => a.normalizarCiudad("medellín "),
  totalVendido: () => a.totalVendido(datos),
  unidadesVendidas: () => a.unidadesVendidas(datos),
  ventaMayor: () => a.ventaMayor(datos),
  ticketPromedio: () => a.ticketPromedio(datos),
  ventasPorCiudad: () => a.ventasPorCiudad(datos, "Medellín"),
  totalVendidoM: () => a.totalVendidoM(datos),
  unidadesVendidasM: () => a.unidadesVendidasM(datos),
  ventasPorCiudadM: () => a.ventasPorCiudadM(datos, "Medellín"),
  totalPorCiudad: () => a.totalPorCiudad(datos),
  unidadesPorProducto: () => a.unidadesPorProducto(datos),
  topProductosPorValor: () => a.topProductosPorValor(datos, 3),
  ventasDelDia: () => a.ventasDelDia(datos, "2026-09-05"),
  primeraVenta: () => a.primeraVenta(datos, { operaciones: 0 }),
  clientesRecurrentes: () => a.clientesRecurrentes(datos),
  totalCiudadCadena: () => a.totalCiudadCadena(datos, "Medellín"),
  totalCiudadUnaPasada: () => a.totalCiudadUnaPasada(datos, "Medellín")
};

const resultados = [];

for (const [nombre, ejecutar] of Object.entries(pruebas)) {
  const inicio = performance.now();
  ejecutar();
  const tiempo = performance.now() - inicio;

  resultados.push({
    funcion: nombre,
    "Tiempo (ms)": tiempo.toFixed(6)
  });
}

console.table(resultados);