# Pruebas

Las pruebas son la evidencia de lo que el brief pone primero: **fechas correctas** (R1, R3, R7) y **accesibilidad** (R5, R6). Corren en unos 3 segundos con `npm test`.

Muchas usan `it.each`: una sola prueba escrita una vez que se repite con varias filas de datos. Por eso el total de casos es mayor que el número de pruebas escritas.

Cada archivo empieza con un comentario **What / Why / Covers** que dice qué prueba, por qué existe y qué regla o criterio cubre.

## Unitarias (`tests/unit/`, Vitest)

| Archivo | Casos | Qué cubre | Por qué existe |
| --- | --- | --- | --- |
| `acceptance.test.ts` | 11 | CA1, CA2, CA3, CA7 | Son los casos que revisa el jurado. Los valores esperados se leen de `ejemplos_aceptacion.json`, sin copiarlos a mano. |
| `rules.test.ts` | 18 | R1, R2, R7 | Bordes que los datos no traen: desfase de −11,5 h, cambios de hora de abril y septiembre de 2027, límite exacto de 24 h, empates de hora. |
| `format.test.ts` | 16 | R4, CA1, CA2, T13 | Los textos que lee la persona: «Desde las 00:30 del martes 12 de enero», la versión corta «Desde las 00:30», «el miércoles 13 de enero a las 10:00», «la 01:00», «hoy» y «mañana», plurales. |
| `stepStatus.test.ts` | 6 | R2, R4 | «Ya empezó» para el ayuno en curso y «Atrasado» para hacer o llevar con la hora pasada, para no decirle a la persona que se atrasó cuando lo está haciendo bien. |
| `contrast.test.ts` | 22 | R6, CA6, T19 | 21 pares de color contra WCAG AA, leídos de `tokens.css`, más un chequeo de lectura. |
| `components.test.tsx` | 15 | R2, R3, R4, R6, HU2, HU3, HU5 | Las piezas de las pantallas por separado: icono + palabra, etiqueta unida a su control, «Antes» y «Ahora» en palabras, «Hecho» además del tachado, «Hora límite» en vez de «No hacer». |
| `confirmDialog.test.tsx` | 7 | R6, CA5, HU3 | El diálogo «Deshacer» / «Confirmar (10)»: confirma solo en 0, los dos botones funcionan de inmediato, «Confirmar» va abajo y el foco parte ahí, Escape deshace y el aviso se lee una vez. |
| `demoBar.test.tsx` | 5 | CA3, CA7, T12 | El botón flotante «Demo» y su panel: la hora simulada en el nombre del botón, abrir y cerrar (también con Escape, con el foco de vuelta en el botón), mover la hora, pasar a hora real y aplicar el cambio de fecha. Es lo que usa quien evalúa. |
| `pages.test.tsx` | 19 | R2, R3, R4, R7, CA1, CA2, CA3, CA7, HU1–HU6 | Las 5 pantallas con los datos reales: el código con minúsculas, «Tu cirugía es mañana a las 08:30», «Ya lo hice» con el diálogo, el plan por día con «Antes» y «Ahora», la dirección decodificada, compartir y la lista de enfermería en orden de urgencia. |
| `offlineNotice.test.tsx` | 3 | Fase 6, R6 | El aviso «Puedes usar la guía sin internet»: aparece cuando la app quedó guardada, se anuncia sin mover el foco y no vuelve después de «Entendido». |
| `recentCodes.test.tsx` | 10 | HU1, R6, D17 | La barra superior solo existe dentro de una cirugía («Cambiar código») y en enfermería («Ingresar un código»), con ese único enlace (no hay barra en «/» ni en páginas de error); la lista «Abiertos en este celular»: orden, sin repetidos, máximo 5, guardada en el celular y «Quitar». |
| `redoSteps.test.tsx` | 8 | R3, HU3, HU5, D12 | Al cambiar la fecha, un paso marcado cuya nueva hora todavía no llega se desmarca y la app dice por qué; si la hora ya pasó (también en el minuto exacto) sigue marcado; «Suspender el medicamento indicado» nunca se desmarca; «Volver a la fecha original» lo marca de nuevo. |
| `routes.test.tsx` | 14 | R6, CA5, HU1 | Cada ruta abre su pantalla, código inexistente, 404, foco al cambiar de pantalla y «Saltar al contenido». |
| `state.test.tsx` | 18 | R2, R3, R7, HU3, HU5, HU6 | Hora simulada (y que se mantenga al escribir otra URL o recargar), marcar y desmarcar, guardado en el navegador, fallas del guardado, cambio de fecha y lista de enfermería. |
| `patients.test.ts` | 9 | HU1 | Buscar por código con minúsculas y espacios; códigos que no existen. |
| `data.test.ts` | 7 | R8, N°231 | Que los JSON tengan la forma que espera el código y que la dirección se decodifique. |

## De interfaz (`tests/e2e/`, Playwright + axe)

Corren contra el build de producción (`vite preview`) en dos proyectos: **escritorio** (Chromium) y **celular-360** (360 px de ancho, táctil). Son la evidencia de lo que jsdom no puede medir: el ancho real, el foco visible y la revisión automática de accesibilidad.

```bash
npx playwright install chromium   # solo la primera vez
npm run test:e2e
```

Si tu máquina ya tiene Chromium, puedes usarlo con `PW_CHROMIUM_PATH=/ruta/a/chromium npm run test:e2e`.

| Archivo | Casos | Qué cubre | Por qué existe |
| --- | --- | --- | --- |
| `ca3-date-change.spec.ts` | 4 (2 × 2 proyectos) | R3, CA3, HU5 | Aplicar el cambio desde la barra de demo y leer «Antes» y «Ahora» en la última comida y la llegada; el aviso sigue al recargar y se puede quitar. Es el camino exacto que sigue quien evalúa. |
| `ca4-reflow.spec.ts` | 22 (11 × 2) | R5, CA4 | Las 5 rutas, con y sin cambio, y el panel de demo abierto, a 360 px con el texto al 200 %: sin desplazamiento horizontal y sin texto cortado. |
| `ca5-keyboard.spec.ts` | 4 (solo escritorio) | R6, CA5, HU3 | «Saltar al contenido» con el primer Tab, llegar a una casilla y marcarla con Espacio, foco visible, el diálogo con Enter y Escape, y el código enviado con Enter. |
| `ca6-axe.spec.ts` | 24 (12 × 2) | R5, R6, CA6 | axe (WCAG 2.2 A y AA) en las 5 rutas con y sin cambio (con el botón «Demo» flotando encima), el panel de demo abierto y el diálogo: cero errores críticos o serios. |
| `offline.spec.ts` | 4 (2 × 2) | Fase 6, R8 | El manifiesto tiene nombre, colores e iconos de 192 y 512 px. Después de la primera visita, la guía abre sin internet, también en una ruta que no se abrió antes, y se puede marcar un paso. |
| `ca7-nurse.spec.ts` | 4 (2 × 2) | R7, CA7, HU6 | `/enfermeria?ahora=2027-01-11T09:00` muestra PAC-067, PAC-070 y PAC-063 en ese orden, también como tarjetas en el celular; al mover la hora, la lista queda vacía. |

En total son 62 casos (más 4 omitidos a propósito: el teclado no se prueba en el celular). En GitHub Actions corren en un trabajo aparte (`e2e`), y si fallan, el reporte queda como artefacto del run.

## Al agregar pruebas

Cada archivo nuevo lleva su comentario **What / Why / Covers** y una fila en esta tabla.
