# Revisión SEO de noviembre de 2026 · cambios de diciembre

Rama `seo/diciembre-2026`. Nada desplegado ni escrito en la base de datos. Todo lo de aquí sale del código y de datos locales: el fixture de posts del 05/10 (`seo/fixtures/posts-publicados.json`), la copia de la consolidación del 30/08 (`backup-consolidacion-2026-08-30.json`), el sitemap del 16/11 y el `llms.txt` del 30/11 que guardó el último build local (`.next/`), y el historial de git. Ninguna consulta a www.room714.com ni a su base de datos.

## 1. Metadatos de tres posts

Cómo salen hoy: el `<title>` es `metaTitle` (o, si está vacío, el título completo) más ` | Room 714`, la meta description es `metaDescription` y el **H1 es el campo `title`, que no sale de los metadatos**. Por eso el H1 no se toca: ya empieza por la búsqueda («Cómo Medir la Experiencia de Cliente en un Producto Digital…»).

El `metaTitle` actual no está en ningún dato local. `scripts/seo-aplicar-dic-2026.mjs` lo enseña junto al resto antes de escribir nada (ver *Cómo aplicarlo*).

### 1a. /en/blog/what-is-digital-product-discovery

312 impresiones, posición 9,3, 0 clics. Consultas: *digital product discovery*, *digital solution discovery*.

| | Antes | Después |
|---|---|---|
| title | `metaTitle` desconocido en local; si está vacío: «Digital Product Discovery: What It Really Is and Why Most Teams Get It Wrong \| Room 714» (88) | **Digital Product Discovery: The 4 Phases Explained \| Room 714** (60) |
| meta | The 4 phases of digital product discovery: problem space, user research, synthesis and experiments, plus the traps that waste budget. (133) | **Digital product and solution discovery in 4 phases: find the problem your customers really have and test the fix before paying to build it.** (139) |
| H1 | Digital Product Discovery: What It Really Is and Why Most Teams Get It Wrong | sin cambios |

Por qué: el title empieza por la búsqueda y promete lo que el post da (las 4 fases); la meta recoge *solution discovery*, pone al cliente en el centro y da un beneficio concreto (no pagar por construir lo equivocado).

### 1b. /es/blog/como-medir-la-experiencia-de-cliente-en-un-producto-digital

330 impresiones en la posición 55; la versión EN está en la 22. Consultas: *cómo medir la experiencia de cliente*, *como medir la experiencia del cliente*, *medición de experiencia de cliente*.

| | Antes | Después |
|---|---|---|
| title | `metaTitle` desconocido en local; si está vacío: «Cómo Medir la Experiencia de Cliente en un Producto Digital: Las Métricas que Importan (y las que Solo Tranquilizan al Equipo) \| Room 714» (136) | **Cómo medir la experiencia de cliente: métricas \| Room 714** (57) |
| meta | NPS, CSAT, tiempo en sesión: métricas que tranquilizan pero no informan. Cómo medir la experiencia de cliente en un producto digital con datos útiles. (150) | **Cómo medir la experiencia del cliente en un producto digital: qué métricas usar más allá del NPS y el CSAT y cómo convertir su medición en decisiones.** (150) |
| H1 | Cómo Medir la Experiencia de Cliente en un Producto Digital: Las Métricas que Importan (y las que Solo Tranquilizan al Equipo) | sin cambios (no sale de los metadatos y ya empieza por la búsqueda) |

El title lleva la consulta principal al principio y sin nada detrás que Google corte; la meta recoge las otras dos formas («del cliente», «medición»). No contiene la búsqueda reservada «experiencia de cliente producto digital» (de *Producto para tus clientes*).

**hreflang y canonical: correctos.** El post ES y el EN son el mismo `Post` (en el sitemap del 16/11 comparten fecha y `updatedAt` al milisegundo), y `generateMetadata` construye las dos URLs desde esa pareja con `buildAlternates`: canonical a sí misma, `hreflang` es y en recíprocos y `x-default` al inglés. No hace falta tocar nada.

**Por qué puede estar en la 55 con la EN en la 22** (hipótesis, sin datos de Search Console por consulta): en español el post compite con *Producto para tus clientes*, que lleva «experiencia cliente» en el title y «experiencia de cliente» en la meta, y con dos posts de noviembre del mismo cluster (puntos de ruptura de la app, 11/11, y customer journey, 18/11). En Search Console, *Rendimiento → consulta «cómo medir la experiencia de cliente» → Páginas* dice si Google alterna URLs.

