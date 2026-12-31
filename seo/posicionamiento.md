# Posicionamiento SEO de Room 714

Fuente de verdad para todo lo que Google lee de room714.com y para todo lo que se publique a partir de ahora: metadatos de las páginas, JSON-LD, posts existentes y generación automática de posts. Si algo de lo que se publique contradice este documento, se corrige el contenido, no el documento (salvo decisión explícita).

*Versión 1 · aprobada el 2026-09-25.*
*Versión 1.1 · 2026-11-30: post principal de cada cluster, Cómo trabajamos como página de apoyo de "diseño y desarrollo de producto digital" y enlaces de los posts a Cómo trabajamos (PR #111).*
*Versión 1.2 · 2026-12-11: términos principales con página dueña (sección 4.1). "Diseño y desarrollo de producto digital" pasa a Cómo trabajamos y "desarrollo de producto digital" al post de fases. Ningún post nuevo los persigue.*
*Versión 1.3 · 2026-12-22: términos principales solo en castellano (sección 4.2) para las páginas de servicio Software a medida y Automatización de procesos con IA, y para la landing de ERP y CRM a medida. Se retira la landing «IA en tu empresa» (`/es/incorporar-ia-empresa`, 301 a Automatización de procesos con IA), que hereda sus términos.*
*Versión 1.4 · 2026-12-31: los temas del blog los marca quien va a contratar en España (sección 4.3): cola de compra, enlaces a las páginas de venta, paso mensual con Google Ads y seguimiento de 15 búsquedas.*
*Versión 1.5 · 2026-12-31: las páginas de venta se enlazan desde el menú, el pie, la portada y todos los artículos en castellano, y la cola de temas pasa a los ocho aprobados por José, que pueden llevar los términos de su página de venta (sección 4.3).*

## 1. Posicionamiento

**Room 714 es una empresa especialista en producto digital —ideación, diseño y desarrollo de software— con un foco especial en la experiencia de cliente.** Hacemos tanto el producto que usan los clientes de la empresa como el que usa su equipo interno.

- **Comprador:** CEO/DG de pyme con producto digital, CTO, directores de producto o digital, y startups/scale-ups. Sobre todo, **dueños de un producto existente que no rinde**.
- **Conversión:** sesión de diagnóstico gratuita — `/es/hablemos` · `/en/lets-talk`.
- **Modalidad:** base en Madrid; trabajamos en remoto con el equipo del cliente.
- **Idiomas:** ES y EN, con la misma estrategia (cada búsqueda EN es la equivalente de la ES).
- **Clientes y casos:** siempre anónimos. Nunca un nombre de cliente, ni en páginas ni en posts.

## 2. Clusters

| # | Cluster | Página del cluster (destino de los enlaces de los posts) | Categorías actuales del blog |
|---|---|---|---|
| 1 | **Ideación y discovery de producto digital** | Empezar de cero — `/es/empezar-de-cero` · `/en/starting-from-scratch` | PRODUCT |
| 2 | **Diseño de producto y experiencia de cliente** | Producto para tus clientes — `/es/producto-para-tus-clientes` · `/en/product-for-your-customers` | UX, DESIGN |
| 3 | **Desarrollo de software de producto** | Producto para tu equipo — `/es/producto-para-tu-equipo` · `/en/product-for-your-team` | TECH |
| — | *IA aplicada al producto* (transversal, siempre ligada a experiencia de cliente) | IA en el producto — `/es/ia-en-el-producto` · `/en/ai-in-the-product` | cualquiera |

- **El cluster no se guarda en la BD** (decisión del plan: no se cambia la arquitectura de datos). Se deriva de la categoría con la tabla de arriba y se usa en la generación de posts y en la clasificación de los existentes. Si en el futuro se quiere medir por cluster en el admin, haría falta un campo nuevo.
- **La correspondencia categoría → cluster es un punto de partida, no una regla rígida**: un post TECH sobre la experiencia del usuario final puede ser del cluster 2. La clasificación de los posts existentes (paso 3) se hace post a post.
- **Un post de IA** enlaza a la página de IA *solo* si su tema central es llevar IA al producto; si la IA es un ejemplo dentro de otro tema, enlaza a la página de su cluster.

### 2.1 Post principal de cada cluster (desde el 2026-11-30)

| Cluster | Post principal (ES · EN) |
|---|---|
| 1 | `/es/blog/que-es-el-discovery-de-producto-digital` · `/en/blog/what-is-digital-product-discovery` |
| 2 | `/es/blog/como-medir-la-experiencia-de-cliente-en-un-producto-digital` · `/en/blog/how-to-measure-customer-experience-digital-product` |
| 3 | `/es/blog/fases-del-desarrollo-de-un-producto-digital` · `/en/blog/phases-of-digital-product-development` |

El cluster de IA no tiene post principal. En código: `PILLAR_POSTS` en `app/lib/seo/clusters.js`.

**Enlaces de cada post nuevo** (los exige y valida el generador). Exactamente uno de cada, sin repetir:
1. A la página de su cluster (tabla de arriba), normalmente en el cierre.
2. Al post principal de su cluster, en el cuerpo. Nunca desde el propio post principal, y solo si sigue publicado.
3. A Cómo trabajamos (`/es/como-trabajamos` · `/en/how-we-work`), con el texto del enlace variado: "diseño y desarrollo de producto digital", "estudio de producto digital", "cómo trabajamos", "nuestro método de trabajo" (y sus equivalentes en EN). Nunca "empresa de producto digital", que es de la home.

**"Artículos relacionados"** muestra siempre en primer lugar el post principal del cluster del post (también en los posts antiguos), salvo en el propio post principal. El texto de los posts publicados no se toca.

**Cómo trabajamos** enlaza a los tres posts principales desde su sección "Diseño y desarrollo de producto digital", una fase de servicio por cluster.

## 3. Búsquedas objetivo

### 3.1 Fijas (las que medimos cada mes en Search Console)

Se usan tal cual. **Cada una está asignada a una sola página** (sección 4) y ningún post puede perseguirla.

| ES | EN |
|---|---|
| empresa de producto digital | digital product company |
| diseño y desarrollo de producto digital | digital product design and development |
| estudio de producto digital Madrid | digital product studio |
| desarrollo de producto digital | digital product development |
| diseño de producto digital | digital product design |
| experiencia de cliente producto digital | customer experience digital product |

### 3.2 Complementarias — **HIPÓTESIS**

Sin datos de volumen (no se inventan). Son candidatas razonables por intención de búsqueda y por el vocabulario de las propias páginas; hay que validarlas en Search Console (impresiones reales) antes de darlas por buenas. La columna *Uso* separa las que se reservan para una página de las que quedan libres para posts.

| Cluster | ES (hipótesis) | EN (hypothesis) | Uso |
|---|---|---|---|
| 1 · Ideación | validar una idea de producto digital | validate a digital product idea | posts |
| 1 · Ideación | discovery de producto digital | digital product discovery | posts |
| 1 · Ideación | definir el MVP de un producto digital | how to define an MVP | posts |
| 1 · Ideación | de idea a producto digital | from idea to digital product | página Empezar de cero |
| 2 · Diseño y CX | rediseño de onboarding | onboarding redesign | página Producto para tus clientes |
| 2 · Diseño y CX | mejorar la experiencia de cliente digital | improve digital customer experience | posts |
| 2 · Diseño y CX | reducir el abandono en el alta | reduce sign-up drop-off | posts |
| 2 · Diseño y CX | diseño del área de cliente | customer portal design | posts |
| 2 · Diseño y CX | sistema de diseño multimarca | multi-brand design system | posts |
| 3 · Desarrollo | modernizar software interno | internal software modernisation | posts (desde 2026-10-06; antes reservada a la página Producto para tu equipo) |
| 3 · Desarrollo | desarrollo de back-office a medida | custom back-office development | posts |
| 3 · Desarrollo | migrar un sistema heredado sin parar la operación | legacy system migration | posts |
| 3 · Desarrollo | arquitectura de producto digital | digital product architecture | posts |
| IA (transversal) | llevar un piloto de IA a producción | AI pilot to production | página IA en el producto |
| IA (transversal) | IA en la experiencia de cliente | AI in customer experience | posts |
| IA (transversal) | modelo canónico de datos para IA | canonical data model for AI | posts |

## 4. Búsqueda → página asignada

| Búsqueda fija (ES / EN) | Página asignada | Por qué esta página |
|---|---|---|
| empresa de producto digital / digital product company | **Home** | Es la búsqueda de marca-categoría: quien la hace busca *quién* hace producto digital, y la home es la respuesta completa (qué hacemos, para quién, casos, diagnóstico). Pedido explícito del encargo. |
| diseño y desarrollo de producto digital / digital product design and development | **Cómo trabajamos** (desde el 2026-12-11; antes, home con Cómo trabajamos de apoyo) | Cómo trabajamos ya la lleva como título de sección (H2) con las tres fases del servicio y recibe los enlaces de los posts con ese texto. Se resuelve así el riesgo de reparto con la home anotado el 2026-11-30. Su title y su H1 siguen siendo de "estudio de producto digital"; desde el 2026-12-11 la home ya no la lleva en su title. |
| estudio de producto digital Madrid / digital product studio | **Cómo trabajamos** | Intención de "quién es y cómo trabaja el estudio": equipo senior, método, fundador, Madrid. Es la página de identidad, y así la home no carga con una tercera búsqueda. En EN la búsqueda fija no lleva ciudad; el title y la description sí dicen Madrid. |
| desarrollo de producto digital / digital product development | **Post "Fases del desarrollo de un producto digital"** (`/es/blog/fases-del-desarrollo-de-un-producto-digital` · `/en/blog/phases-of-digital-product-development`), desde el 2026-12-11; antes, Empezar de cero | Es el post principal de C3 y el contenido que responde de principio a fin a "cómo se desarrolla un producto digital". Empezar de cero sigue siendo la página del cluster 1 y conserva "de idea a producto digital". |
| diseño de producto digital / digital product design | **Producto para tus clientes** | La página trata de diseñar (rediseñar) el producto que usa el cliente final, medido en conversión y abandono: es diseño de producto digital en su sentido más buscado. |
| experiencia de cliente producto digital / customer experience digital product | **Producto para tus clientes** | La experiencia de cliente es literalmente el tema de la página, y es el foco del posicionamiento. Comparte página con "diseño de producto digital" porque ambas describen el mismo trabajo; no hay otra página que las pueda llevar sin canibalizar. |

**Reglas que se derivan:**
- Ninguna otra página ni ningún post lleva en su title una búsqueda fija asignada a otra página.
- Las páginas de caso no persiguen búsquedas fijas: viven de su long tail y enlazan a su página de servicio.
- **Riesgo conocido de canibalización:** "diseño y desarrollo de producto digital" (home), "desarrollo de producto digital" (Empezar de cero) y "diseño de producto digital" (Producto para tus clientes) comparten palabras. Mientras no exista la página pilar (sección 6), Google puede preferir la home para las tres. Lo mitigan títulos que no se pisan (tabla de abajo) y enlaces internos coherentes: los posts enlazan a la página del cluster, no a la home. Hay que vigilarlo en Search Console (qué URL sale para cada búsqueda).
- **Riesgo añadido el 2026-11-30:** con la sección de Cómo trabajamos y los enlaces de los posts, Google puede elegir Cómo trabajamos en lugar de la home para "diseño y desarrollo de producto digital". Es aceptable mientras alguna de las dos salga. Si se reparten las impresiones sin que ninguna suba, hay que decidir: o la búsqueda pasa a Cómo trabajamos (y entonces sale del title de la home), o se quita ese texto de los enlaces de los posts (`ABOUT_ANCHORS` en `app/lib/seo/clusters.js`).

### 4.1 Términos principales y posts (desde el 2026-12-11)

Tres búsquedas fijas son **términos principales**: tienen una página dueña y los posts nuevos no compiten con ella. En código: `HEAD_TERMS` en `app/lib/seo/headTerms.js`.

| Término (ES / EN) | Página dueña |
|---|---|
| empresa de producto digital / digital product company | Home — `/es` · `/en` |
| diseño y desarrollo de producto digital / digital product design and development | Cómo trabajamos — `/es/como-trabajamos` · `/en/how-we-work` |
| desarrollo de producto digital / digital product development | Post de fases — `/es/blog/fases-del-desarrollo-de-un-producto-digital` · `/en/blog/phases-of-digital-product-development` |

Reglas para los posts generados:
- **Búsqueda objetivo y tema:** se rechaza cualquiera que sea un término principal o lo contenga, también con artículo o en plural ("desarrollo de un producto digital"). Se elige una variante long tail concreta ("handoff entre diseño y desarrollo"). Por eso salen de la cola tres de los temas aprobados el 2026-12-02: "Qué hace una empresa de producto digital…", "Diseño y desarrollo de producto digital: cómo es el proceso…" y "Desarrollo de producto digital: errores…".
- **Slug, título (H1), meta title y búsqueda objetivo:** ningún término principal.
- **Cuerpo:** cada término como mucho 2 veces por idioma (lo que pide el prompt), y la primera mención enlaza a su página dueña.
- **Validación:** si slug, título o meta title llevan un término, o el cuerpo lo repite más de 3 veces, el generador lo regenera una vez con el aviso. Si sigue igual, el post se guarda como **borrador** (no sale a las 07:30), el correo lo avisa y el admin lo marca. La página dueña no se marca a sí misma.
- **Casos de cliente:** solo los de la lista de casos aprobados (`CASES` en `app/lib/seo/clusters.js`). Nada de clientes, sectores o cifras de proyectos inventados.
- Los posts ya publicados no se tocan.

**Páginas ajustadas al nuevo reparto (2026-12-11, sección 5):**
- Home: el title se queda solo con "empresa de producto digital" ("Empresa de producto digital en Madrid"; en EN, "Digital product company in Madrid"). Ya no lleva "diseño y desarrollo".
- Empezar de cero: title, meta description y nombre del servicio en el JSON-LD pasan a "de idea a producto digital en producción". Ya no llevan "desarrollo de producto digital".

### 4.2 Términos principales solo en castellano (desde el 2026-12-22)

Páginas que solo existen en castellano (`SOLO_ES` en `app/lib/routes.mjs`), destino de campañas de Google Ads en España. Sus términos no tienen equivalente inglés: en `HEAD_TERMS` llevan `en: null` y solo cuentan en los textos en castellano. Las mismas reglas de la sección 4.1 para los posts.

| Término (solo ES) | Página dueña |
|---|---|
| software a medida · desarrollo de software a medida · software a medida para empresas · empresa de desarrollo de software | Software a medida — `/es/software-a-medida` |
| automatización de procesos con IA · agentes de IA para empresas · inteligencia artificial para empresas · digitalización de procesos · IA para empresas · implementar IA en la empresa | Automatización de procesos con IA — `/es/automatizacion-de-procesos-con-ia` |
| ERP a medida · CRM a medida | ERP y CRM a medida — `/es/producto-para-tu-equipo/erp-crm-a-medida` |

- "IA para empresas" e "implementar IA en la empresa" eran el objetivo de la landing «IA en tu empresa» (`/es/incorporar-ia-empresa`), retirada el 2026-12-22. Nunca estuvieron en esta tabla; pasan a Automatización de procesos con IA, que recibe también la 301 de la landing.
- Sale de la cola del generador la búsqueda "software a medida o estándar: cómo decidir" (C3): contiene un término principal y la página dueña la responde en su FAQ.
- **Riesgo de canibalización:** "software a medida" (Software a medida) y "ERP a medida" / "CRM a medida" (landing de ERP y CRM) comparten intención. Las dos páginas se enlazan entre sí; vigilar en Search Console qué URL sale para cada búsqueda.

### 4.3 Búsquedas de compra (desde el 2026-12-31)

**Por qué.** El blog atraía sobre todo a lectores que no van a contratar en España. Desde ahora los temas los marca quien va a contratar en España.

**Prioridades de contenido**

| Prioridad | Temas | Página de venta |
|---|---|---|
| Alta | Coste de un producto digital | Software a medida — `/es/software-a-medida` |
| Alta | ERP a medida (en variantes long tail: cuándo cambiar, cuánto cuesta, pasar de Excel) | ERP y CRM a medida — `/es/producto-para-tu-equipo/erp-crm-a-medida` |
| Alta | Automatización de procesos (qué automatizar primero, cuánto cuesta, facturas) | Automatización de procesos con IA — `/es/automatizacion-de-procesos-con-ia` |
| Baja | Observabilidad de agentes de IA: ni temas nuevos ni refuerzo del post que ya existe | — |

**Reglas**
- **Cola de compra** (`BUSQUEDAS_DE_COMPRA` en `app/lib/seo/compra.js`): va por delante de la rotación de clusters. Mientras tenga búsquedas sin cubrir, los posts del lunes y del jueves salen de ella, en el cluster 3. Al agotarse vuelve la rotación C1/C2/C3.
- **Los ocho temas de enero de 2027** los aprobó José uno a uno. Contienen términos principales de su página de venta y son la única excepción a las secciones 4.1 y 4.2: el generador los admite en slug, título, metaTitle y cuerpo de ese post (`terminosPermitidos`). El título plantea la pregunta de quien va a contratar; el servicio sigue siendo de la página de venta, a la que el post enlaza.
- **`convive`**: artículos ya publicados sobre algo cercano que no impiden escribir un tema de la cola. El post nuevo tiene que buscar otro ángulo.
- **Enlace a la página de venta:** además de los tres de la sección 2.1, el post en castellano lleva exactamente uno a la suya. Lo pide el prompt y lo garantiza la validación.
- **Enlaces automáticos en los artículos en castellano** (`app/lib/enlacesDeVenta.js`): al pintar el artículo, uno por página de venta en la primera aparición de sus expresiones, si no la enlaza ya. Además, un bloque de cierre lleva a la más afín. No se toca la base de datos.
- **Inglés:** los posts se siguen publicando en los dos idiomas, pero el inglés no decide los temas ni descarta uno de la cola por parecerse a otro post en inglés.
- **Cifras:** en los posts de coste, rangos orientativos de mercado en euros. Nunca tarifas ni resultados de Room 714.
- **Revisión mensual:** reponer la cola con los términos reales de Google Ads y medir las 15 búsquedas de `app/lib/seo/seguimiento.js`. Los pasos están en `seo/revision-mensual.md`.
- **Versión reforzada de «cómo medir la experiencia de cliente»:** José ordenó aplicarla el 2026-12-31. Los cambios están en `seo/experiencia-cliente-2027.data.json` y se aplican con `scripts/seo-aplicar-compra-2027.mjs --datos=…`.
- **Posts ya publicados:** los cambios preparados están en `seo/compra-2027.data.json`. No se aplican sin una orden expresa de José.

## 5. Metadatos propuestos

- **Formato del title:** `<texto> | Room 714`, ≤ 60 caracteres **con** el sufijo. Hoy estas páginas usan `· Room 714` (punto medio) con `title.absolute`; se unifica a `| Room 714`, como el blog.
- **Meta description:** ≤ 155 caracteres.
- **og:title / twitter:title = title**, y **og:description / twitter:description = meta description**: ya salen automáticamente del mismo texto (helper `app/lib/seo/social.js`, desplegado hoy), así que no se proponen por separado. La home ya no dice "Estudio de Productos Digitales / Construimos productos digitales escalables…" desde el despliegue de hoy; con esta tabla pasa a expresar el posicionamiento.
- Solo cambian `<title>`, meta description y og/twitter. **Ningún texto visible cambia** (H1, titulares y cuerpo se quedan como están).
- Longitudes entre paréntesis, en caracteres.
- ⚠️ **Para validar:** "experiencia cliente" (sin "de") en el title ES de Producto para tus clientes: es la forma habitual del sector en España y la que permite que el title quepa en 60; la búsqueda completa va en la description.

| Página | Actual (title / description) | Propuesta (title / description) |
|---|---|---|
| Home · ES<br>`/es` | Room 714 · Producto digital para tus clientes y para tu equipo (62)<br><br>Mejoramos y construimos el producto digital que usan tus clientes y el que usa tu equipo. Experiencia, tecnología y negocio en el mismo equipo, medido en resultados. Madrid. (173) | **Empresa de producto digital en Madrid \| Room 714** (48; antes del 2026-12-11, "Empresa de producto digital: diseño y desarrollo")<br><br>Empresa de producto digital en Madrid: ideación, diseño y desarrollo del producto que usan tus clientes y el que usa tu equipo. Medido en resultados. (149) |
| Home · EN<br>`/en` | Room 714 · Digital product for your customers and your team (59)<br><br>We improve and build the digital product your customers use and the one your team uses. Experience, technology and business in the same team, measured in results. Madrid. (170) | **Digital product company in Madrid \| Room 714** (44; antes del 2026-12-11, "Digital product design and development company")<br><br>Digital product company in Madrid: ideation, design and development of the product your customers use and the one your team uses. Measured in results. (150) |
| Producto para tus clientes · ES<br>`/es/producto-para-tus-clientes` | Rediseño de onboarding, contratación y área de cliente · Room 714 (65)<br><br>Rediseñamos y construimos los flujos digitales que tus clientes usan para contratar, darse de alta y operar. Medido en conversión, abandono y ARPU. (147) | **Diseño de producto digital y experiencia cliente \| Room 714** (59)<br><br>Diseño de producto digital centrado en la experiencia de cliente: rediseñamos alta, contratación y área de cliente. Medido en conversión y abandono. (148) |
| Producto para tus clientes · EN<br>`/en/product-for-your-customers` | Onboarding, sign-up and customer area redesign · Room 714 (57)<br><br>We redesign and build the digital flows your customers use to sign up, get started and operate. Measured in conversion, drop-off and ARPU. (138) | **Digital product design and customer experience \| Room 714** (57)<br><br>Digital product design focused on customer experience: we redesign sign-up, onboarding and the customer area. Measured in conversion and drop-off. (146) |
| Producto para tu equipo · ES<br>`/es/producto-para-tu-equipo` | Modernizar software interno, back-office y dashboards · Room 714 (64)<br><br>Modernizamos y construimos las herramientas con las que opera tu empresa: back-office, dashboards, sistemas heredados. Sin parar la operación, con IA donde aporta, medido en errores y tiempo. (191) | **Modernizar software interno y back-office \| Room 714** (52)<br><br>Modernizamos el software con el que opera tu equipo: back-office, dashboards y sistemas heredados. Sin parar la operación, medido en errores y tiempo. (150) |
| Producto para tu equipo · EN<br>`/en/product-for-your-team` | Modernising internal software, back-office and dashboards · Room 714 (68)<br><br>We modernise and build the tools your company runs on: back-office, dashboards, legacy systems. Without stopping the operation, with AI where it earns its place, measured in errors and time. (190) | **Modernising internal software and back-office \| Room 714** (56)<br><br>We modernise the software your team runs on: back-office, dashboards and legacy systems. Without stopping the operation, measured in errors and time. (149) |
| IA en el producto · ES<br>`/es/ia-en-el-producto` | IA de piloto a producción dentro de tu producto · Room 714 (58)<br><br>Llevamos la IA de piloto a producción: capa semántica y modelo canónico para que no alucine, arquitectura que aplica al caso, interfaz usable y coste viable. (157) | **IA en tu producto digital: de piloto a producción \| Room 714** (60)<br><br>Llevamos la IA de piloto a producción dentro de tu producto digital: modelo canónico para que no alucine, interfaz usable y un coste viable. (140) |
| IA en el producto · EN<br>`/en/ai-in-the-product` | AI from pilot to production inside your product · Room 714 (58)<br><br>We take AI from pilot to production: semantic layer and canonical model so it doesn't hallucinate, the architecture your case actually needs, a usable interface and a viable cost. (179) | **AI in your digital product: pilot to production \| Room 714** (58)<br><br>We take AI from pilot to production inside your digital product: a canonical model so it doesn't hallucinate, a usable interface and a viable cost. (147) |
| Empezar de cero · ES<br>`/es/empezar-de-cero` | De idea a producto digital en producción · Room 714 (51)<br><br>Llevamos ideas y nuevas líneas de negocio a producto en producción. Revisamos el negocio antes de diseñar, diseñamos antes de construir y construimos sin lock-in. (162) | **De idea a producto digital en producción \| Room 714** (51; antes del 2026-12-11, "Desarrollo de producto digital desde la idea")<br><br>De idea a producto digital en producción: revisamos el negocio antes de diseñar, diseñamos antes de construir y construimos sin lock-in. (136) |
| Empezar de cero · EN<br>`/en/starting-from-scratch` | From idea to a digital product in production · Room 714 (55)<br><br>We take ideas and new lines of business to a product in production. We review the business before designing, design before building, and build with no lock-in. (159) | **From idea to digital product in production \| Room 714** (53; antes del 2026-12-11, "Digital product development, idea to production")<br><br>From idea to digital product in production: we review the business before designing, design before building and build with no lock-in. (134) |
| Cómo trabajamos · ES<br>`/es/como-trabajamos` | Cómo trabajamos · Room 714 (26)<br><br>Diagnóstico, diseño y arquitectura juntos, construcción por entregas y medición. Un equipo senior de producto, diseño e ingeniería dirigido por José Antonio Ces Franjo. Sin agencia, sin consultora. (197) | **Estudio de producto digital en Madrid \| Room 714** (48)<br><br>Estudio de producto digital en Madrid: diagnóstico, diseño y arquitectura juntos, entregas y medición. Equipo senior, sin agencia ni consultora. (144) |
| Cómo trabajamos · EN<br>`/en/how-we-work` | How we work · Room 714 (22)<br><br>Diagnosis, design and architecture together, delivery in increments, and measurement. A senior team of product, design and engineering led by José Antonio Ces Franjo. No agency, no consultancy. (193) | **How we work: a digital product studio in Madrid \| Room 714** (58)<br><br>A digital product studio in Madrid: diagnosis, design and architecture together, incremental delivery and measurement. Senior team, not an agency. (146) |
| Casos · ES<br>`/es/casos` | Casos · Room 714 (16)<br><br>Tres casos reales de producto digital: un SaaS B2B regulado, una plataforma B2B2C vendida vía service providers y un e-commerce con IA. Cómo empezaron, qué encontramos y qué cambió. (181) | **Casos reales de producto digital \| Room 714** (43)<br><br>Tres casos reales y anónimos de producto digital: un SaaS B2B regulado, una plataforma B2B2C y un e-commerce con IA. Qué encontramos y qué cambió. (146) |
| Casos · EN<br>`/en/cases` | Cases · Room 714 (16)<br><br>Three real digital product cases: a regulated B2B SaaS, a B2B2C platform sold through service providers, and an e-commerce with AI. How they started, what we found and what changed. (181) | **Digital product case studies \| Room 714** (39)<br><br>Three real, anonymised digital product cases: a regulated B2B SaaS, a B2B2C platform and an e-commerce with AI. What we found and what changed. (143) |
| Caso: SaaS autogestión · ES<br>`/es/casos/saas-soporte-autogestion` | Caso: el SaaS que usaba su propio soporte en lugar de sus clientes · Room 714 (77)<br><br>Cómo rediseñamos y reconstruimos un SaaS B2B regulado: de más de 200 tablas a menos de 20, clientes que se autogestionan y un margen que pasó de casi nulo a dos dígitos. Caso real anonimizado. (192) | **Caso: el SaaS B2B que vivía de su propio soporte \| Room 714** (59)<br><br>Rediseñamos y reconstruimos un SaaS B2B regulado: de más de 200 tablas a menos de 20 y clientes que se autogestionan. Caso real anonimizado. (140) |
| Caso: SaaS autogestión · EN<br>`/en/cases/saas-support-self-service` | Case: the SaaS that used its own support instead of its customers · Room 714 (76)<br><br>How we redesigned and rebuilt a regulated B2B SaaS: from over 200 tables to fewer than 20, customers who serve themselves, and a margin that went from almost nothing to double digits. Real anonymised case. (205) | **Case: the B2B SaaS that ran on its own support \| Room 714** (57)<br><br>We redesigned and rebuilt a regulated B2B SaaS: from over 200 tables to fewer than 20, and customers who serve themselves. Real anonymised case. (144) |
| Caso: activación y modelo canónico · ES<br>`/es/casos/activacion-modelo-canonico` | Caso: de un problema de activación a un modelo canónico para agentes de IA · Room 714 (85)<br><br>Plataforma B2B2C vendida vía service providers: personas y journeys, sistema de diseño multimarca, app móvil nueva, API diez veces más pequeña y modelo canónico de datos para IA agéntica. Caso real anonimizado. (210) | **Caso: de un problema de activación a IA agéntica \| Room 714** (59)<br><br>Plataforma B2B2C: journeys, sistema de diseño multimarca, app móvil nueva y modelo canónico de datos para IA agéntica. Caso real anonimizado. (141) |
| Caso: activación y modelo canónico · EN<br>`/en/cases/activation-canonical-model` | Case: from an activation problem to a canonical model for AI agents · Room 714 (78)<br><br>A B2B2C platform sold through service providers: personas and journeys, a multi-brand design system, a new mobile app, an API ten times smaller, and a canonical data model for agentic AI. Real anonymised case. (209) | **Case: from an activation problem to agentic AI \| Room 714** (57)<br><br>A B2B2C platform: journeys, a multi-brand design system, a new mobile app and a canonical data model for agentic AI. Real anonymised case. (138) |
| Caso: IA en e-commerce · ES<br>`/es/casos/ia-ecommerce-sin-tocar-la-tienda` | Caso: IA sobre un e-commerce sin tocar el e-commerce · Room 714 (63)<br><br>Plataforma autónoma de IA para un comercio online de alimentación: catálogo enriquecido, sustitutos ante roturas de stock, recompra inteligente y nutricionista virtual, sin cambiar nada en la tienda del cliente. Caso real anonimizado. (234) | **Caso: IA sobre un e-commerce sin tocar la tienda \| Room 714** (59)<br><br>IA para un e-commerce de alimentación: catálogo enriquecido, sustitutos ante roturas de stock y recompra, sin tocar la tienda. Caso anonimizado. (144) |
| Caso: IA en e-commerce · EN<br>`/en/cases/ai-ecommerce-without-touching-the-store` | Case: AI on top of an e-commerce without touching it · Room 714 (63)<br><br>A standalone AI platform for an online grocery: enriched catalogue, substitutes for stock-outs, intelligent repeat purchase and a virtual nutritionist, without changing anything in the client's store. Real anonymised case. (222) | **Case: AI on an e-commerce without touching it \| Room 714** (56)<br><br>AI for an online grocery: enriched catalogue, substitutes for stock-outs and repeat purchase, without touching the store. Real anonymised case. (143) |

**Fuera de la tabla, sin cambios:** Hablemos / Let's talk (página de conversión; su title actual ya describe la oferta, "Sesión de diagnóstico gratuita") y el índice del blog.

## 6. Pendiente para más adelante (no hacer ahora)

**Página pilar "Producto digital"** — qué es un producto digital y cómo lo hacemos en Room 714. Necesaria para posicionar la búsqueda genérica "producto digital" en 2028, que ninguna página actual puede llevar sin canibalizar la home.

- **URL propuesta:** `/es/producto-digital` · `/en/digital-product`
- **Búsqueda objetivo:** "producto digital" / "digital product" (y, como secundaria, "qué es un producto digital" / "what is a digital product").
- **Encaje:** sería el centro del que cuelgan los tres clusters; al crearla, las páginas de servicio y los posts enlazarían a ella además de a su página de cluster, y habría que revisar la asignación de la sección 4 (sobre todo "diseño y desarrollo de producto digital", que hoy comparten la home y Cómo trabajamos) y los posts principales de la sección 2.1.
- **No se crea ahora.** Requiere contenido nuevo y una entrada en el mapa de rutas (`app/lib/routes.mjs`).

## Excepción aprobada el 2026-12-02: 8 temas con búsquedas de página

José aprobó los 8 temas de la sección 4 de `docs/seo-diciembre-2026.md`, aunque cinco contienen búsquedas reservadas a páginas (empresa, estudio, diseño, desarrollo y diseño y desarrollo de producto digital). La reserva sigue en pie para todo lo demás: solo esos 8 posts pueden usar esas palabras en su título y metaTitle. Están en `TEMAS_APROBADOS_DIC_2026` (`app/lib/seo/busquedasObjetivo.js`), al principio de la cola de su cluster. Si compiten con su página en Search Console, se revisa.
