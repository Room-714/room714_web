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
    titulo: "Por qué el software estándar no encaja en tu empresa",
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

  tipos: {
    titulo: "Qué software a medida desarrollamos",
    parrafos: [
      "Casi todos los proyectos empiezan por una de estas cinco piezas. A veces basta con una; otras, la primera abre el camino a las demás, porque comparten datos, usuarios y permisos.",
    ],
    bloques: [
      {
        titulo: "ERP a medida",
        texto:
          "Compras, almacén, pedidos, producción o facturación, con los pasos que sigue tu empresa y sin los módulos que nadie abre. Puede sustituir a tu ERP o cubrir solo la parte que hoy se lleva en hojas de cálculo.",
      },
      {
        titulo: "CRM a medida",
        texto:
          "Contactos, oportunidades, presupuestos y seguimiento según cómo vende tu equipo, conectados con el correo y con lo que ocurre después de la venta.",
      },
      {
        titulo: "Portales de cliente",
        texto:
          "Un sitio donde tus clientes hacen pedidos, consultan su estado, descargan documentos y resuelven dudas sin llamarte. Lo diseñamos desde su experiencia, porque si no es cómodo no lo usan.",
      },
      {
        titulo: "Back office",
        texto:
          "La trastienda de tu operación: revisar, aprobar, corregir y hacer seguimiento desde una sola pantalla, en lugar de saltar entre varias herramientas y un buzón compartido.",
      },
      {
        titulo: "Aplicaciones internas",
        texto:
          "Partes de trabajo, inventarios, turnos, incidencias o inspecciones, en el ordenador o en el móvil de quien está en la calle o en el almacén.",
      },
    ],
    enlaces: [
      [
        "Si lo que buscas es cambiar tus herramientas de gestión, lo contamos con detalle en ",
        { clave: "erpCrm", texto: "ERP y CRM a medida" },
        ". Y si ya tienes las herramientas pero sobra trabajo manual entre ellas, empieza por la ",
        { clave: "automatizacionIa", texto: "automatización de procesos con IA" },
        ".",
      ],
    ],
  },

  saas: {
    titulo: "Software a medida o SaaS: cuándo compensa cada uno",
    parrafos: [
      "Un SaaS es un programa ya hecho que se paga por suscripción. Está listo desde el primer día y lo mantiene otro, a cambio de trabajar como el programa espera. El software a medida se construye a partir de tus procesos: exige decidir qué necesitas, pero encaja con tu forma de trabajar y cambia cuando tú cambias.",
      "La pregunta útil no es cuál es mejor, sino qué procesos te diferencian. Para lo que todas las empresas hacen igual, lo estándar suele ganar. Para lo que tus clientes notan o tu equipo hace de otra manera, adaptarte a un programa genérico sale caro aunque la licencia parezca barata.",
    ],
    conviene: [
      {
        titulo: "Cuándo compensa un SaaS",
        texto:
          "El proceso es común a cualquier empresa, como la contabilidad o las nóminas. Sois pocos usuarios. La herramienta cubre lo que necesitas sin personalizaciones y se conecta con el resto. Necesitas algo funcionando ya y puedes adaptarte a cómo está hecho.",
      },
      {
        titulo: "Cuándo compensa el software a medida",
        texto:
          "El proceso es propio de tu negocio. Pagas licencias por personas que apenas entran. Cada cambio depende del partner. Hay hojas de cálculo que completan lo que el programa no hace. O tus clientes sufren las limitaciones de tu herramienta.",
      },
    ],
    cierre: [
      "También hay un punto intermedio, y suele ser el más práctico: mantener el SaaS para lo que hace bien y construir a medida solo la parte que te diferencia, con los datos conectados entre los dos.",
      [
        "Si estás en esa decisión, en el blog explicamos ",
        { href: "/es/blog/software-a-medida-o-estandar-como-decidir", texto: "cómo elegir entre software a medida y estándar" },
        " proceso a proceso.",
      ],
    ],
  },

  coste: {
    titulo: "¿Cuánto cuesta un software a medida?",
    parrafos: [
      "Con nosotros no hay inversión inicial: pagas una cuota mensual adaptada a tu caso, con el mantenimiento y la evolución incluidos. La concretamos después de la revisión de procesos, porque antes de saber qué hay que construir cualquier cifra sería inventada.",
    ],
    factoresTitulo: "De qué depende el precio",
    factores: [
      "Cuántos procesos cubre y cuántas excepciones tiene cada uno. Las excepciones pesan más que las pantallas.",
      "Con qué sistemas se conecta y si esos sistemas permiten conectarse con facilidad.",
      "Los datos que hay que traer: dónde están, en qué estado y cuánto historial hace falta conservar.",
      "Quién lo usa. Un portal abierto a tus clientes exige más diseño y más seguridad que una herramienta para un equipo pequeño.",
      "Los agentes de IA, si aportan: qué deciden solos y qué tiene que aprobar una persona.",
    ],
    comparacionTitulo: "Con qué compararlo: lo que pagas hoy",
    comparacion: [
      "El coste de un software a medida se entiende mejor junto al de lo que ya tienes, que casi nunca es solo la licencia. Nuestra calculadora suma tres partidas (licencias, partner y trabajo manual fuera del sistema) con estos supuestos de partida:",
    ],
    // Claves de CALCULADORA.supuestos: las cifras se leen de la calculadora.
    supuestos: ["erpPrecio", "crmPrecio", "otrosPrecio", "partner", "costeHora", "crecimiento", "subidaPrecios", "anios"],
    cierre: [
      [
        "Son medias orientativas de mercado, no tus cifras: puedes cambiarlas todas en la ",
        { clave: "softwareAMedida", ancla: "calculadora", texto: "calculadora de coste" },
        " y ver el resultado al momento. Si prefieres empezar por los rangos habituales de un proyecto, los explicamos en ",
        { href: "/es/blog/cuanto-cuesta-desarrollar-un-producto-digital", texto: "cuánto cuesta desarrollar un producto digital" },
        ".",
      ],
    ],
  },

  comoTrabajamos: {
    titulo: "Cómo es un desarrollo de software a medida, paso a paso",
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
        q: "¿De quién es el código?",
        a: "Tuyo. Si el día de mañana lo lleva otro equipo, podrá hacerlo.",
      },
      {
        q: "¿Se integra con lo que ya tengo?",
        a: "Sí, es la forma habitual de empezar: lo nuevo se conecta con tu ERP, tu CRM, el correo o los programas que ya uses, siempre que tengan una vía de conexión. En la revisión comprobamos cuál tiene cada uno y, si alguno no la tiene, te lo decimos y buscamos la alternativa.",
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
