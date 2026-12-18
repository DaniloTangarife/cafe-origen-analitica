const assert = require("assert");
const { ventas } = require("./datos");
const { catalogo } = require("./catalogo");

const {
  comboRegaloBruto,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico
} = require("./analitica");

for (const valor of [87000, 61000, 1000]) {
  const combo = comboRegalo(catalogo, valor);

  assert.deepStrictEqual(
    combo,
    comboRegaloBruto(catalogo, valor)
  );

  console.log(valor, combo);
}

assert.strictEqual(comboRegalo([], 87000), null);
assert.strictEqual(comboRegalo(catalogo, 1000), null);
assert.strictEqual(primerClienteUnico(ventas), "C04");
assert.strictEqual(primerClienteUnico([]), null);
assert.deepStrictEqual(productoEstrellaPorCiudad([]), {});

console.log(productoEstrellaPorCiudad(ventas));
console.log("Pruebas superadas");