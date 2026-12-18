# Bitácora: Café Origen Analítica

## Diccionario de datos

Cada registro representa **una línea de venta**: un cliente compra cierta cantidad de un producto en una fecha y ciudad.

| Propiedad | Tipo | Significado |
|-----------|------|-------------|
| `id` | number (entero) | Identificador único y consecutivo de la venta. |
| `fecha` | string (formato `AAAA-MM-DD`) | Fecha en que se hizo la venta. Se guarda como texto, no como `Date`. |
| `cliente` | string | Código anónimo del cliente (ej. `C01`). Un mismo cliente puede aparecer en varias ventas. |
| `producto` | string | Nombre del producto vendido. Incluye la presentación cuando aplica (ej. "Origen Huila 500 g"). |
| `ciudad` | string | Ciudad donde se realizó la venta. |
| `cantidad` | number (entero) | Unidades vendidas en esa línea. |
| `precio` | number (entero, COP) | Precio por unidad del producto, en pesos colombianos. El total de la línea sería `cantidad * precio`. |

## Casos borde detectados

1. **Ciudad con mayúsculas inconsistentes (id 5):** aparece como `medellín` en minúscula, mientras los demás registros usan `Medellín`. Si se agrupa por ciudad sin corregir, se contaría como una ciudad distinta.
   **Decisión:** normalizar el texto de la ciudad (por ejemplo, la primera letra en mayúscula y el resto en minúscula) antes de agrupar. No se modifica el dato original en `datos.js`.
   id 5 además trae un espacio al final; se resuelve con `trim()`.

2. **Cantidad igual a 0 (id 8):** una venta con cantidad 0 no representa una venta real (no se vendió nada). Podría ser un pedido cancelado o un error de digitación.
   **Decisión:** excluir los registros con `cantidad <= 0` de los cálculos de ingresos y de unidades vendidas, y dejar registrada esta exclusión en los reportes.

3. **Clientes repetidos y sin nombre (C01, C02, C03):** el mismo cliente aparece en varias ventas, y el dato es solo un código sin información adicional. Contar registros no es lo mismo que contar clientes distintos.
   **Decisión:** para "cuántos clientes hay" se contarán códigos únicos, no registros. Para "cuántas ventas hay", se contarán registros.

4. **Posible venta duplicada (ids 1 y 4):** mismo cliente, producto y ciudad en días consecutivos, con distinta cantidad (2 y 1). Parece una compra repetida y no un duplicado, pero no se puede confirmar con estos datos.
   **Decisión:** se tratan como ventas distintas, porque tienen `id` y fecha diferentes.

5. **Fecha como texto:** `fecha` es un string, así que no se puede operar directamente como fecha.
   **Decisión:** al tratarla se convertirá con `new Date()` si se necesita comparar o agrupar por periodos. El formato `AAAA-MM-DD` permite ordenar alfabéticamente.

---

# MiniReto 2: Indicadores con ciclos

## Plan en pseudocódigo

**valorVenta(venta)**
```
devolver venta.cantidad * venta.precio
```

**totalVendido(ventas)**
```
total = 0                      (inicio en 0: elemento neutro de la suma)
para cada venta en ventas:     (recorro todas las ventas)
    total = total + valorVenta(venta)
devolver total
```

**unidadesVendidas(ventas)**
```
unidades = 0
para cada venta en ventas:
    unidades = unidades + venta.cantidad
devolver unidades
```

**ventaMayor(ventas)**
```
mayor = null                   (todavía no hay ninguna candidata)
para cada venta en ventas:
    si mayor es null  O  valorVenta(venta) > valorVenta(mayor):
        mayor = venta          (guardo el registro completo, no solo el valor)
devolver mayor
```

**ticketPromedio(ventas)**
```
total = 0
validas = 0                    (contador de ventas con cantidad > 0)
para cada venta en ventas:
    si venta.cantidad > 0:
        total = total + valorVenta(venta)
        validas = validas + 1
si validas es 0: devolver 0    (evita dividir 0 / 0)
devolver total / validas
```

