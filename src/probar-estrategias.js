const assert = require("assert");
const { catalogo } = require("./catalogo");
const { ventasDiarias } = require("./ventas-diarias");

const {
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
} = require("./analitica");

const generados = Array.from(
  { length: 100000 },
  () => Math.floor(Math.random() * 1000)
);

for (const datos of [ventasDiarias, generados]) {
  console.time("Fuerza bruta");
  const bruto = mejorSemanaBruta(datos, 7);
  console.timeEnd("Fuerza bruta");

  console.time("Ventana deslizante");
  const optimizado = mejorSemana(datos, 7);
  console.timeEnd("Ventana deslizante");

  assert.deepStrictEqual(bruto, optimizado);

  console.log(optimizado);
}

for (const presupuesto of [100000, 140000, 40000]) {
  const resultado = parMasCercano(catalogo, presupuesto);

  if (resultado !== null) {
    assert.ok(resultado.total <= presupuesto);
  }

  console.log(presupuesto, resultado);
}

assert.strictEqual(parMasCercano(catalogo, 40000), null);
assert.strictEqual(mejorSemana([1, 2], 7), null);
assert.strictEqual(mejorSemana([], 7), null);

console.log("Todas las pruebas superadas");