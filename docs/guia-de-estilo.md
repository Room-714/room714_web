# Guía de estilo tipográfica

Cómo se escribe y se alinea el texto en las páginas públicas de room714.com, en
castellano y en inglés. El panel de administración queda fuera.

Los valores viven en `app/globals.css`: los tokens en `@theme` y las clases
`t-*` en `@layer components`. Un componente público usa esas clases y no escribe
tamaños (`text-xl`), pesos (`font-black`) ni familias (`font-hand`) por su
cuenta. Lo vigila `app/lib/guiaDeEstilo.test.js`.

## Familias

| Uso | Familia | Peso |
|---|---|---|
| Títulos (H1–H4), números, botones | Montserrat Alternates | 700 |
| Menú | Montserrat Alternates | 400; 700 en la página activa |
| Texto | Gantari | 400; 700 para la negrita |
| Acento manuscrito | Mynerve | 400 |

No se añade ninguna familia ni ningún otro peso. Un peso que no está cargado
sale como negrita falsa, dibujada por el navegador.

## Escala

De 1024 px en adelante se aplica el tamaño de escritorio; por debajo, el de móvil.

| Nivel | Clase | Escritorio | Móvil | Para qué |
|---|---|---|---|---|
| H1 | `t-h1` | 60 | 36 | Titular de la página |
| H2 | `t-h2` | 48 | 30 | Título de sección |
| H3 | `t-h3` | 30 | 24 | Título dentro de una sección |
| H4 | `t-h4` | 24 | 20 | Título de tarjeta pequeña, de pregunta o de página legal |
| Destacado | `t-destacado` | 30 | 24 | Una frase que lleva el mensaje de la sección |
| Entradilla | `t-entradilla` | 24 | 20 | El párrafo que sigue a un H1 o a un H2 |
| Texto | `t-texto` | 18 | 16 | Todo lo demás |
| Pequeño | `t-pequeno` | 16 | 14 | Notas, etiquetas, «ver también», fechas |
| Legal | `t-legal` | 14 | 12 | Copyright, avisos, tablas de cookies |
| Acento grande | `t-acento` | 36 | 28 | Frase manuscrita junto a un título |
| Acento pequeño | `t-acento-sm` | 24 | 20 | Rótulo manuscrito |

Piezas que reutilizan esos tamaños:

| Clase | Tamaño | Para qué |
|---|---|---|
| `t-numero` | H4 | 01, 02…, viñetas y el «+» de las preguntas |
| `t-cifra` | H3 | Cifras de resultados |
| `t-cifra-lg` | H1 | Resultado de la calculadora |
| `t-boton` | Pequeño | Botones |
| `t-menu` | Pequeño | Menú y enlaces de volver |

La negrita dentro de un texto se pone con `font-bold`. El color, con las
utilidades de siempre: la guía no cambia ninguno.

El cuerpo de los artículos del blog llega como HTML del editor. Sus títulos,
párrafos y citas toman los mismos tamaños desde `.prose`, en `app/globals.css`.

## Títulos y jerarquía

- Un solo H1 por página, con `t-h1`.
- La etiqueta HTML la decide la jerarquía, sin saltos: después de un H2 va un H3.
- El estilo es el de su nivel. Puede ser menor si el hueco lo pide, nunca mayor.
  Hoy pasa en las tarjetas del blog y de los valores (H3 con `t-h4`), las del
  índice de casos (H2 con `t-h3`), los apartados de las páginas legales y los de
  Hablemos (H2 con `t-h4`).

## Acento manuscrito

- Solo frases cortas: 8 palabras como máximo y una por sección.
- Siempre en rojo de marca. La clase ya lo pone.
- Nunca en H1–H4 ni en el texto que lleva el mensaje. Si la frase es más larga o
  hace falta para entender la sección, va en `t-destacado`.
- Nunca en negrita: Mynerve solo tiene peso 400.

## Alineación

Todo va a la izquierda: titulares, párrafos, botones y cierres de página.

Solo hay dos excepciones, alineadas a la derecha en todos los anchos, también en
móvil:

1. El bloque de vídeo (`app/components/BloqueVideo.js`): título, descripción,
   vídeo y botón pegados al borde derecho del contenedor. El vídeo mantiene su
   ancho máximo de 896 px.
2. En Cómo trabajamos, el título y el párrafo de «Diseño y desarrollo de
   producto digital». Sus tarjetas siguen a la izquierda.

Los párrafos alineados a la derecha llevan `max-w-lectura`, unas 75 letras por
línea.

El texto centrado queda para el interior de los controles: botones, pastillas y
opciones de un formulario.

## Lo que sigue en `app/lib/layout.js`

Canal lateral, aire entre secciones, colores y tarjetas. Esta guía sustituye a su
apartado de tipografía, que decía otra cosa:

| Antes, en `layout.js` | Ahora |
|---|---|
| `DISPLAY`: de 60 a 128 px para portadas | No existe. El máximo es el H1: 60 / 36 |
| `TITULAR`: 30, 36 y 48 px para H1 y H2 | H1 y H2 son niveles distintos: 60 / 36 y 48 / 30 |
| `SUBTITULAR`: 20, 24 y 30 px para títulos internos y entradillas | H3, destacado y entradilla, cada uno con su clase |
| `CUERPO`: 16, 18 y 24 px | Texto: 18 / 16 |
| `MICRO`: 14 y 16 px | Pequeño, 16 / 14, y además legal, 14 / 12 |
| Tres o cuatro tramos por tamaño | Dos: móvil y escritorio, con el corte en 1024 px |
| La familia y el peso se elegían en cada uso | Van dentro de la clase |
| El texto nunca se estrecha | Sigue así, salvo los párrafos alineados a la derecha |