**ventasPorCiudad(ventas, ciudad)**
```
ciudadBuscada = ciudad sin espacios sobrantes y en minúscula
total = 0
para cada venta en ventas:
    si venta.ciudad (sin espacios, en minúscula) == ciudadBuscada:
        total = total + valorVenta(venta)
devolver total
```

## Decisiones con el arreglo vacío

| Función | Devuelve con `[]` | Por qué |
|---|---|---|
| `totalVendido` | `0` | Sin ventas no se vendió nada; 0 es el valor inicial del acumulador. |
| `unidadesVendidas` | `0` | Igual que el anterior. |
| `ventaMayor` | `null` | No existe un registro que devolver; `null` indica "no hay resultado". |
| `ticketPromedio` | `0` | Con 0 ventas válidas se dividiría 0 / 0 (`NaN`). Se devuelve 0 de forma explícita. |
| `ventasPorCiudad` | `0` | Una ciudad sin ventas suma 0. |

Otras decisiones:
- Con empate en el máximo se conserva la **primera** venta encontrada (se usa `>` y no `>=`).
- `ticketPromedio` divide entre las ventas **válidas** (cantidad > 0), por eso el id 8 no cuenta.
- `ventasPorCiudad` normaliza con `trim()` y `toLowerCase()`, así "medellín " y "Medellín" cuentan como la misma ciudad. Las tildes no se tocan.

## Traza manual 1: totalVendido (muestra completa)

| Iteración | id | cantidad × precio | valorVenta | total acumulado |
|---|---|---|---|---|
| inicio | n/a | n/a | n/a | 0 |
| 1 | 1 | 2 × 42000 | 84000 | 84000 |
| 2 | 2 | 1 × 26000 | 26000 | 110000 |
| 3 | 3 | 1 × 95000 | 95000 | 205000 |
| 4 | 4 | 1 × 42000 | 42000 | 247000 |
| 5 | 5 | 3 × 45000 | 135000 | 382000 |
| 6 | 6 | 2 × 26000 | 52000 | 434000 |
| 7 | 7 | 1 × 120000 | 120000 | 554000 |
| 8 | 8 | 0 × 42000 | 0 | 554000 |
| 9 | 9 | 2 × 45000 | 90000 | 644000 |
| 10 | 10 | 4 × 42000 | 168000 | 812000 |
| 11 | 11 | 1 × 95000 | 95000 | 907000 |
| 12 | 12 | 3 × 26000 | 78000 | 985000 |

Resultado a mano: **985000**. Resultado del programa: **985000**. ✔

## Traza manual 2: ventaMayor (muestra completa)

| Iteración | id | valorVenta | ¿supera al mayor actual? | mayor después |
|---|---|---|---|---|
| inicio | n/a | n/a | n/a | null |
| 1 | 1 | 84000 | sí (mayor era null) | id 1 (84000) |
| 2 | 2 | 26000 | no | id 1 |
| 3 | 3 | 95000 | sí | id 3 (95000) |
| 4 | 4 | 42000 | no | id 3 |
| 5 | 5 | 135000 | sí | id 5 (135000) |
| 6 | 6 | 52000 | no | id 5 |
| 7 | 7 | 120000 | no | id 5 |
| 8 | 8 | 0 | no | id 5 |
| 9 | 9 | 90000 | no | id 5 |
| 10 | 10 | 168000 | sí | id 10 (168000) |
| 11 | 11 | 95000 | no | id 10 |
| 12 | 12 | 78000 | no | id 10 |

Resultado a mano: **registro id 10 (168000)**. Resultado del programa: **id 10**. ✔

## Verificación adicional (cálculo a mano)

- Ticket promedio: 985000 / 11 ventas válidas (12 menos el id 8) ≈ **89545,45**.
- Medellín: ids 1, 4, 5 y 11 → 84000 + 42000 + 135000 + 95000 = **356000**.
- Unidades: 2+1+1+1+3+2+1+0+2+4+1+3 = **21**.

---

