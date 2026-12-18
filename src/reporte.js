const { ventas: ventasOriginales } = require("./datos");
const { generarVentas } = require("./generador");
const { catalogo } = require("./catalogo");
const { ventasDiarias } = require("./ventas-diarias");

const argumento = process.argv[2];

if (
  argumento !== undefined &&
  (!Number.isSafeInteger(Number(argumento)) || Number(argumento) <= 0)
) {
  console.error("Ingresa una cantidad válida de ventas.");
  process.exit(1);
}

const ventas = argumento === undefined
  ? ventasOriginales
  : generarVentas(Number(argumento));
const {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  clientesRecurrentesSet,
  productoEstrellaPorCiudad,
  comboRegalo,
  primerClienteUnico,
  mejorSemana,
  parMasCercano,
} = require("./analitica");

const ANCHO = 54;
const ANCHO_ETIQUETA = 34;

// ---------- Utilidades de formato ----------

const pesos = (valor) => "$ " + Math.round(valor).toLocaleString("es-CO");

function titulo(texto) {
  console.log("\n" + "=".repeat(ANCHO));
  console.log(texto.toUpperCase());
  console.log("=".repeat(ANCHO));
}

function fila(etiqueta, valor) {
  console.log(
    `${etiqueta.padEnd(ANCHO_ETIQUETA)}${String(valor).padStart(ANCHO - ANCHO_ETIQUETA)}`
  );
}

// Convierte un diccionario en entradas ordenadas de mayor a menor valor.
// Se copia con [...] para no modificar el arreglo original.
function ordenarDescendente(diccionario) {
  return [...Object.entries(diccionario)].sort((a, b) => b[1] - a[1]);
}

function descripcionVentaMayor(venta) {
  if (venta === null) {
    return "Sin ventas";
  }
  return `#${venta.id} ${venta.producto} (${venta.ciudad.trim()})`;
}

function resumenDia(fecha) {
  const dia = ventasDelDia(ventas, fecha);
  console.log(`\nDía ${dia.fecha}`);
  console.log("-".repeat(ANCHO));

  if (dia.registros === 0) {
    console.log("No hubo ventas registradas en esta fecha.");
  }

  fila("Registros", dia.registros);
  fila("Ventas válidas", dia.ventasValidas);
  fila("Unidades vendidas", dia.unidades);
  fila("Total vendido", pesos(dia.total));
  fila("Ticket promedio", pesos(dia.ticketPromedio));
  fila(
    "Venta mayor",
    dia.ventaMayor === null ? "Sin ventas" : pesos(valorVenta(dia.ventaMayor))
  );
  if (dia.ventaMayor !== null) {
    console.log(`  ${descripcionVentaMayor(dia.ventaMayor)}`);
  }
}

// ---------- Reporte ----------

console.log("CAFÉ ORIGEN: REPORTE DE VENTAS v1.0");
console.log("Cantidad de registros:", ventas.length);

// 1. Resumen general
titulo("1. Resumen general");
const mayor = ventaMayor(ventas);
const ventasValidas = ventas.filter((venta) => venta.cantidad > 0).length;
fila("Registros", ventas.length);
fila("Ventas válidas (cantidad > 0)", ventasValidas);
fila("Unidades vendidas", unidadesVendidas(ventas));
fila("Total vendido", pesos(totalVendido(ventas)));
fila("Ticket promedio", pesos(ticketPromedio(ventas)));
fila("Venta mayor", mayor === null ? "Sin ventas" : pesos(valorVenta(mayor)));
if (mayor !== null) {
  console.log(`  ${descripcionVentaMayor(mayor)}`);
}

// 2. Ventas por ciudad
titulo("2. Ventas por ciudad");
for (const [ciudad, total] of ordenarDescendente(totalPorCiudad(ventas))) {
  fila(ciudad, pesos(total));
}

// 3. Unidades por producto
titulo("3. Unidades por producto");
for (const [producto, unidades] of ordenarDescendente(unidadesPorProducto(ventas))) {
  fila(producto, `${unidades} u.`);
}

// 4. Top 3 por valor
titulo("4. Top 3 productos por valor generado");
topProductosPorValor(ventas, 3).forEach((item, indice) => {
  fila(`${indice + 1}. ${item.producto}`, pesos(item.valor));
});

// Resumen por día
titulo("Resumen por día");
resumenDia("2026-09-05"); // día con ventas
resumenDia("2026-09-07"); // día sin ventas

console.log("\n" + "=".repeat(ANCHO));

titulo("5. Clientes recurrentes");

const recurrentes = clientesRecurrentesSet(ventas);

fila("Cantidad de clientes recurrentes", recurrentes.length);

console.log(
  "Clientes (máximo 20 mostrados):",
  recurrentes.slice(0, 20).join(", ") || "Ninguno"
);

titulo("6. Producto estrella por ciudad");

for (const [ciudad, producto] of Object.entries(
  productoEstrellaPorCiudad(ventas)
)) {
  console.log(`${ciudad}: ${producto}`);
}

titulo("7. Combo de regalo");

const combo = comboRegalo(catalogo, 87000);

console.log(
  combo ? combo.join(" + ") : "No existe combinación"
);

titulo("8. Cliente para cupón");

console.log(primerClienteUnico(ventas) || "Ninguno");

titulo("9. Mejor semana de septiembre");

const semana = mejorSemana(ventasDiarias, 7);

fila("Día de inicio", semana.diaInicio);
fila("Total vendido", pesos(semana.total * 1000));

titulo("10. Mejor combinación por presupuesto");

const presupuesto = parMasCercano(catalogo, 100000);

if (presupuesto) {
  console.log(presupuesto.productos.join(" + "));
  fila("Total", pesos(presupuesto.total));
} else {
  console.log("No existe combinación");
}