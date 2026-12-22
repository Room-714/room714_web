// Página de servicio «Software a medida» (/es/software-a-medida). Destino de
// una campaña de Google Ads desde el 7 de enero de 2027 y página dueña de
// «software a medida», «desarrollo de software a medida», «software a medida
// para empresas» y «empresa de desarrollo de software» (headTerms.js).
//
// Solo existe en castellano (SOLO_ES de app/lib/routes.mjs): sus textos van
// aquí y no en los diccionarios, que son bilingües. No se editan desde el
// admin.
//
// Reglas:
//   - Clientes siempre anónimos y ninguna cifra de resultados: los casos son
//     el titular y el resumen de la página de casos.
//   - La calculadora es la de ERP y CRM a medida, con su mismo texto: el
//     «hasta un 80 %» solo aparece dentro de ella, con su nota de cálculo
//     orientativo. Aquí no se promete ningún porcentaje.
//   - Sin plazos inventados.

import { ORIGENES } from "@/app/lib/leads/origenes";
import { FORMULARIO_REVISION } from "./formularioRevision";

export const SOFTWARE_A_MEDIDA = {
  seo: {
    title: "Software a medida para empresas, con IA | Room 714",
    description:
      "Diseñamos y desarrollamos software a medida que cubre los procesos de tu empresa con clientes y empleados, con agentes de IA. Sin inversión inicial.",
  },

  hero: {
    titular: "Software a medida que se adapta a tu empresa, no al revés",
    subtitulo:
      "Diseñamos y desarrollamos el software con el que tu empresa trabaja con sus clientes y con sus empleados, con agentes de IA donde aportan. Sin inversión inicial: una cuota mensual adaptada a tu caso.",
    ctaCalculadora: "Calcula cuánto puedes ahorrar",
    ctaRevision: "Pide una revisión de procesos",
  },

  problema: {
    titulo: "El problema del café para todos",
    texto:
      "Los SaaS de café para todos (el ERP, el CRM, las herramientas sueltas) están hechos para todas las empresas a la vez. Al final, es tu empresa la que se adapta a la herramienta.",
    puntos: [
      "Licencias por usuario que crecen con la plantilla.",
      "Personalizaciones e integraciones caras, que dependen del partner.",
      "Trabajo manual entre sistemas: Excel, correo y datos copiados de una herramienta a otra.",
    ],
  },

  queHacemos: {
    titulo: "Qué hacemos",
    texto:
      "Producto digital a medida para los dos frentes de tu empresa, con agentes de IA integrados donde aportan.",
    frentes: [
      {
        titulo: "Procesos con tus clientes",
        destacado: "tus clientes",
        texto:
          "Portal de clientes, pedidos, atención y autoservicio: lo que tus clientes usan para trabajar contigo, diseñado desde su experiencia.",
      },
      {
        titulo: "Procesos con tus empleados",
        destacado: "tus empleados",
        texto:
          "Herramientas internas, backoffice, flujos de aprobación o el sustituto de un ERP o un CRM genérico: lo que tu equipo usa cada día, hecho a la medida de cómo trabaja.",
      },
    ],
    remate:
      "Y donde aportan, agentes de IA que hacen el trabajo repetitivo, con tu equipo decidiendo lo que importa.",
    // Enlaces a las páginas hermanas.
    verTambien: [
      "¿Lo que necesitas es sustituir un ERP o un CRM? Mira ",
      { clave: "erpCrm", texto: "ERP y CRM a medida" },
      ". ¿Quieres automatizar procesos concretos? Mira ",
      { clave: "automatizacionIa", texto: "automatización de procesos con IA" },
      ".",
    ],
  },

  comoTrabajamos: {
    titulo: "Cómo trabajamos",
    pasos: [
      {
        titulo: "Revisión de procesos.",
        texto:
          "Vemos cómo trabajan de verdad tus clientes y tu equipo, qué herramientas hay y dónde se pierde el tiempo. Lo que funciona se queda.",
      },
      {
        titulo: "Diseño centrado en la experiencia de cliente.",
        texto:
          "Diseñamos el producto desde quien lo usa, tus clientes y tu equipo, y no desde la lista de funciones.",
      },
      {
        titulo: "Desarrollo iterativo.",
        texto:
          "Construimos por entregas, un proceso cada vez, conviviendo con tus sistemas actuales y sin parar la operación.",
      },
      {
        titulo: "Evolución con tu equipo.",
        texto:
          "El software crece con tu empresa, y formamos a tu equipo para que gane autonomía en su evolución.",
      },
    ],
    enlace: [
      "Te lo contamos con detalle en ",
      { clave: "comoTrabajamos", texto: "cómo trabajamos" },
      ".",
    ],
  },

  porQue: {
    titulo: "Por qué Room 714",
    bloques: [
      {
        titulo: "IA en producción, no en demos.",
        destacado: "en producción",
        texto:
          "Agentes, RAG, MCP, modelos de machine learning y observabilidad, funcionando en sistemas reales.",
      },
      {
        titulo: "Diseño UX propio.",
        destacado: "UX",
        texto:
          "Diseñamos y desarrollamos en el mismo equipo: el producto se piensa desde quien lo va a usar.",
      },
      {
        titulo: "Sin inversión inicial.",
        destacado: "Sin inversión",
        texto:
          "Una cuota mensual adaptada a tu caso, con el mantenimiento y la evolución incluidos.",
      },
      {
        titulo: "Tu equipo gana autonomía.",
        destacado: "autonomía",
        texto:
          "Formamos a tu equipo para que pueda hacer evolucionar el software sin depender de nosotros.",
      },
    ],
  },

  calculadora: {
    // El título, el texto y la propia calculadora son los de ERP y CRM a
    // medida (ERP_CRM.calculadora): aquí solo va lo que cambia.
    texto:
      "Tres preguntas para estimar lo que te cuesta tu ERP o tu CRM de mercado entre licencias, partner y trabajo manual.",
  },

  casos: {
    titulo: "Lo hemos hecho antes",
    // Sector y tipo de solución. El titular y el resumen salen de la página
    // de casos (dict.casos), sin cifras ni nombres.
    lista: [
      { clave: "saasAutogestion", etiqueta: "SaaS B2B regulado · autogestión del cliente" },
      { clave: "activacionCanonico", etiqueta: "Plataforma B2B2C · activación y app móvil" },
      { clave: "iaEcommerce", etiqueta: "E-commerce de alimentación · IA sin tocar la tienda" },
    ],
    todos: ["Más proyectos en ", { clave: "casos", texto: "nuestros casos" }, "."],
  },

  faq: {
    titulo: "Preguntas frecuentes",
    items: [
      {
        q: "¿Cuánto cuesta el software a medida?",
        a: "No hay inversión inicial: es una cuota mensual adaptada a tu caso, con el mantenimiento y la evolución incluidos. La concretamos después de la revisión de procesos, cuando sabemos qué hay que construir.",
      },
      {
        q: "¿Cuánto tarda?",
        a: "Depende del alcance, y no damos plazos antes de la revisión. Construimos por entregas: lo primero que sale a producción es el proceso que más compensa, y el resto llega proceso a proceso.",
      },
      {
        q: "¿Software a medida o SaaS?",
        a: "No siempre compensa salir de un SaaS: a veces basta con integrarlo y poner agentes de IA encima, y si es tu caso te lo decimos. El software a medida compensa cuando el SaaS te obliga a cambiar cómo trabajas, las licencias crecen con la plantilla o el trabajo se hace fuera del sistema.",
      },
      {
        q: "¿Qué pasa con mis datos y con mi ERP actual?",
        a: "Lo que funciona se queda: si tu ERP lleva bien la contabilidad o las nóminas, lo integramos. Lo demás lo migramos por partes, y lo nuevo convive con tus sistemas mientras tanto.",
      },
      {
        q: "¿Quién lo mantiene?",
        a: "Nosotros, dentro de la cuota. Y formamos a tu equipo para que gane autonomía y pueda hacer evolucionar el software.",
      },
    ],
  },

  formulario: {
    ...FORMULARIO_REVISION,
    titulo: "Pide tu revisión gratuita (45 min)",
    texto:
      "45 minutos para ver tus procesos y tus herramientas, y decirte qué compensa hacer a medida y qué no.",
    campoLibre: {
      nombre: "herramienta",
      etiqueta: "Herramienta principal",
      ayuda: "La que más usáis",
    },
  },
};

export const ORIGEN_SOFTWARE = ORIGENES.software;