# MiniReto 3: Métodos de arreglo, agrupaciones y rankings

## Las cinco preguntas sobre colecciones, por función

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
|---|---|---|---|---|---|
| `totalVendidoM` | Todas las ventas | Nada | Cada venta en su valor (`map` con `valorVenta`) | La suma de valores (`reduce`, inicio 0) | No agrupa |
| `unidadesVendidasM` | Todas las ventas | Nada | Cada venta en su cantidad (`map`) | La suma de cantidades (`reduce`, inicio 0) | No agrupa |
| `ventasPorCiudadM` | Todas las ventas | Solo las de la ciudad buscada, normalizada con `trim()` y `toLowerCase()` (`filter`) | Cada venta filtrada en su valor (`map`) | La suma de valores (`reduce`, inicio 0) | No agrupa |
| `totalPorCiudad` | Todas las ventas | Nada | El nombre de la ciudad se normaliza (`normalizarCiudad`) y se calcula el valor de cada venta | El total de cada ciudad dentro de un objeto | Con un objeto diccionario: la clave es la ciudad normalizada |
| `unidadesPorProducto` | Todas las ventas | Nada | El nombre del producto se limpia con `trim()` | Las unidades de cada producto | Con un objeto diccionario: la clave es el producto |
| `topProductosPorValor` | Todas las ventas y luego las entradas del diccionario | Solo los primeros k del ranking (`slice`) | Cada entrada `[producto, valor]` en un objeto `{ producto, valor }` (`map` sobre `Object.entries`) | El valor generado por producto (`reduce`) | Por producto, y luego se ordena de mayor a menor (`sort` sobre una copia) |

## Decisiones de diseño

- **Normalización de ciudades:** `normalizarCiudad` aplica `trim()`, `toLowerCase()` y pone en mayúscula la primera letra de cada palabra. Así "medellín " y "Medellín" caen en la misma clave y el resultado muestra nombres legibles.
- **Reduce con valor inicial:** todos los `reduce` llevan valor inicial (`0` o `{}`), para que con el arreglo vacío devuelvan 0 o `{}` y no lancen error.
- **Ordenar sin modificar:** `sort` modifica el arreglo sobre el que se llama. Por eso se ordena `[...productos]`, una copia creada con el operador de propagación. El arreglo `ventas` conserva su orden original y `verificar.js` lo comprueba.
- **Comparador del `sort`:** `b.valor - a.valor` ordena de mayor a menor. Sin función de comparación, `sort` ordenaría como texto.
- **Casos borde de `topProductosPorValor`:** con `k <= 0` devuelve `[]`; con `k` mayor que la cantidad de productos devuelve todos; con arreglo vacío devuelve `[]`.
- **Venta con cantidad 0 (id 8):** aporta 0 al valor y 0 a las unidades. El producto Origen Huila 500 g sigue contándose por las otras ventas, y Cali se mantiene como ciudad porque tiene ventas válidas.

## Resultados verificados

- `totalPorCiudad`: Medellín 356000, Bogotá 276000, Cali 185000, Pereira 168000 → suman 985000, igual que `totalVendido`.
- `unidadesPorProducto`: 7 + 6 + 5 + 2 + 1 = 21, igual que `unidadesVendidas`.
- Top 3 por valor: Origen Huila 500 g (294000), Origen Sierra 500 g (225000), Prensa francesa (190000).
- `verificar.js`: todos los pares ciclo/método en OK.

---

# MiniReto 4: Reporte v0.1 y registro de depuración

## Error 1: Bogotá aparece dos veces

