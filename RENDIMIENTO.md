# RENDIMIENTO.md

## Complejidad y medición (n = 10,000 ventas)

Variables: `n` = ventas, `c` = ciudades distintas, `p` = productos distintos, `u` = clientes distintos, `L` = longitud de texto (`normalizarCiudad` es $O(L)$). Las versiones instrumentadas mantienen la misma complejidad.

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
| `clientesRecurrentes` (original) | $O(n^2)$ / $O(n^3)$ | $O(n)$ | 353.482703 | Ciclos anidados y `includes` lineal. |
| `totalCiudadCadena` | $O(n)$ | $O(n)$ | 3.215606 | Tres arreglos intermedios. |
| `totalCiudadUnaPasada` | $O(n)$ | $O(1)$ | 2.619474 | Recorrido único. |

## Proyección (1,000,000 de ventas)

- **Lineales / subconjuntos (×100):** `totalCiudadUnaPasada` ~261.95 ms; `totalCiudadCadena` ~321.56 ms; `totalPorCiudad` ~285.62 ms; `ticketPromedio` ~112.51 ms.
- **Cuadrática / pares (×10,000):** `clientesRecurrentes` (original) ~3,534,827 ms (~58.9 min, sin contar peor caso $O(n^3)$).

## Riesgos

1. **`clientesRecurrentes` (versión original):** cuello de botella crítico por pares y búsquedas lineales.
2. **`topProductosPorValor`:** presión al crecer `p` por el ordenamiento.
3. **Arreglos intermedios (`totalCiudadCadena`, `*M`, `ventasDelDia`):** mayor uso de memoria y GC.

## Plan de optimización (aplicado)

Se reemplazaron las búsquedas repetidas (`includes` / arreglos) por `Set` (membresía $O(1)$ promedio para clientes recurrentes) y `Map` (acumulados por clave en una pasada), se aplicaron ventana deslizante y dos punteros, y se priorizó `totalCiudadUnaPasada`.

## Comparación antes y después (v0.1 / v0.2 vs. v1.0)

| Algoritmo | Antes | Después |
| :--- | :--- | :--- |
| Clientes recurrentes | Comparaciones cuadráticas, con costo adicional de `includes` | $O(n)$ esperado ($O(u)$ espacio) |
| Combo de regalo | $O(p^2)$ | $O(p)$ esperado |
| Mejor semana | $O(n \times k)$ | $O(n)$ |
| Total de una ciudad | $O(n)$ tiempo y $O(n)$ espacio | $O(n)$ tiempo y $O(1)$ espacio |

### Resultados medidos en las optimizaciones

#### `clientesRecurrentes` (`node src/medir-optimizacion.js`)

| Ventas (`n`) | Original | `Set` | `Map` |
| :---: | :---: | :---: | :---: |
| 1,000 | 2.501 ms | 0.096 ms | 0.061 ms |
| 10,000 | 363.914 ms | 0.838 ms | 0.82 ms |
| 100,000 | — | 14.824 ms | 18.6 ms |

- **Criterio de Moodle (< 1 s en 100,000 ventas):** **Cumplido** (`Set`: 14.824 ms, `Map`: 18.6 ms).

#### Ventana deslizante (`node src/probar-estrategias.js`)

| Lote | Fuerza bruta ($O(n \times k)$) | Ventana deslizante ($O(n)$) |
| :---: | :---: | :---: |
| 1 | 0.08 ms | 0.041 ms |
| 2 | 1.401 ms | 0.434 ms |

#### Reporte completo v1.0 (`time node src/reporte.js 100000`)

- **Criterio obligatorio (< 5 s en 100,000 ventas):** **Cumplido.**
- **Tiempo real medido:** **0.24 s** (`user 0.26s`, `sys 0.06s`, `cpu 129%`).

### Notas sobre v0.1, v0.2 y el límite cuadrático

- La **v0.1** original todavía no incluía clientes recurrentes, por lo que no es directamente equivalente al reporte completo **v1.0**.
- La versión cuadrática de `clientesRecurrentes` (introducida en **v0.2**) no se ejecutó en el reporte completo con `100,000` ventas por inviabilidad práctica; su comportamiento queda registrado como proyección teórica separada (~33.65 s con $T(16000) = 861.38\text{ ms}$ en el análisis de pares) y no como medición real.