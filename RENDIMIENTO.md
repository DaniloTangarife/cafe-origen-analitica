# RENDIMIENTO.md

## Complejidad y medición (n = 10,000 ventas)

Variables: `n` = ventas, `c` = ciudades distintas, `p` = productos distintos, `L` = longitud de texto (`normalizarCiudad` es $O(L)$). Las versiones instrumentadas mantienen la misma complejidad.

| Función | Tiempo | Espacio aux. | Tiempo 10k (ms) | Justificación |
| :--- | :---: | :---: | :---: | :--- |
| `valorVenta` | $O(1)$ | $O(1)$ | 0.017654 | Una multiplicación. |
| `normalizarCiudad` | $O(L)$ | $O(1)$ | 0.030642 | Normalización por longitud de cadena. |
| `totalVendido` | $O(n)$ | $O(1)$ | 0.909143 | Acumulador en un ciclo. |
| `unidadesVendidas` | $O(n)$ | $O(1)$ | 0.303072 | Acumulador en un ciclo. |
| `ventaMayor` | $O(n)$ | $O(1)$ | 0.443134 | Conserva la venta mayor. |
| `ticketPromedio` | $O(n)$ | $O(1)$ | 1.125091 | Contador y acumulador. |
| `ventasPorCiudad` | $O(n)$ | $O(1)$ | 0.547064 | Filtrado mediante un ciclo. |
| `totalVendidoM` | $O(n)$ | $O(n)$ | 0.227482 | `map` y `reduce`. |
| `unidadesVendidasM` | $O(n)$ | $O(n)$ | 0.159245 | Arreglo intermedio. |
| `ventasPorCiudadM` | $O(n)$ | $O(n)$ | 0.414015 | `filter`, `map` y `reduce`. |
| `totalPorCiudad` | $O(n)$ | $O(c)$ | 2.856214 | Diccionario de ciudades. |
| `unidadesPorProducto` | $O(n)$ | $O(p)$ | 0.392933 | Diccionario de productos. |
| `topProductosPorValor` | $O(n + p \log p)$ | $O(p)$ | 0.449834 | Agrupación y ordenamiento. |
| `ventasDelDia` | $O(n)$ | $O(n)$ | 0.363945 | Filtra y procesa un subconjunto. |
| `primeraVenta` | $O(1)$ | $O(1)$ | 0.020120 | Acceso por índice. |
| `clientesRecurrentes` | $O(n^2)$ / $O(n^3)$ | $O(n)$ | 353.482703 | Ciclos anidados y `includes` lineal. |
| `totalCiudadCadena` | $O(n)$ | $O(n)$ | 3.215606 | Tres arreglos intermedios. |
| `totalCiudadUnaPasada` | $O(n)$ | $O(1)$ | 2.619474 | Recorrido único. |

## Proyección (1,000,000 de ventas)

- **Lineales / subconjuntos (×100):** `totalCiudadUnaPasada` ~261.95 ms; `totalCiudadCadena` ~321.56 ms; `totalPorCiudad` ~285.62 ms; `ticketPromedio` ~112.51 ms.
- **Cuadrática / pares (×10,000):** `clientesRecurrentes` ~3,534,827 ms (~58.9 min, sin contar peor caso $O(n^3)$).

## Riesgos

1. **`clientesRecurrentes`:** cuello de botella crítico por pares y búsquedas lineales.
2. **`topProductosPorValor`:** presión al crecer `p` por el ordenamiento.
3. **Arreglos intermedios (`totalCiudadCadena`, `*M`, `ventasDelDia`):** mayor uso de memoria y GC.

## Plan de optimización

Reemplazar búsquedas repetidas (`includes` / arreglos) por `Set` (membresía $O(1)$ promedio para clientes recurrentes) y `Map` (acumulados por clave en una pasada), priorizando `totalCiudadUnaPasada`.