| Campo | Detalle |
|---|---|
| **Síntoma** | En el reporte de ventas por ciudad, "Bogotá" aparecía en dos filas con totales parciales distintos. |
| **Entrada que lo produce** | Un registro con `ciudad: "Bogotá "` (espacio al final) junto a los registros con `"Bogotá"`. En la muestra el mismo problema ocurre con `"medellín "` frente a `"Medellín"`. Se reproduce con `node src/depurar.js`. |
| **Hipótesis** | El agrupamiento usa el texto de la ciudad tal cual como clave del objeto. Las claves `"Bogotá"` y `"Bogotá "` son strings distintos, aunque se vean iguales en pantalla. |
| **Prueba realizada** | Se imprimieron las claves con `JSON.stringify`: aparecieron `"Bogotá"` y `"Bogotá "`, con el espacio visible dentro de las comillas. También se contó `Object.keys(...).length`: la versión preliminar dio más de 4 grupos. |
| **Causa** | La clave del diccionario se tomaba de `venta.ciudad` sin `trim()` ni normalización de mayúsculas. |
| **Corrección** | `totalPorCiudad` usa `normalizarCiudad` (`trim()`, `toLowerCase()` y primera letra en mayúscula) para construir la clave. Comprobación: con el registro extra devuelve exactamente 4 ciudades y Bogotá suma 396.000, que es 276.000 más los 120.000 del registro extra. Con la muestra original suma 276.000. |

## Error 2: ticket promedio NaN en un día sin ventas

| Campo | Detalle |
|---|---|
| **Síntoma** | Al filtrar un día sin ventas, el ticket promedio mostraba `NaN`. |
| **Entrada que lo produce** | Un arreglo vacío, por ejemplo las ventas del `2026-09-07`, fecha que no existe en la muestra. |
| **Hipótesis** | La función divide el total entre la cantidad de ventas. Con 0 ventas la operación es 0 / 0, que en JavaScript da `NaN`. |
| **Prueba realizada** | Se imprimieron el total (0) y `length` (0), y se ejecutó `0 / 0` en la consola: dio `NaN`. Se confirmó con `Number.isNaN` en `depurar.js`. |
| **Causa** | La versión preliminar no verificaba que hubiera ventas antes de dividir. Además dividía entre `length` en lugar de entre las ventas válidas (cantidad > 0). |
| **Corrección** | `ticketPromedio` cuenta las ventas válidas y, si son 0, devuelve 0 antes de dividir. `ventasDelDia` la reutiliza y muestra el resultado como `$ 0` con un mensaje claro de "sin ventas". |

## Decisiones del reporte v0.1

- Los valores se formatean como pesos colombianos con `toLocaleString("es-CO")`, redondeados a pesos enteros. Por eso el ticket promedio 89.545,45 se muestra como `$ 89.545`.
- Las secciones se alinean con `padEnd` y `padStart`, y los títulos usan líneas de `=`.
- Las ciudades y los productos se muestran ordenados de mayor a menor, sobre una copia (`[...]`) para no modificar los datos.
- `ventasDelDia` devuelve siempre un objeto completo. Con un día sin ventas devuelve ceros y `ventaMayor: null`, y el reporte lo muestra como "Sin ventas".
- `ventasValidas` cuenta solo las ventas con cantidad > 0, para que sea coherente con el divisor del ticket promedio.

## Verificación final

- `node src/reporte.js` muestra las cuatro secciones y el resumen de dos días sin errores, sin `NaN`, sin `undefined` y con 4 ciudades sin duplicados.
- `node src/verificar.js` muestra todos los pares en OK.
- `node src/depurar.js` reproduce los dos errores en la versión preliminar y confirma que no aparecen en la v0.1.

---

# MiniReto 5: Conteo de operaciones

## Predicción

Si la cantidad de ventas se multiplica por 10, las operaciones de los algoritmos lineales crecerán aproximadamente 10 veces.

La función `primeraVenta` mantendrá una sola operación sin importar el tamaño del arreglo.

### Análisis de Complejidad Temporal

#### Resultados de ejecución (operaciones instrumentadas)

| Index | `n` | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | 100 | 100 | 199 | 100 | 1 |
| 1 | 1,000 | 1,000 | 1,999 | 1,000 | 1 |
| 2 | 10,000 | 10,000 | 19,999 | 10,000 | 1 |
| 3 | 100,000 | 100,000 | 199,999 | 100,000 | 1 |

#### Clasificación de complejidad

