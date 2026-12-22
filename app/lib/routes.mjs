// El único sitio donde vive cada URL del sitio.
//
// De aquí salen los ítems del menú, el sitemap, los hreflang, las migas de
// pan, los CTA y el bucle que genera las redirecciones de idioma cruzado en
// next.config.mjs. La Fase 1 arregló unos hreflang escritos a mano página
// por página que se habían desincronizado; esto es para que no vuelva a
// pasar.
//
// Va en .mjs y no en .js porque next.config.mjs lo carga Node directamente,
// y sin "type": "module" en package.json Node trataría un .js como CommonJS
// y la sintaxis de import fallaría.

/** Ruta de cada página, sin el prefijo de idioma. */
export const ROUTES = {
  home: { es: "", en: "" },

  // Las cuatro situaciones. No hay página índice: la explicaba la home.
  productoClientes: {
    es: "/producto-para-tus-clientes",
    en: "/product-for-your-customers",
  },
  productoEquipo: {
    es: "/producto-para-tu-equipo",
    en: "/product-for-your-team",
  },
  iaProducto: { es: "/ia-en-el-producto", en: "/ai-in-the-product" },
  empezarDeCero: { es: "/empezar-de-cero", en: "/starting-from-scratch" },

  casos: { es: "/casos", en: "/cases" },
  comoTrabajamos: { es: "/como-trabajamos", en: "/how-we-work" },
  blog: { es: "/blog", en: "/blog" },
  hablemos: { es: "/hablemos", en: "/lets-talk" },

  // Fuera del menú, enlazadas desde el footer. Conservan su URL.
  empleo: { es: "/careers", en: "/careers" },
  ofertaIaData: {
    es: "/careers/especialista-ia-data",
    en: "/careers/ai-data-specialist",
  },
  privacidad: { es: "/privacy", en: "/privacy" },
  terminos: { es: "/terms", en: "/terms" },
  cookies: { es: "/cookies", en: "/cookies" },
};

/** Los tres casos con página propia. */
export const CASOS = {
  saasAutogestion: {
    es: "/casos/saas-soporte-autogestion",
    en: "/cases/saas-support-self-service",
  },
  activacionCanonico: {
    es: "/casos/activacion-modelo-canonico",
    en: "/cases/activation-canonical-model",
  },
  iaEcommerce: {
    es: "/casos/ia-ecommerce-sin-tocar-la-tienda",
    en: "/cases/ai-ecommerce-without-touching-the-store",
  },
};

export const TODAS = { ...ROUTES, ...CASOS };

/**
 * Páginas que solo existen en castellano: landings de campaña para el mercado
 * español. Van aparte de ROUTES porque todo lo que sale de ROUTES (sitemap,
 * hreflang, guardas) da por hecho que hay versión inglesa.
 */
export const SOLO_ES = {
  // Landing de Google Ads (diciembre de 2026), colgada de Producto para tu
  // equipo, que la enlaza.
  erpCrm: "/producto-para-tu-equipo/erp-crm-a-medida",
  // Páginas de servicio para las campañas de Google Ads de enero de 2027 y
  // dueñas de sus términos (app/lib/seo/headTerms.js). Los anuncios apuntan
  // a estas URL exactas: no cambiar el slug sin avisar.
  softwareAMedida: "/software-a-medida",
  automatizacionIa: "/automatizacion-de-procesos-con-ia",
};

export const IDIOMAS = ["es", "en"];

/**
 * Las páginas que van al sitemap. Es una lista explícita y no `TODAS` a
 * propósito: anunciar a Google una URL cuya página todavía no existe es
 * anunciarle un 404, así que una ruta entra aquí cuando su vista existe.
 */
export const EN_SITEMAP = [
  "home",
  "productoClientes",
  "productoEquipo",
  "iaProducto",
  "empezarDeCero",
  "casos",
  "comoTrabajamos",
  "hablemos",
  "blog",
  "empleo",
  "ofertaIaData",
  ...Object.keys(CASOS),
];

/** La ruta completa con idioma: path("casos", "es") → "/es/casos" */
export function path(clave, lang) {
  if (SOLO_ES[clave]) {
    if (lang !== "es") throw new Error(`La ruta ${clave} solo existe en castellano`);
    return `/es${SOLO_ES[clave]}`;
  }
  const ruta = TODAS[clave];
  if (!ruta) throw new Error(`Ruta desconocida: ${clave}`);
  return `/${lang}${ruta[lang]}`;
}

