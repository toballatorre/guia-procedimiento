# Prepara tu procedimiento: la guía del paciente y su familia

Challenge UC Christus, Problema 4 (front-end y UX/UI). Es una guía en el celular para preparar una cirugía ambulatoria: qué hacer, cuándo y dónde, en lenguaje claro y pensada para adultos mayores.

> **Datos 100 % ficticios.** Las instrucciones son ejemplos del desafío, no indicaciones médicas reales.

**Demo publicada:** https://guia-procedimiento.vercel.app · **Código:** este repositorio

<p>
  <img src="docs/capturas/celular-2-inicio.png" alt="Inicio en el celular: el siguiente paso con su hora grande y el botón «Ya lo hice»" width="220">
  <img src="docs/capturas/celular-3-inicio-ayuno.png" alt="Inicio durante el ayuno: «Última comida», «Hora límite» y «Ya empezó»" width="220">
  <img src="docs/capturas/celular-4-plan-con-cambio.png" alt="Plan completo con el cambio de fecha: «Antes» y «Ahora» en cada paso" width="220">
</p>

## El problema que prioricé

La hoja impresa de tres páginas falla justo donde más importa: **a qué hora dejar de comer, qué medicamento suspender y qué llevar**. Si la persona se equivoca, la cirugía se suspende. Si la fecha cambia, nadie sabe qué instrucciones cambiaron.

Por eso prioricé a la **persona mayor que abre la guía en su celular y necesita saber qué hacer ahora**. Todo lo demás (el plan completo, el acompañante, la enfermería) se ordena alrededor de esa pregunta.

## Cómo recorrer la demo

La demo parte con una **hora simulada**: el lunes 11 de enero de 2027 a las 09:00, la hora de referencia de la lista de enfermería. El botón flotante **«Demo»** (abajo a la derecha) mueve la hora y aplica el cambio de fecha.