| Función | Complejidad temporal | Justificación |
| :--- | :---: | :--- |
| `totalVendidoInstrumentado` | $O(n)$ | Recorre todas las ventas. |
| `ventaMayorInstrumentada` | $O(n)$ | Visita cada venta y realiza comparaciones. |
| `totalPorCiudadInstrumentado` | $O(n)$ | Agrupa las ventas en un recorrido. |
| `primeraVenta` | $O(1)$ | Accede directamente a la primera posición. |

### Análisis de Rendimiento: Comparación de Pares

| Ventas (`n`) | Tiempo medido | Comparaciones $C(n)=\frac{n(n-1)}{2}$ |
| :---: | :---: | :---: |
| 1,000 | 4.601 ms | 499,500 |
| 2,000 | 12.829 ms | 1,999,000 |
| 4,000 | 56.755 ms | 7,998,000 |
| 8,000 | 244.895 ms | 31,996,000 |
| 16,000 | 861.38 ms | 127,992,000 |

- **Complejidad:** **$O(n^2)$** por el recorrido de pares (y hasta **$O(n^3)$** en el peor caso por el uso de `includes()`).
- **Proyección cuadrática** (base $T(16000) = 861.38\text{ ms}$):
  - **100,000 ventas:** ~33.65 s
  - **1,000,000 ventas:** ~56.08 min
  *(Estimaciones teóricas; `includes()` puede aumentar el tiempo real).*

**Conclusión:** Al aumentar el historial, el sistema repite cada vez más comparaciones entre clientes, por lo cual el reporte no escala adecuadamente.

### Comparación: Cadena de Métodos vs. Recorrido Único

| Aspecto | Cadena de métodos | Recorrido único (`totalCiudadUnaPasada`) |
| :--- | :---: | :---: |
| **Tiempo / Espacio** | $O(n)$ / $O(n)$ | $O(n)$ / $O(1)$ |
| **Recorrido / Memoria** | Hasta $4n$ visitas; 3 arreglos intermedios | $1n$ visita; sin arreglos intermedios |
| **Tiempo medido** | 4.342 ms | 3.2 ms |

- **Resultado (`node src/medir-memoria.js`):** `499885000` (prueba superada).
- **Decisión:** Usar `totalCiudadUnaPasada` en producción y conservar ambas versiones para el análisis comparativo.

### Optimización con `Set` y `Map`

- **Consistencia:** Las tres versiones coinciden (`node src/medir-optimizacion.js`).
- **Complejidad esperada:** Ambas soluciones optimizadas tienen tiempo esperado $O(n)$ y espacio $O(u)$, donde `u` es el número de clientes diferentes.
- **Criterio de Moodle (< 1,000 ms en 100,000 ventas):** **Cumplido** en el equipo. `Set` tardó **14.824 ms** y `Map` **18.6 ms**.

| Ventas (`n`) | Original | `Set` | `Map` |
| :---: | :---: | :---: | :---: |
| 1,000 | 2.501 ms | 0.096 ms | 0.061 ms |
| 10,000 | 363.914 ms | 0.838 ms | 0.82 ms |
| 100,000 | — | 14.824 ms | 18.6 ms |

#### Fases del método de resolución

1. **Entender el problema:** Identificar el cuello de botella de recurrencia y el umbral de rendimiento exigido.
2. **Elaborar ejemplos y casos borde:** Validar con lotes pequeños, repetidos y volúmenes de 1k, 10k y 100k ventas.
3. **Plantear la fuerza bruta:** Comparaciones repetidas/anidadas con crecimiento cuadrático o peor.
4. **Diseñar la optimización:** Sustituir búsquedas repetidas por estructuras hash (`Set` y `Map`) para tiempo esperado $O(n)$ y espacio $O(u)$.
5. **Implementar:** Codificar las variantes optimizadas manteniendo la misma salida.
6. **Probar:** Ejecutar `node src/medir-optimizacion.js`, verificar paridad de resultados y confirmar tiempos bajo 1 s.

