# Pruebas

Las pruebas son la evidencia de lo que el brief pone primero: **fechas correctas** (R1, R3, R7) y **accesibilidad** (R5, R6). Corren en unos 3 segundos con `npm test`.

Muchas usan `it.each`: una sola prueba escrita una vez que se repite con varias filas de datos. Por eso el total de casos es mayor que el número de pruebas escritas.

Cada archivo empieza con un comentario **What / Why / Covers** que dice qué prueba, por qué existe y qué regla o criterio cubre.

## Unitarias (`tests/unit/`, Vitest)

| Archivo | Casos | Qué cubre | Por qué existe |
| --- | --- | --- | --- |
| `acceptance.test.ts` | 11 | CA1, CA2, CA3, CA7 | Son los casos que revisa el jurado. Los valores esperados se leen de `ejemplos_aceptacion.json`, sin copiarlos a mano. |
| `rules.test.ts` | 18 | R1, R2, R7 | Bordes que los datos no traen: desfase de −11,5 h, cambios de hora de abril y septiembre de 2027, límite exacto de 24 h, empates de hora. |
| `format.test.ts` | 12 | R4, CA1, CA2, T13 | Los textos que lee la persona: «Desde las 00:30 del martes 12 de enero», «la 01:00», «hoy» y «mañana», plurales. |
| `contrast.test.ts` | 22 | R6, CA6, T19 | 21 pares de color contra WCAG AA, leídos de `tokens.css`, más un chequeo de lectura. |
| `routes.test.tsx` | 14 | R6, CA5, HU1 | Cada ruta abre su pantalla, código inexistente, 404, foco al cambiar de pantalla y «Saltar al contenido». |
| `state.test.tsx` | 15 | R2, R3, R7, HU3, HU5, HU6 | Hora simulada, marcar y desmarcar, guardado en el navegador, fallas del guardado, cambio de fecha y lista de enfermería. |
| `patients.test.ts` | 9 | HU1 | Buscar por código con minúsculas y espacios; códigos que no existen. |
| `data.test.ts` | 7 | R8, N°231 | Que los JSON tengan la forma que espera el código y que la dirección se decodifique. |

## De interfaz (`tests/e2e/`, Playwright + axe)

Llegan en la fase 5: CA3 a CA7 en un navegador real.

## Al agregar pruebas

Cada archivo nuevo lleva su comentario **What / Why / Covers** y una fila en esta tabla.
