const assert = require("assert");
const { ventas } = require("./datos");
const { generarVentas } = require("./generador");

const {
  clientesRecurrentes,
  clientesRecurrentesSet,
  clientesRecurrentesMap
} = require("./analitica");

for (const datos of [ventas, generarVentas(5000)]) {
  const original = clientesRecurrentes(datos).sort();

  assert.deepStrictEqual(
    clientesRecurrentesSet(datos).sort(),
    original
  );

  assert.deepStrictEqual(
    clientesRecurrentesMap(datos).sort(),
    original
  );
}

console.log("Las tres versiones coinciden");

for (const n of [1000, 10000, 100000]) {
  const datos = generarVentas(n);

  if (n <= 10000) {
    console.time(`Original - ${n}`);
    clientesRecurrentes(datos);
    console.timeEnd(`Original - ${n}`);
  }

  console.time(`Set - ${n}`);
  clientesRecurrentesSet(datos);
  console.timeEnd(`Set - ${n}`);

  console.time(`Map - ${n}`);
  clientesRecurrentesMap(datos);
  console.timeEnd(`Map - ${n}`);
}