### Análisis de Combos y Producto Estrella por Ciudad

#### Traza de búsqueda para `$87.000`

| Precio actual | Complemento buscado | ¿Encontrado? |
| :---: | :---: | :---: |
| $26.000 | $61.000 | No |
| $42.000 | $45.000 | No |
| $45.000 | $42.000 | Sí |

#### Reglas y complejidad

- **Desempate:** En caso de empate para el producto estrella de una ciudad, se conserva el producto que apareció primero en las ventas.
- **Criterio de conteo:** Se cuentan apariciones de registros, no unidades vendidas.
- **Complejidad:**
  - Combos por fuerza bruta: $O(p^2)$.
  - Combos optimizada: $O(p)$.
  - Frecuencias de clientes y productos por ciudad: $O(n)$ en promedio.

#### Resultados de ejecución (`node src/probar-combos.js`)

| Consulta | Resultado |
| :---: | :--- |
| `87000` | `['Origen Huila 500 g', 'Origen Sierra 500 g']` |
| `61000` | `['Origen Nariño 250 g', 'Taza de cerámica']` |
| `1000` | `null` |

**Producto estrella por ciudad:**

| Ciudad | Producto |
| :--- | :--- |
| Medellín | Origen Huila 500 g |
| Bogotá | Origen Nariño 250 g |
| Cali | Prensa francesa |
| Pereira | Origen Huila 500 g |

> **Estado:** Pruebas superadas.

### Ventana Deslizante y Dos Punteros

#### Primeras posiciones de la ventana

| Ventana | Días | Total (miles de COP) |
| :---: | :---: | :---: |
| Primera | 1–7 | 3.230 |
| Segunda | 2–8 | 3.210 |
| Tercera | 3–9 | 3.090 |

#### Complejidades

| Algoritmo | Tiempo | Espacio auxiliar |
| :--- | :---: | :---: |
| Ventana por fuerza bruta | $O(n \times k)$ | $O(1)$ |
| Ventana deslizante | $O(n)$ | $O(1)$ |
| Dos punteros (datos ordenados) | $O(p)$ | $O(1)$ |
| Dos punteros (incluyendo copia y ordenamiento) | $O(p \log p)$ | $O(p)$ |

- **Observación:** Con tamaño fijo `k = 7`, ambas versiones de la ventana son asintóticamente lineales respecto a `n`, pero la ventana deslizante realiza menos operaciones.

#### Desplazamiento de dos punteros

- **Suma excede el presupuesto:** Se mueve el puntero derecho (`der--`) para reducir el total.
- **Puede aumentar (suma menor al presupuesto):** Se mueve el puntero izquierdo (`izq++`) para probar un total mayor.

#### Resultados de ejecución (`node src/probar-estrategias.js`)

- **Lote 1:** Fuerza bruta `0.08 ms` vs. Ventana deslizante `0.041 ms` → `{ diaInicio: 24, total: 3670 }`.
- **Lote 2:** Fuerza bruta `1.401 ms` vs. Ventana deslizante `0.434 ms` → `{ diaInicio: 29823, total: 6258 }`.
- **Dos punteros:**
  - `100000` → `Filtros de papel x100`, `Origen Huila 1 kg` (total `97000`).
  - `140000` → `Origen Sierra 500 g`, `Prensa francesa` (total `140000`).
  - `40000` → `null`.

> **Estado:** Todas las pruebas superadas.

---

# 🏁 Cierre de la bitácora

## 1. Resumen de los 12 miniretos