### 1c. /es/blog/que-es-el-discovery-de-producto-digital (de la 8,4 a la 15,4)

Revisado, **sin cambios aplicados**.

- **Canonical y hreflang: correctos**, por el mismo motivo que en 1b (misma pareja ES/EN, mismo `Post`).
- **Canibalización: no hay otro post que persiga «discovery de producto digital».** Es el único con *discovery* en el title o el metaTitle. Los más cercanos son del mismo cluster pero de otra búsqueda: «Cómo validar una idea de producto digital» (02/11) y «Priorizar funcionalidades» (16/11, que solo nombra el discovery en la meta).
- **Lo que sí compite entre sí** es otra pareja del cluster: «Cómo validar una idea de producto digital» (02/11) y «Construir antes de validar» (26/05), cuyo metaTitle es «Validar una idea de producto antes de construir». Propuesta, sin aplicar: redirigir el de mayo al de noviembre, con 301 en `app/lib/seo/postsRedirigidos.mjs` (ES y EN).
- **Un dato a mirar:** el post (y su pareja EN) se modificó el 05/11 (`updatedAt`), dentro del periodo de la caída. Si fue el enlazador automático o una edición a mano, conviene comprobar qué cambió.
- **Riesgo nuevo:** el tema 7 de la tarea 4 («Discovery de producto digital: cómo validar antes de construir») sí canibalizaría este post. Ver la sección 4.

### Cómo aplicarlo

```
node --env-file=.env.local scripts/seo-aplicar-dic-2026.mjs           # simula: enseña antes/después y valida
node --env-file=.env.local scripts/seo-aplicar-dic-2026.mjs --apply   # escribe (una transacción)
```

Una conexión y dos consultas como mucho. Comprueba longitudes, búsquedas reservadas y que ningún otro post use ya esos textos; si algo falla no escribe. Guarda copia en `scripts/backups/` y se revierte con `--revertir=<copia> --apply`. La página del post es dinámica: el cambio se ve al momento, sin desplegar. Después, pedir reindexación de las dos URLs en Search Console.

## 2. Redirecciones 301 de las páginas con 404

Sin la lista de Search Console no puedo saber cuáles son las 20. Lo que sale de los datos locales:

### 2.1 Añadidas (en código, `next.config.mjs` vía sus dos listas)

| URL antigua | Destino | Dónde | Por qué daba 404 |
|---|---|---|---|
| `/es/que-hacemos` | `/es` | `RENOMBRADAS` (`app/lib/routes.mjs`) | Página eliminada el 04/09 tras un día en el sitemap. El commit anunciaba la 301 a la portada, pero no se añadió. |
| `/en/what-we-do` | `/en` | ídem | ídem |
| `/en/que-hacemos` | `/en` | ídem | Cruce de idioma que entonces resolvía por las guardas. |
| `/es/what-we-do` | `/es` | ídem | ídem |
| `/en/blog/user-research-dies-when-it-becomes-a-deliverable` | `/en/blog/user-research-the-asset-that-dies-the-moment-it-becomes-a-deliverable` | `POSTS_REDIRIGIDOS` (`app/lib/seo/postsRedirigidos.mjs`) | Nunca existió, pero lo enlazaban dos posts en inglés (auditoría de octubre). |

Los 4 posts de «diseño de producto vs UX» ya redirigían (3 orígenes por idioma hacia el principal) desde noviembre: no hacía falta nada.

Sin cadenas ni bucles: `app/lib/seo/redirecciones.test.js` carga la lista completa que sirve `next.config.mjs` y comprueba que todas son 301, que ningún destino es a su vez un origen, que no se repiten orígenes y que ningún origen tapa una página que existe.

### 2.2 La causa probable de la mayoría: un 404 en lugar de redirigir

Las fusiones y podas del blog no están en `next.config.mjs`: están en la tabla `PostRedirect` (125 filas esperadas: 59 de junio y 68 de la consolidación del 30/08, menos las 2 del modelo canónico, que se republicó). Reconstruida desde la copia y el plan de agosto, **todas acaban en un post publicado, sin cadenas ni bucles**.

El fallo está en la página del post. Desde el 25/09, `generateMetadata` llama a `notFound()` si el slug no es un post publicado, y la consulta a `PostRedirect` solo estaba en el componente de la página. Next resuelve los dos a la vez: si el `notFound()` llega antes, una URL fusionada responde 404 en vez de redirigir. Es exactamente el tipo de URL antigua que Google vuelve a rastrear y anota como 404.