| Qué probar | Dónde |
| --- | --- |
| Entrar con un código (acepta minúsculas y espacios) | `/` → escribe `cir-4821`. También existen `CIR-5530` y `CIR-6107`. |
| El siguiente paso, «Ya lo hice» y el diálogo «Deshacer» / «Confirmar (10)» | `/plan/CIR-4821` |
| CA1 y el ayuno en curso | «Demo» → «Martes 12 de enero, 00:00 (ayuno)». También puedes marcar los pasos anteriores en el plan. |
| CA3: cambio de fecha con «Antes» y «Ahora» | «Demo» → «Aplicar cambio de fecha» → «Ver qué cambió» |
| La vista del acompañante, la dirección N°231 y compartir | `/plan/CIR-4821/acompanante` |
| CA7: lista «Necesita ayuda» | `/enfermeria` o `/enfermeria?ahora=2027-01-11T09:00` |
| Sin internet | Abre [la app publicada](https://guia-procedimiento.vercel.app) una vez, espera el aviso «Puedes usar la guía sin internet», desconéctate y recarga. En el iPhone: Safari → Compartir → «Agregar a pantalla de inicio». |

La hora elegida se mantiene al recargar o al escribir otra URL, mientras la pestaña siga abierta.

## Cómo correrlo

Requiere Node 22.22 o superior.

```bash
npm install
npm run dev                     # http://localhost:5173
npm test                        # 188 pruebas de lógica, estado, componentes y pantallas (Vitest)
npm run typecheck               # chequeo de tipos
npm run build && npm run preview   # build de producción (aquí funciona el modo sin conexión)
npx playwright install chromium    # solo la primera vez
npm run test:e2e                # 62 pruebas de interfaz, CA3 a CA7 (Playwright + axe)
```

En PowerShell, en vez de `&&` usa `;` o corre los comandos uno por uno.

## Respuesta para la defensa

**¿Qué quitaste de la pantalla para que una persona mayor encontrara su siguiente paso más rápido?**

En el inicio quité **la lista completa de pasos, el reloj, los datos del centro y los términos médicos**. Quedan un paso, su hora en grande con una frase completa («Desde las 00:30 del martes 12 de enero») y un solo botón: «Ya lo hice». El resto está a un toque, en «Ver todo el plan» y «Para tu acompañante».

También quité palabras que confundían. «No hacer» sobre «Última comida» se leía como «no hagas tu última comida», así que ahora dice **«Hora límite»**. En vez de un reloj, la persona lee «Tu cirugía es mañana a las 08:30».

## Pantallas

| Ruta | Pantalla | Historia |
| --- | --- | --- |
| `/` | Ingreso del código, con error en palabras y el foco de vuelta en el campo | HU1 |
| `/plan/:código` | Siguiente paso, avance y aviso de cambio de fecha | HU2, HU3, HU5 |
| `/plan/:código/todo` | Plan completo agrupado por día, con casillas y «Antes» / «Ahora» | HU1, HU3, HU5 |
| `/plan/:código/acompanante` | Cuándo llegar, dirección N°231, recepción, qué llevar y «Compartir el plan» | HU4 |
| `/enfermeria` | «Necesita ayuda»: tabla en escritorio, tarjetas en el celular | HU6 |

Hay más capturas en [`docs/capturas/`](docs/capturas/): ingreso, diálogo de confirmación, acompañante y enfermería en el celular, y el inicio con cambio y la enfermería en escritorio.

## Decisiones

Cada decisión tiene la alternativa que descarté y por qué. Las de diseño vienen de los wireframes de baja fidelidad (Figma), ajustadas por lo que aprendí al construir y probar.

### Diseño

| # | Decisión | Alternativa descartada | Razón |
| --- | --- | --- | --- |
| D1 | Se entra con el código de cirugía, sin cuenta | Login por perfiles | Una persona mayor solo escribe un código. Es aceptable porque los datos son ficticios; en producción habría que sumar el RUT o un código por SMS. |
| D2 | El inicio muestra un solo paso, una hora y un botón | La lista completa en el inicio | La persona encuentra lo siguiente sin buscar. Es la respuesta de la defensa. |
| D3 | El plan se agrupa por día | Una lista plana con la fecha completa en cada paso | Hay menos fechas que leer y la hora queda en primer plano. |
| D4 | El tipo de paso lleva icono y palabra: «Hacer», «Hora límite», «Llevar», «Importante» | Colores por tipo | Cumple R6. Las etiquetas no tienen borde de pastilla para que no parezcan botones. |
| D5 | «Hora límite» en vez de «No hacer» | Dejar «No hacer» | Junto a títulos como «Última comida», «No hacer» parecía decir «no comas tu última comida». El texto del paso explica qué dejar de hacer. |
| D6 | El cambio de fecha dice «Antes» y «Ahora» en palabras | Solo un tachado o un color | El tachado solo refuerza la palabra. |
| D7 | Un paso «no hacer» cuya hora llegó dice «Ya empezó»; uno «hacer» o «llevar» dice «Atrasado» | «Atrasado» en todos | El ayuno no está atrasado: está en curso. Decirle «atrasado» a quien lo está haciendo bien lo asusta. |
| D8 | «Ya lo hice» marca el paso y abre un diálogo «Deshacer» / «Confirmar (10)» que confirma solo a los 10 segundos. Los botones ocupan todo el ancho, con «Confirmar» abajo, donde su color cierra el diálogo | Un «¿Seguro?» que bloquea, o marcar sin red de seguridad | Corrige un toque por error sin agregar un paso obligatorio. El foco parte en «Confirmar», Escape deshace y el lector de pantalla anuncia «Se confirmará en 10 segundos» una sola vez. |
| D9 | El acompañante ve una vista simple del mismo plan | Una cuenta aparte | Ve solo lo que organiza: llegada, dirección, recepción y qué llevar. |
| D10 | Enfermería: tabla en escritorio y tarjetas en el celular | Una tabla con desplazamiento horizontal | Una tabla ancha no cumple CA4. |
| D11 | El paciente no ve un reloj, sino «Tu cirugía es mañana a las 08:30». Enfermería sí ve «Revisado a las 09:00 del lunes 11 de enero» | Un reloj en todas las vistas | El celular ya muestra la hora. A la enfermera sí le sirve, porque la regla de 24 horas depende de ella. |
| D12 | Si cambia la fecha, un paso marcado cuya nueva hora todavía no llega se desmarca, y la app dice por qué («Lo habías marcado. Con la nueva fecha todavía no te toca»). Si la nueva hora ya pasó, sigue marcado con «Ya lo marcaste. Revisa la nueva hora». «Suspender el medicamento indicado» nunca se desmarca | Dejar todos los pasos marcados, o desmarcarlos todos | Si la cirugía se atrasa, el ayuno, la ducha o la llegada vuelven a tocar a la nueva hora: dejarlos marcados diría que ya están hechos. Lo que ya pasó no se puede repetir, así que no se toca. Desmarcar el medicamento podría leerse como «ya puedes tomarlo», y eso solo lo decide el equipo médico; como los datos no traen un campo para esto, se reconoce por su `paso_id` (S1). La primera versión dejaba todo marcado; se cambió tras revisar el flujo. |
| D13 | «Llama al centro», sin número | Inventar un teléfono | Los datos no traen teléfonos, y no se inventan datos. |
| D14 | Los controles de la demo van en un botón flotante pequeño «Demo» que abre un panel | Una barra fija al pie, o una barra al final de la página | La barra fija tapaba «Ya lo hice» en el celular (axe: WCAG 2.5.8 y 2.4.11). Una barra al final de la página obligaba a buscarla. El botón ocupa poco espacio y la página deja lugar al final. |
| D15 | La demo parte el 11-01-2027 a las 09:00, con momentos preparados | Partir con la hora real | Con la hora real, las cirugías de enero están a semanas: todo saldría pendiente y la lista de enfermería vacía. |
| D16 | La hora elegida se guarda por pestaña (`sessionStorage`) | No guardarla, o guardarla para siempre (`localStorage`) | Al escribir otra URL la hora no se pierde, y una pestaña nueva parte otra vez en la hora de la demo, así que CA7 siempre se ve igual. |
| D17 | La barra superior solo aparece dentro de una cirugía, con un único enlace «Cambiar código», y en enfermería, con «Ingresar un código». En «/» no hay barra. La pantalla del código lista «Abiertos en este celular» (hasta 5, con «Quitar») | Un enlace con el nombre de la app en todas las pantallas | El enlace del título no decía que era la forma de volver, hacía lo mismo que «Cambiar código» y en «/» apuntaba a la misma página. Quien acompaña a más de una persona no debería escribir el código cada vez. Se guarda solo el código, que es ficticio, y se puede quitar en un celular compartido. |

### Técnicas

| # | Decisión | Alternativa descartada | Razón |
| --- | --- | --- | --- |
| T1 | La lógica vive en funciones puras en `src/domain` | Calcular fechas dentro de los componentes | Se prueba sin navegador: CA1 a CA3 y CA7 quedan probados en milisegundos. |
| T2 | `now` llega como parámetro y por `ClockContext` | Llamar a `new Date()` donde se necesite | Sin hora simulada no se puede probar CA7 ni hacer la demo. |
| T3 | `@date-fns/tz` con `TZDate` en America/Santiago | `date-fns-tz` o `Intl` a mano | Es el complemento oficial de date-fns 4 y respeta los cambios de hora. |
| T4 | Desfases en horas transcurridas | Restar horas de reloj | «8 horas de ayuno» deben ser 8 horas reales, también el día del cambio de hora (4 de abril de 2027, con prueba). |
| T5 | React Router en modo declarativo | Estado propio o modo framework | Cada pantalla tiene una URL para compartir, sin servidor. |
| T6 | Tres contextos de React y `localStorage`, con un envoltorio seguro | Redux o Zustand | El estado es pequeño. Si el navegador bloquea el guardado, la app sigue funcionando en memoria. |
| T7 | JSON dentro del bundle, leídos solo desde `src/api` | `fetch` a `/public` | Funciona sin conexión sin caché en tiempo de ejecución. La API simulada es síncrona porque los datos ya están cargados; para cambiar a una API real se vuelve `async` sin tocar el dominio. |
| T8 | Los CSV N°231 se leen tal cual (`?raw`) | Copiar los códigos a mano | Se usan las listas oficiales sin errores de transcripción: vía 2 = Avenida, comuna 13123 = Providencia, región 13 = Metropolitana. |
| T9 | CSS propio con tokens en rem, inspirado en Material 3 | Bootstrap, Tailwind o Material UI | Control total del contraste, del zoom al 200 % y del foco, con menos peso. Ajustado para adultos mayores: texto base de 18 px y botones de 48 px. |
| T10 | Vitest para la lógica y las pantallas; Playwright + axe para la interfaz real | Solo pruebas manuales o solo Lighthouse | CA3 a CA7 se repiten en cada cambio y quedan como evidencia en GitHub Actions. |
| T11 | La lista de enfermería usa solo `lista_enfermera` | Mezclarla con los 3 pacientes de la demo | El resultado esperado de CA7 sale exactamente de esa lista. |
| T12 | Fuentes del sistema, con Roboto primero | Descargar Roboto | No hay nada que descargar, funciona sin conexión y carga rápido en celulares antiguos. |
| T13 | Una prueba de contraste lee `tokens.css` | Revisar el contraste a mano una vez | Si alguien cambia un color y rompe el contraste AA, la prueba falla (21 pares). |
| T14 | Código en inglés; campos de los JSON y textos de la interfaz en español | Todo en español, o traducir los campos | Es la convención de React y TypeScript. Los campos quedan como en los archivos para compararlos con el brief. |
| T15 | `vite-plugin-pwa` en modo `generateSW`, con aviso «Puedes usar la guía sin internet» una sola vez | Un service worker propio, o no avisar | Basta con precachear el build. Sin aviso nadie sabe que funciona sin red, y repetirlo sería ruido. |
| T16 | Una rama y un pull request por fase, con CI en cada uno | Commits directos a `main` | Cada fase se revisó antes de fusionarla. |

## Accesibilidad

- **R5 / CA4.** Una columna, sin anchos fijos. Todas las rutas se prueban a 360 px con el texto al 200 %: sin desplazamiento horizontal ni texto cortado.
- **R6 / CA5.** Funciona completa con teclado: enlace «Saltar al contenido», foco visible de 3 px y casillas nativas. Al cambiar de pantalla, el foco va al título.
- **Estados sin color.** «Hecho», «Ya empezó», «Atrasado», «Cambió la hora» e «Importante» llevan icono y palabra.
- **Lector de pantalla.** HTML semántico, regiones con título, y anuncios con `role="status"` al marcar o desmarcar un paso, al copiar el enlace y con el aviso sin conexión.
- **CA6.** axe (WCAG 2.2 A y AA) en las 5 rutas, con y sin cambio de fecha, en escritorio y celular: cero errores críticos o serios.
- **Contraste.** Todos los pares de color cumplen AA, y una prueba lo comprueba.

## Pruebas

| Tipo | Cantidad | Qué cubre |
| --- | --- | --- |
| Lógica de fechas (Vitest) | 11 de aceptación + 18 de borde | CA1, CA2, CA3 y CA7, leídos de `ejemplos_aceptacion.json`. Bordes: desfase de −11,5 h, cambios de hora de 2027 y límite exacto de 24 h. |
| Textos, estado, componentes y pantallas (Vitest + Testing Library) | 141 | Frases de fecha, «Ya empezó» y «Atrasado», guardado y sus fallas, diálogo, botón «Demo» y las 5 pantallas con los datos reales. |
| Interfaz (Playwright + axe) | 62 | CA3 a CA7 en escritorio y en un celular de 360 px, y el modo sin conexión. |

Cada archivo de pruebas empieza con un comentario **What / Why / Covers**. El detalle está en [`tests/README.md`](tests/README.md). GitHub Actions corre todo en cada pull request.

**Lo que encontraron las pruebas:** con el texto al 200 %, la lista de enfermería se salía 39 px en el celular. Además, la barra de demo fija tapaba «Ya lo hice». Las dos cosas se corrigieron (D14).

## Revisión durante el desarrollo

No alcancé a probar con un adulto mayor real. Lo que sí hubo fue una revisión constante de cada fase en el navegador, y estos cambios salieron de ahí:

- Un código inexistente en la URL no mostraba nada → ahora aparece «No encontramos esa cirugía», con un enlace para escribir otro código.
- «No hacer» sobre «Última comida» confundía → ahora dice «Hora límite» (D5).
- Al cambiar de pantalla escribiendo la URL, la hora simulada volvía al inicio → ahora se guarda por pestaña (D16).
- La barra de demo tapaba contenido → ahora es un botón flotante (D14).
- En el plan, el diálogo de confirmación tenía «Deshacer» como opción por defecto → se cambió a «Confirmar (10)», con la cuenta regresiva visible, antes de programarlo (D8).

## Uso de IA

Construí el proyecto con **Claude (Anthropic) como par de programación**, a través de Claude Code. Así se repartió el trabajo:

- **Lo que hizo la IA:** propuso la arquitectura y el plan por fases, escribió el código, las pruebas y la documentación, verificó los datos (por ejemplo, revisó a mano los 8 casos de CA7 antes de programarlos) y abrió un pull request por fase.
- **Lo que decidí yo:** el stack, el estilo visual, cada decisión de diseño de la tabla anterior (varias cambiaron después de probarlas, como D5, D8, D14 y D16), y la revisión y fusión de cada pull request.
- **Cómo lo controlé:** cada regla tiene pruebas que leen los resultados esperados directamente de `ejemplos_aceptacion.json`, sin copiarlos a mano. Además, las pruebas de interfaz corren en GitHub Actions. Ningún dato se inventó: lo que no está en los archivos, como teléfonos o nombres de pacientes, no aparece en la app.

## Estructura

```
src/api/         API simulada: el único lugar que lee los datos
src/data/        JSON y CSV del desafío, sin cambios
src/domain/      lógica pura: fechas, plan, cambios, enfermería, N°231, textos
src/state/       reloj inyectable, pasos marcados, cambio de fecha aplicado
src/hooks/       datos listos para cada pantalla
src/components/  piezas reutilizables (tarjeta, fila, diálogo, botón «Demo»…)
src/pages/       las 5 pantallas
src/styles/      tokens.css, base.css, components.css
tests/unit/      Vitest
tests/e2e/       Playwright + axe
docs/capturas/   capturas en celular y escritorio
```

## Fuera de alcance

Según el brief, la app no incluye autenticación real, notificaciones reales ni contenido médico real. El código de cirugía basta para entrar solo porque los datos son ficticios.