| # | Minireto | Estrategia utilizada | Prueba / medición real | Resultado clave |
|:-:|---|---|---|---|
| 1 | Exploración y casos borde | Revisión manual de los datos y diccionario de datos | `node src/explorar.js` | 5 casos borde documentados (ids 1, 4, 5 y 8, clientes repetidos, fecha como texto). |
| 2 | Indicadores con ciclos | Recorrido con acumulador (`for`), pseudocódigo previo y trazas a mano | `node src/probar.js` (completo, un elemento, vacío) | `totalVendido` = 985000; `ventaMayor` = id 10 (168000); ticket ≈ 89545,45. |
| 3 | Métodos de arreglo y agrupaciones | `filter`, `map`, `reduce`, diccionarios y `sort` sobre copia | `node src/verificar.js` (ciclo vs. método) | Todos los pares OK; 4 ciudades suman 985000; 21 unidades. |
| 4 | Reporte v0.1 y depuración | Hipótesis → prueba → causa → corrección | `node src/depurar.js`, `node src/reporte.js` | Dos errores corregidos (Bogotá duplicada y `NaN`); sin `undefined`. |
| 5 | Conteo de operaciones | Instrumentar funciones con contadores | Operaciones para n = 100 a 100.000 | Lineales: n y 2n−1; `primeraVenta`: 1 operación (O(1)). |
| 6 | Comparación de pares | Fuerza bruta con dos ciclos anidados, medición y proyección | Tiempos con n = 1.000 a 16.000 | O(n²); 861,38 ms con 16.000; ~33,65 s proyectados a 100.000. |
| 7 | Cadena de métodos vs. recorrido único | Una sola pasada sin arreglos intermedios | `node src/medir-memoria.js` | 4,342 ms vs. 3,2 ms; espacio O(n) → O(1); resultado `499885000`. |
| 8 | Optimización con `Set` y `Map` | Estructuras hash: búsqueda esperada O(1) | `node src/medir-optimizacion.js` | 363,914 ms → 0,838 ms con 10.000; 14,824 ms (`Set`) con 100.000. |
| 9 | Combos por presupuesto | Complemento con `Map` (`presupuesto − precio`) | `node src/probar-combos.js` | De O(p²) a O(p); 87000 → Huila 500 g + Sierra 500 g. |
| 10 | Producto estrella por ciudad | Frecuencias con diccionario; desempate por primera aparición | `node src/probar-combos.js` | Medellín, Bogotá, Cali y Pereira resueltas; O(n) promedio. |
| 11 | Ventana deslizante | Restar el día que sale y sumar el que entra | `node src/probar-estrategias.js` | 1,401 ms (fuerza bruta) vs. 0,434 ms (ventana) en el lote 2. |
| 12 | Dos punteros e integración v1.0 | Arreglo ordenado con `izq`/`der`; unión de todas las optimizaciones | `node src/probar-estrategias.js`; `time node src/reporte.js 100000` | Presupuesto 140000 → Sierra 500 g + Prensa francesa; 40000 → `null`. |

> **Nota:** la numeración de los miniretos 6 a 12 la agrupé según el orden de las secciones de la bitácora. Ajusta los números si tu curso los numera distinto.

## 2. Estrategias utilizadas

| Estrategia | Dónde se aplicó | Complejidad (tiempo / espacio) | Por qué se eligió |
|---|---|---|---|
| Acumulador con ciclo | `totalVendido`, `unidadesVendidas`, `ventaMayor` | O(n) / O(1) | Es la forma más simple y fácil de trazar a mano. |
| Métodos de arreglo (`map`, `filter`, `reduce`) | Versiones `...M` | O(n) / O(n) | Código declarativo y legible; se valida contra el ciclo. |
| Diccionario (objeto) como agrupación | `totalPorCiudad`, `unidadesPorProducto` | O(n) / O(g) | Una pasada, con clave normalizada. |
| Ordenar sobre copia | `topProductosPorValor` | O(p log p) | Evita mutar `ventas`. |
| Recorrido único | `totalCiudadUnaPasada` | O(n) / O(1) | Evita arreglos intermedios. |
| Fuerza bruta con pares | `clientesRecurrentes` v0.2 | O(n²) | Punto de partida; se midió su límite. |
| `Set` / `Map` | `clientesRecurrentes` v1.0 | O(n) esperado / O(u) | Reemplaza búsquedas repetidas por búsquedas hash. |
| Complemento con `Map` | Combos por presupuesto | O(p) | Evita comparar todos los pares. |
| Ventana deslizante | Mejor semana de septiembre | O(n) / O(1) | Reutiliza la suma en lugar de recalcularla. |
| Dos punteros | Mejor combinación en el presupuesto | O(p) ordenado; O(p log p) con ordenamiento | Recorre el arreglo ordenado desde ambos extremos. |