**Comprobado en producción el 02/12/2026** (antes del arreglo), con `/es/blog/el-arte-de-decir-no`: sin agente de usuario y con el de `Google-InspectionTool` responde 308 a `/es/blog/la-trampa-de-la-escucha-activa-feedback-vs-vision`; con el de Bingbot responde **404**. Bingbot está en la lista de bots a los que Next envía los metadatos de forma bloqueante, y ahí el `notFound()` de los metadatos gana a la redirección. El fallo es real y depende de quién pregunta.

Corregido en `app/[lang]/blog/[slug]/page.js`: `generateMetadata` consulta `PostRedirect` antes de declarar el 404. Solo añade una consulta en las URLs que no existen. **Tras desplegar, comprobar** que los tres casos dan 308 (en PowerShell, `curl.exe`, no `curl`):

```
curl.exe -sI https://www.room714.com/es/blog/el-arte-de-decir-no
curl.exe -sI -A "Mozilla/5.0 (compatible; Google-InspectionTool/1.0)" https://www.room714.com/es/blog/el-arte-de-decir-no
curl.exe -sI -A "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)" https://www.room714.com/es/blog/el-arte-de-decir-no
```

### 2.3 Para completar las 20 con el export de Search Console

*Indexación → Páginas → «No se ha encontrado (404)» → Exportar.* Columnas necesarias:

| Columna del export | Para qué |
|---|---|
| **URL** (imprescindible) | Clasificarla: ya cubierta por 2.1, por `PostRedirect` (2.2), o nueva. |
| **Último rastreo** | Separar las que Google vio antes del 25/09 (404 real) de las posteriores (probablemente la carrera de 2.2). |

Útil, si se puede: la **página de referencia** de cada URL (Inspección de URLs → «Página de referencia»), para saber si el enlace roto está en nuestro contenido y corregirlo en origen. Con el CSV, cada URL nueva va a una fila de `RENOMBRADAS` (páginas) o de `POSTS_REDIRIGIDOS` (posts), con el formato de las de 2.1, y el test de 2.1 vigila cadenas y bucles.

## 3. Publicación duplicada en la página de empresa de LinkedIn (19 y 20/11)

