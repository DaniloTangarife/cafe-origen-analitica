const assert = require("assert");
const { generarVentas } = require("./generador");

const {
  totalCiudadCadena,
  totalCiudadUnaPasada
} = require("./analitica");

const ventas = generarVentas(10000);

console.time("Cadena de métodos");
const cadena = totalCiudadCadena(ventas, "Medellín");
console.timeEnd("Cadena de métodos");

console.time("Una pasada");
const recorrido = totalCiudadUnaPasada(ventas, "Medellín");
console.timeEnd("Una pasada");

assert.strictEqual(cadena, recorrido);

console.log("Ambos resultados:", cadena);
console.log("Prueba superada");