## 3. Evolución de versiones con mediciones reales

| Versión | Qué incluye | Evidencia |
|---|---|---|
| **v0.1** | Reporte base con funciones descriptivas, sin recurrencia | Sin `NaN` ni duplicados; `verificar.js` en OK. |
| **v0.2** | Clientes recurrentes con comparaciones cuadráticas | 861,38 ms con 16.000 ventas; ~33,65 s proyectados a 100.000. |
| **v1.0** | `Set`/`Map`, combos y frecuencias lineales, ventana deslizante y dos punteros | Recurrencia con 100.000 ventas: 14,824 ms (`Set`) y 18,6 ms (`Map`). |

Comparativa de clientes recurrentes (mediciones reales):

| Ventas (`n`) | Original | `Set` | `Map` |
|:-:|:-:|:-:|:-:|
| 1.000 | 2,501 ms | 0,096 ms | 0,061 ms |
| 10.000 | 363,914 ms | 0,838 ms | 0,82 ms |
| 100.000 | — | 14,824 ms | 18,6 ms |

## 4. Trazas clave

- **`totalVendido` (MiniReto 2):** el acumulador pasa de 0 a 985000 en 12 iteraciones; la venta id 8 suma 0.
- **`ventaMayor` (MiniReto 2):** el máximo cambia en los ids 1, 3, 5 y 10, y termina en id 10 (168000).
- **Búsqueda de combo `$87.000` (MiniReto 5):** 26.000 → falta 61.000 (no); 42.000 → falta 45.000 (no); 45.000 → falta 42.000 (sí).
- **Ventana deslizante:** primeras ventanas de 7 días: 3.230, 3.210 y 3.090 (miles de COP).
- **Dos punteros:** si la suma excede el presupuesto, `der--`; si es menor, `izq++`.

## 5. Pruebas ejecutadas

| Comando | Qué valida | Estado |
|---|---|---|
| `node src/explorar.js` | Estructura de los datos | ✔ |
| `node src/probar.js` | Indicadores con arreglo completo, de un elemento y vacío | ✔ |
| `node src/verificar.js` | Cada versión con ciclo contra su versión con métodos | ✔ |
| `node src/depurar.js` | Reproduce y confirma la corrección de los 2 errores | ✔ |
| `node src/medir-memoria.js` | Cadena de métodos vs. una pasada (`499885000`) | ✔ |
| `node src/medir-informe.js` | Tiempos por función con n = 10.000 | ✔ |
| `node src/medir-optimizacion.js` | Original vs. `Set` vs. `Map` (resultados coinciden) | ✔ |
| `node src/probar-combos.js` | Combos y producto estrella por ciudad | ✔ |
| `node src/probar-estrategias.js` | Ventana deslizante y dos punteros | ✔ |
| `time node src/reporte.js 100000` | Reporte completo en menos de 5 s | ⏳ Pega aquí tu tiempo real |

**Tiempo real del reporte completo con 100.000 ventas:** `______ s` (criterio: < 5 s)

## 6. Lecciones aprendidas

1. Normalizar los datos (`trim()`, mayúsculas) antes de agrupar evita errores silenciosos como la ciudad duplicada.
2. Dividir siempre protegiendo el caso vacío evita `NaN`.
3. Medir antes de optimizar: el cuello de botella real (comparar pares) pasó de 363,914 ms a 0,838 ms con 10.000 ventas al usar `Set`.
4. Una estructura hash cambia el costo de buscar de O(n) a O(1) esperado, y por eso el algoritmo pasa de O(n²) a O(n).
5. Ordenar o transformar sobre una copia preserva los datos originales.
6. Una prueba que contrasta dos versiones (ciclo vs. método, original vs. optimizada) es más fiable que confiar en una sola.