// Página de servicio «Automatización de procesos con IA»
// (/es/automatizacion-de-procesos-con-ia). Destino de una campaña de Google
// Ads desde el 7 de enero de 2027 y página dueña de «automatización de
// procesos con IA», «agentes de IA para empresas», «inteligencia artificial
// para empresas», «digitalización de procesos», «IA para empresas» e
// «implementar IA en la empresa» (headTerms.js). Recibe la 301 de la antigua
// landing /es/incorporar-ia-empresa.
//
// Solo existe en castellano (SOLO_ES de app/lib/routes.mjs). No se edita
// desde el admin.
//
// Reglas:
//   - Clientes siempre anónimos y ninguna cifra de resultados.
//   - Los ejemplos de procesos son genéricos, no de clientes.
//   - Sin calculadora: enlaza a la de Software a medida.
//   - La normativa (AI Act) es una garantía, no el tema de la página.
//   - Sin plazos inventados.

import { ORIGENES } from "@/app/lib/leads/origenes";
import { FORMULARIO_REVISION } from "./formularioRevision";

export const AUTOMATIZACION_IA = {
  seo: {
    title: "Automatización de procesos con IA para empresas | Room 714",
    description:
      "Rediseñamos tus procesos con clientes y empleados y los llevamos a producto digital con agentes de IA que trabajan en producción. Revisión gratuita.",
  },

  hero: {
    titular: "Automatiza tus procesos con agentes de IA que funcionan en producción",
    subtitulo:
      "Revisamos tus procesos con clientes y empleados, los rediseñamos y los llevamos a un producto digital con agentes de IA integrados en tus sistemas. Con observabilidad y control humano.",
    ctaRevision: "Pide una revisión de procesos",
    ctaEjemplos: "Mira qué procesos",
  },

  problema: {
    titulo: "Por qué la IA no llega a tu operación",
    puntos: [
      "Pilotos de IA que funcionan en la demo y no pasan de ahí.",
      "Herramientas genéricas, como chatbots o plataformas de automatización, que no encajan con cómo trabajáis de verdad.",
      "Datos repartidos entre el ERP, el CRM, el correo y los documentos, sin una base fiable sobre la que pueda trabajar un agente.",
    ],
  },

  queHacemos: {
    titulo: "Qué hacemos",
    pasos: [
      {
        titulo: "Revisión de procesos,",
        texto:
          "con tus clientes y con tus empleados: qué se hace, quién lo hace y dónde se pierde el tiempo.",
      },
      {
        titulo: "Diseño del proceso nuevo.",
        texto:
          "Decidimos qué hace el agente, qué hace tu equipo y dónde tiene que validar una persona.",
      },
      {
        titulo: "Agentes de IA integrados en tus sistemas.",
        texto:
          "ERP, CRM, correo y documentos, dentro de un producto digital que tu equipo usa sin fricción.",
      },
      {
        titulo: "Observabilidad y control humano.",
        texto:
          "Registro de lo que hace cada agente, medida de la calidad de su trabajo y aprobación de una persona en las decisiones que importan.",
      },
    ],
  },

  ejemplos: {
    titulo: "Procesos que se pueden automatizar",
    bloques: [
      {
        titulo: "Atención y respuesta a clientes",
        texto:
          "El agente clasifica las consultas y prepara la respuesta con la información de tus sistemas; tu equipo la revisa y la envía.",
      },
      {
        titulo: "Gestión documental y facturas",
        texto:
          "Lectura de facturas, albaranes y contratos, extracción de los datos y registro en tu ERP, con las excepciones para una persona.",
      },
      {
        titulo: "Preparación de pedidos y presupuestos",
        texto:
          "Del correo o el formulario del cliente a un pedido o un presupuesto listo para revisar, con los precios y el stock de tus sistemas.",
      },
      {
        titulo: "Onboarding de empleados",
        texto:
          "Altas, accesos, documentación y primeras tareas, coordinados por un agente que avisa cuando algo se atasca.",
      },
      {
        titulo: "Reporting interno",
        texto:
          "Informes que se preparan solos a partir de tus datos, explicados en lenguaje natural.",
      },
    ],
    nota: "Son ejemplos orientativos: el proceso que automatizamos sale de la revisión.",
  },

  comoTrabajamos: {
    titulo: "Cómo trabajamos",
    pasos: [
      {
        titulo: "Revisión de procesos.",
        texto:
          "Vemos cómo trabaja de verdad tu equipo y elegimos el proceso por el que compensa empezar.",
      },
      {
        titulo: "Diseño del proceso y del agente.",
        texto:
          "Qué hace la IA, qué hace tu equipo y cómo se ve todo en una herramienta que se usa sin manual.",
      },
      {
        titulo: "Construcción por entregas.",
        texto:
          "Un proceso cada vez, conviviendo con tus sistemas actuales y midiendo la calidad del agente desde el primer día.",
      },
      {
        titulo: "Evolución con tu equipo.",
        texto:
          "Formamos a tu equipo para que gane autonomía y pueda hacer evolucionar los agentes y el producto.",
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
          "Agentes, RAG, MCP y modelos de machine learning funcionando en sistemas reales, con observabilidad y evaluación de la calidad de lo que hacen.",
      },
      {
        titulo: "Producto digital, no solo un modelo.",
        destacado: "Producto digital",
        texto:
          "Diseño UX propio: los agentes viven dentro de herramientas que tu equipo y tus clientes entienden y usan.",
      },
      {
        titulo: "La normativa, de serie.",
        destacado: "de serie",
        texto:
          "Diseñamos conforme al RGPD y al Reglamento europeo de IA (AI Act): registro, supervisión humana y transparencia desde el principio.",
      },
      {
        titulo: "Sin inversión inicial.",
        destacado: "Sin inversión",
        texto:
          "Una cuota mensual adaptada a tu caso, con el mantenimiento y la evolución incluidos.",
      },
    ],
  },

  casos: {
    titulo: "Lo hemos hecho antes",
    lista: [
      { clave: "iaEcommerce", etiqueta: "E-commerce de alimentación · IA sin tocar la tienda" },
      { clave: "activacionCanonico", etiqueta: "Plataforma B2B2C · modelo de datos para agentes" },
      { clave: "saasAutogestion", etiqueta: "SaaS B2B regulado · IA en el desarrollo" },
    ],
    todos: ["Más proyectos en ", { clave: "casos", texto: "nuestros casos" }, "."],
  },

  // Sin calculadora en esta página: enlace a la de Software a medida, y a la
  // página hermana.
  verTambien: [
    "¿Usáis un ERP o un CRM de mercado? ",
    { clave: "softwareAMedida", ancla: "calculadora", texto: "Calcula cuánto te cuesta" },
    " y descubre qué puede hacer por ti el ",
    { clave: "softwareAMedida", texto: "software a medida" },
    ".",
  ],

  faq: {
    titulo: "Preguntas frecuentes",
    items: [
      {
        q: "¿Qué procesos se pueden automatizar con IA?",
        a: "Los que se repiten, siguen unas reglas reconocibles y hoy consumen horas de tu equipo: atención a clientes, documentos y facturas, pedidos y presupuestos, onboarding o reporting. En la revisión vemos cuáles compensan en tu empresa.",
      },
      {
        q: "¿En qué se diferencia un agente de IA de la automatización clásica (RPA, Make, Zapier)?",
        a: "La automatización clásica sigue reglas fijas: si el dato cambia de formato o el caso no estaba previsto, se rompe. Un agente de IA entiende textos y documentos, decide el siguiente paso dentro de los límites que le marcamos y pide ayuda a una persona cuando no está seguro. A menudo conviven: reglas fijas donde bastan y agentes donde hace falta criterio.",
      },
      {
        q: "¿Qué pasa con la seguridad y los datos?",
        a: "Cada agente ve solo los datos que necesita, con los permisos que le damos, y queda registro de lo que hace. Las decisiones sensibles pasan por una persona. Diseñamos conforme al RGPD y al Reglamento europeo de IA.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "No hay inversión inicial: es una cuota mensual adaptada a tu caso, con el mantenimiento y la evolución incluidos. La concretamos después de la revisión de procesos.",
      },
      {
        q: "¿Cuánto tarda?",
        a: "Depende del proceso, y no damos plazos antes de la revisión. Empezamos por un solo proceso, lo ponemos en producción por entregas y seguimos con el siguiente.",
      },
    ],
  },

  formulario: {
    ...FORMULARIO_REVISION,
    titulo: "Pide tu revisión de procesos gratuita (45 min)",
    texto:
      "45 minutos para ver tus procesos, decirte cuáles compensa automatizar con IA y por cuál empezar.",
    // Sin calculadora: no se adjunta ningún cálculo.
    conCalculo: null,
    campoLibre: {
      nombre: "proceso",
      etiqueta: "Proceso que quieres automatizar",
      ayuda: "Por ejemplo, las facturas de proveedores",
    },
  },
};

export const ORIGEN_AUTOMATIZACION = ORIGENES.automatizacion;
