# Prepara tu procedimiento: la guía del paciente y su familia

Challenge UC Christus, Problema 4. Guía en el celular para preparar una cirugía ambulatoria: qué hacer, cuándo y dónde, en lenguaje claro.

> Datos 100 % ficticios. Las instrucciones son ejemplos del desafío, no indicaciones médicas reales.

## Estado

| Parte | Estado |
| --- | --- |
| Lógica de fechas (R1, R2, R3, R7) | Lista, con pruebas |
| Estilos (tokens, base, componentes) | Listos, con prueba de contraste AA |
| Estructura de la app y rutas | Lista |
| Estado, API simulada y componentes | Listos, con pruebas |
| Pantallas en React | Listas, con pruebas |
| Pruebas de interfaz (Playwright + axe) | Listas: CA3 a CA7 en escritorio y celular de 360 px |
| Modo sin conexión (PWA) | Listo: se instala y abre sin internet después de la primera visita |

## Cómo correrlo

Requiere Node 22.22 o superior.

```bash
npm install
npm run dev         # abre la app en http://localhost:5173
npm test            # pruebas de lógica y contraste (Vitest)
npm run typecheck   # chequeo de tipos
```

## Estructura

```
src/data/      JSON y CSV del desafío, sin cambios
src/domain/    lógica pura: fechas, plan, cambios, lista de enfermería, N°231, textos
src/styles/    tokens.css, base.css, components.css
tests/unit/    Vitest: CA1, CA2, CA3, CA7, casos de borde y contraste
preview/       vista previa estática de los estilos
```

## Decisiones

Las decisiones técnicas y de diseño (decisión, alternativa descartada, razón) están en el documento de arquitectura del proyecto. Se copiarán aquí al cerrar la entrega.
