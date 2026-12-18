const assert = require("assert");
const { ventas } = require("./datos");
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

assert.deepStrictEqual(
  clientesRecurrentes(ventas).sort(),
  ["C01", "C02", "C03"]
);

console.log("Prueba con datos originales: OK");

for (const n of [1000, 2000, 4000, 8000, 16000]) {
  const datos = generarVentas(n);

  console.time(`Ventas: ${n}`);
  clientesRecurrentes(datos);
  console.timeEnd(`Ventas: ${n}`);
}