**Qué pasó.** El 19/11 convivieron dos sistemas. Hasta las 11:48 seguía en producción el calendario antiguo de tomas: un artículo del miércoles publicaba su **toma 2 en la página de empresa el jueves a las 07:30**, y lo registraba en `LinkedInVariant.sent`. El post de origen fue el del miércoles 18/11, «Customer Journey: El Mapa de Dónde tu Producto Pierde al Usuario». A las 14:04 entró la publicación automática nueva (PR #103), que el viernes elige el mejor post de la semana y **usa su toma 2**. Eligió ese mismo artículo y esa misma toma, porque solo consultaba su propio registro (`LinkedInEnvio`), que estaba vacío.

**No fue** un reintento (solo reintentan en el mismo día) ni una doble ejecución del cron (`LinkedInEnvio` tiene un único por canal y día, y fueron días distintos). Fue la falta de un registro común de lo ya publicado.

Para confirmarlo en la BD (solo lectura):

```sql
SELECT v."postId", v."variant", v."sentAt", left(v."text", 60) FROM "LinkedInVariant" v
WHERE v."sent" AND v."sentAt" >= '2026-11-18';
SELECT "canal", "dia", "postId", "estado", "enviadoAt", left("texto", 60) FROM "LinkedInEnvio"
WHERE "dia" BETWEEN '2026-11-19' AND '2026-11-20';
```

**La protección** (`app/lib/linkedin/idempotencia.js`). En un canal no sale nada si, en los últimos 14 días, ya salió en ese mismo canal el mismo post de origen o el mismo texto (sin contar enlaces, UTM, mayúsculas ni espacios). Cuentan los tres registros: `LinkedInEnvio`, las tomas del calendario antiguo y el flujo de aprobación (`Post.linkedinPublicadoAt`). La página de empresa elige el mejor post de la semana que no haya salido ya, y si no queda ninguno no publica. El perfil hace lo mismo con su post. También el reintento de las 08:45 lo comprueba. Todo entra en la única lectura que ya hacía cada ejecución, sin cambios de esquema y sin tocar la frecuencia (empresa los viernes, perfil martes y jueves).

Tests: `app/lib/linkedin/idempotencia.test.js` y cinco casos en `app/api/cron/publish-linkedin/route.test.js`; el primero reproduce el 19-20/11.

**Riesgos que la protección no cubre**, para decidir:
- Si Make tarda más de 60 s pero publica, el envío queda como fallido y el reintento de las 08:45 lo vuelve a mandar. Se arregla haciendo idempotente el escenario de Make (por `post_id`) o no reintentando tras un *timeout*.
- Dos ejecuciones del cron en el mismo minuto enviarían las dos antes de que la segunda choque con el único de `LinkedInEnvio`. Se arregla reservando la fila antes de enviar (una escritura más por ejecución).
- El flujo de aprobación (`LINKEDIN_APPROVAL_FLOW=true`, hoy apagado) no consulta `LinkedInEnvio`.

## 4. Temas de los próximos posts del blog

**Aprobados por José el 2/12/2026 y aplicados** (rama `seo/temas-diciembre`): los 8, al principio de la cola de su cluster y en este orden, con una excepción a las búsquedas reservadas solo para ellos (`TEMAS_APROBADOS_DIC_2026`). Lo de abajo es el análisis previo.

Los temas salen de una cola: `BUSQUEDAS_OBJETIVO` en `app/lib/seo/busquedasObjetivo.js`, una lista por cluster en orden de prioridad. Cada lunes y jueves el cron toma el cluster que lleva más tiempo sin post (`clusterQueToca`) y, dentro de él, la primera búsqueda que ningún post publicado cubre (`elegirBusqueda`).

No he añadido los 8 temas porque chocan con `seo/posicionamiento.md` (aprobado el 25/09, fuente de verdad), que reserva esas búsquedas a páginas («ningún post puede perseguirlas»), y con los posts principales de la tarea 1. El test `busquedasObjetivo.test.js` fallaría con 5 de ellos.

| # | Tema | Cluster | Problema |
|---|---|---|---|
| 1 | Qué hace una empresa de producto digital (y cuándo contratar una) | C2 | «empresa de producto digital» es de la **Home** |
| 2 | Diseño y desarrollo de producto digital: cómo es el proceso de principio a fin | C3 | «diseño y desarrollo de producto digital» es de la **Home** y de **Cómo trabajamos**; además repite el post principal de C3 (fases del desarrollo) |
| 3 | Diseño de producto digital: qué es y qué entregables esperar | C2 | «diseño de producto digital» es de **Producto para tus clientes** |
| 4 | Cómo elegir un estudio de producto digital en Madrid | C2 | «estudio de producto digital» es de **Cómo trabajamos** |
| 5 | Experiencia de cliente en producto digital: dónde se gana o se pierde | C2 | Es la búsqueda de **Producto para tus clientes** con un «en» en medio; además se solapa con los posts de puntos de ruptura (11/11) y customer journey (18/11) |
| 6 | Desarrollo de producto digital: errores que encarecen el proyecto | C3 | «desarrollo de producto digital» es de **Empezar de cero**; además se solapa con «Cuánto cuesta desarrollar…» y «Errores al lanzar…» |
| 7 | Discovery de producto digital: cómo validar antes de construir | C1 | Canibaliza el post principal de C1 (el de 1c, que ya ha caído) y dos posts de validación |
| 8 | Métricas de experiencia de cliente en un producto digital | C2 | Canibaliza el post principal de C2 (1b). La regla de la cola ya lo da por cubierto: el cron lo saltaría |

**Decisión tuya**, una de dos:
- **Mantener el posicionamiento.** Esas búsquedas se trabajan en sus páginas, no con posts. Si quieres posts de este bloque, los que tienen un ángulo propio son el 1 («cuándo contratar un equipo externo para tu producto digital») y el 3 («entregables de diseño de producto: qué pedir a tu equipo»). Los demás se descartan.
- **Cambiar el posicionamiento.** Quitar esas búsquedas de `RESERVED_QUERIES` (`app/lib/seo/clusters.js`) y de `posicionamiento.md`, y aceptar que posts y páginas compitan por ellas.

**Enlaces de los posts nuevos.** El generador ya exige el enlace al post principal del cluster y a `/es/como-trabajamos`. El cierre invita a la sesión de diagnóstico (`app/lib/ai/editorialGuide.js`), pero enlaza a la página del cluster, no a `/es/hablemos`. Exigir ese enlace afecta a todos los posts generados: es un cambio en la validación de `app/lib/ai/generator.js`, con su frase de respaldo en `clusters.js`, como el de Cómo trabajamos. Queda pendiente de la decisión anterior.
