const productos = [
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Molino manual", precio: 120000 },
];

const ciudades = [
  "Medellín", "Bogotá", "Cali", "Pereira"
];

function aleatorio(max) {
  return Math.floor(Math.random() * max);
}

function generarVentas(n) {
  const ventas = [];
  const totalClientes = Math.max(1, Math.floor(n / 3));

  for (let i = 0; i < n; i++) {
    const item = productos[aleatorio(productos.length)];

    ventas.push({
      id: i + 1,
      fecha: "2026-09-" + String(aleatorio(30) + 1).padStart(2, "0"),
      cliente: "C" + (aleatorio(totalClientes) + 1),
      producto: item.producto,
      ciudad: ciudades[aleatorio(ciudades.length)],
      cantidad: aleatorio(5) + 1,
      precio: item.precio
    });
  }

  return ventas;
}

module.exports = { generarVentas };