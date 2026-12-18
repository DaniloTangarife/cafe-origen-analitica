# ☕ Café Origen: Motor de analítica v1.0

Proyecto de la ruta de algoritmia (Riwi). Es un motor de analítica en JavaScript (Node.js) que convierte el historial de ventas de Café Origen en un reporte legible por consola, sin necesidad de abrir el código.

## 👤 Ficha del proyecto

| | |
| --- | --- |
| **Autor** | Danilo Tangarife Bustamante |
| **Clan** | Turing |
| **Repositorio** | [github.com/DaniloTangarife/cafe-origen-analitica](https://github.com/DaniloTangarife/cafe-origen-analitica.git) |

## 📊 Qué preguntas responde

- ¿Cuánto se vendió en total y cuántas unidades salieron?
- ¿Cuál fue la venta más grande?
- ¿Cuánto gasta en promedio un cliente por compra (ticket promedio)?
- ¿Cuánto se vendió en cada ciudad?
- ¿Cuántas unidades se vendieron de cada producto?
- ¿Cuáles son los 3 productos que más dinero generaron?
- ¿Cómo le fue a la tienda en un día específico (incluyendo días sin ventas)?
- ¿Qué clientes son recurrentes?
- ¿Cuál es el producto estrella de cada ciudad (según apariciones, conservando el primero en empate)?
- ¿Qué combo de regalo puede armarse según un presupuesto objetivo?
- ¿Qué cliente califica para cupón?
- ¿Cuál fue la mejor semana de septiembre (ventana deslizante de 7 días)?
- ¿Cuál es la mejor combinación de productos dentro de un presupuesto (dos punteros)?

## 🚀 Cómo ejecutarlo

**Requisito:** Node.js (versión LTS). No necesita instalar dependencias.

```bash
git clone https://github.com/DaniloTangarife/cafe-origen-analitica.git
cd cafe-origen-analitica
node src/reporte.js
node src/reporte.js 10000
node src/reporte.js 100000
time node src/reporte.js 100000
```

## 🗂️ Estructura

| Archivo | Para qué sirve |
| --- | --- |
| `src/datos.js` | Arreglo `ventas` con los 12 registros originales (con sus errores). |
| `src/analitica.js` | Funciones de análisis: con ciclos, con métodos de arreglo, agrupaciones y rankings. |
| `src/explorar.js` | Exploración inicial de los datos. |
| `src/probar.js` | Pruebas de los indicadores con arreglo completo, de un elemento y vacío. |
| `src/verificar.js` | Compara cada versión con ciclo contra su versión con métodos. |
| `src/depurar.js` | Reproduce los dos errores reportados y demuestra que están corregidos. |
| `src/reporte.js` | Reporte de negocio por consola (v1.0). |
| `src/medir-memoria.js` | Compara cadena de métodos vs. recorrido único (`totalCiudadUnaPasada`). |
| `src/medir-informe.js` | Mide el tiempo de las funciones del motor con 10.000 ventas. |
| `src/medir-optimizacion.js` | Compara `clientesRecurrentes` (original vs. Set vs. Map). |
| `src/probar-combos.js` | Verifica combos por presupuesto y producto estrella por ciudad. |
| `src/probar-estrategias.js` | Verifica ventana deslizante (mejor semana) y dos punteros (presupuesto). |
| `RENDIMIENTO.md` | Complejidades asintóticas, mediciones, proyecciones, riesgos y comparativa v0.1 / v0.2 vs. v1.0. |
| `bitacora.md` | Diccionario de datos, casos borde, pseudocódigo, trazas y registro de depuración. |

## 🏷️ Versiones

- **v0.1:** Base inicial del reporte y funciones descriptivas (sin recurrencia de clientes).
- **v0.2:** Incorpora análisis de clientes recurrentes (con enfoque inicial de comparaciones cuadráticas).
- **v1.0:** Optimiza recurrencia con `Set`/`Map`, combos y frecuencias en tiempo lineal esperado, ventana deslizante y dos punteros para cumplir el reporte completo en menos de 5 segundos con 100.000 ventas.

## 🧪 Pruebas y medición

```bash
node src/explorar.js            # estructura de los datos
node src/probar.js              # pruebas de los indicadores
node src/verificar.js           # ciclo vs. métodos (todo debe decir OK)
node src/depurar.js             # reproducción de los errores reportados
node src/medir-memoria.js       # cadena de métodos vs. una pasada
node src/medir-informe.js       # tiempos por función (n = 10.000)
node src/medir-optimizacion.js  # original vs. Set vs. Map
node src/probar-combos.js       # combos y producto estrella por ciudad
node src/probar-estrategias.js  # ventana deslizante y dos punteros
```

## 📌 Decisiones importantes

- Los datos originales **no se modifican**; la limpieza (espacios, mayúsculas, cantidad 0) se hace dentro de las funciones y está documentada en la bitácora.
- Con arreglos vacíos, las funciones devuelven `0`, `{}`, `[]` o `null`, nunca `NaN`.
- El detalle de complejidades, tiempos reales, proyecciones y comparativas antes/después está documentado en [RENDIMIENTO.md](./RENDIMIENTO.md).