/** Las dos rutas completas de una página, para los hreflang. */
export function pathsOf(clave) {
  return { es: path(clave, "es"), en: path(clave, "en") };
}

/** Las URLs antiguas que hay que redirigir a su equivalente nueva. */
export const RENOMBRADAS = [
  { de: "/es/projects", a: path("casos", "es") },
  { de: "/en/projects", a: path("casos", "en") },
  { de: "/es/about", a: path("comoTrabajamos", "es") },
  { de: "/en/about", a: path("comoTrabajamos", "en") },
  { de: "/es/contact", a: path("hablemos", "es") },
  { de: "/en/contact", a: path("hablemos", "en") },
  // El diagnóstico automático se ha eliminado. Su URL está indexada y no
  // puede morir, así que va a la portada, donde el bloque "¿Cuál es tu
  // caso?" hace ahora ese trabajo.
  { de: "/es/diagnostic", a: path("home", "es") },
  { de: "/en/diagnostic", a: path("home", "en") },
  // La oferta de IA y Data dejó de ser «Senior» (2026-11-10). Las URLs
  // viejas están publicadas en LinkedIn. Se cubren también los cruces de
  // idioma de las viejas, que antes resolvían por las guardas.
  { de: "/es/careers/especialista-senior-ia-data", a: path("ofertaIaData", "es") },
  { de: "/en/careers/senior-ai-data-specialist", a: path("ofertaIaData", "en") },
  { de: "/es/careers/senior-ai-data-specialist", a: path("ofertaIaData", "es") },
  { de: "/en/careers/especialista-senior-ia-data", a: path("ofertaIaData", "en") },
  // «Qué hacemos» se eliminó el 2026-09-04 (repetía un bloque de la portada).
  // El commit anunciaba su 301 a la portada, pero nunca se añadió: estuvo un
  // día en el sitemap y Google la registra como 404 (revisión SEO de
  // noviembre de 2026). También sus cruces de idioma, que entonces resolvían
  // por las guardas.
  { de: "/es/que-hacemos", a: path("home", "es") },
  { de: "/en/what-we-do", a: path("home", "en") },
  { de: "/en/que-hacemos", a: path("home", "en") },
  { de: "/es/what-we-do", a: path("home", "es") },
  // La campaña «IA en tu empresa» se cerró en diciembre de 2026. Su landing
  // tenía tráfico orgánico: va a la página que hereda sus términos. No había
  // versión inglesa (era solo en castellano y /en/… iba a la portada
  // inglesa), así que la inglesa sigue yendo a la portada, sin cadena.
  { de: "/es/incorporar-ia-empresa", a: path("automatizacionIa", "es") },
  { de: "/en/incorporar-ia-empresa", a: path("home", "en") },
];

/**
 * Redirecciones de idioma cruzado. Cada página tiene una carpeta por idioma,
 * así que `/en/casos` resolvería y pintaría la página en inglés bajo la URL
 * castellana: contenido duplicado. Además proxy.js manda cualquier ruta sin
 * idioma al idioma del navegador, así que quien comparta `room714.com/casos`
 * y lo abra con el navegador en inglés cae justo ahí.
 *
 * Solo genera fila cuando las dos rutas se llaman distinto: /blog o /careers
 * no necesitan guarda.
 */
export function guardasDeIdioma() {
  const filas = [];
  for (const ruta of Object.values(TODAS)) {
    if (ruta.es === ruta.en) continue;
    filas.push({ de: `/en${ruta.es}`, a: `/en${ruta.en}` });
    filas.push({ de: `/es${ruta.en}`, a: `/es${ruta.es}` });
  }
  return filas;
}

/**
 * Las páginas solo en castellano no tienen equivalente inglesa. La carpeta
 * vive bajo [lang], así que /en/<ruta> resolvería: se manda a la portada
 * inglesa, que es también adonde lleva el selector de idioma desde ellas.
 */
export function guardasSoloEs() {
  return Object.values(SOLO_ES).map((ruta) => ({ de: `/en${ruta}`, a: "/en" }));
}
