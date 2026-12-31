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

  agente: {
    titulo: "Qué es un agente de IA y qué hace en una empresa",
    parrafos: [
      "Un agente de IA es un programa que recibe un objetivo, entiende la información que tiene delante y da los pasos necesarios para cumplirlo usando tus herramientas. No se limita a contestar, como un chatbot: consulta el ERP, abre el documento adjunto, rellena la ficha, prepara el correo y deja constancia de lo que ha hecho.",
      "Lo que lo hace útil en una empresa no es el modelo de IA, sino lo que lo rodea: los datos a los que accede, los permisos que tiene y el punto exacto en el que debe parar y preguntar. Por eso cada agente que ponemos en marcha tiene cuatro cosas definidas:",
    ],
    puntos: [
      "Una tarea concreta. «Registrar las facturas de proveedores» funciona; «ayudar en administración», no.",
      "Unas fuentes de información fiables: los sistemas y documentos que puede consultar, y solo esos.",
      "Unos límites: qué puede hacer por su cuenta, qué deja preparado para que alguien lo apruebe y qué no toca nunca.",
      "Una medida de calidad, para saber cuándo acierta, cuándo se equivoca y si mejora o empeora con el tiempo.",
    ],
    cierre: [
      "Un ejemplo de cómo se reparte el trabajo: llega un pedido por correo con una referencia mal escrita. El agente lo lee, identifica al cliente, propone la referencia correcta y deja el pedido preparado. Una persona lo confirma. Tu equipo deja de teclear pedidos y se queda con la parte que necesita criterio.",
    ],
  },

  rpa: {
    titulo: "Automatización con IA o RPA: en qué se diferencian",
    parrafos: [
      "RPA son las siglas en inglés de automatización robótica de procesos: programas que repiten los mismos clics y copian los mismos campos que haría una persona. Va muy bien cuando el proceso es siempre idéntico. La automatización con IA entra cuando no lo es.",
    ],
    bloques: [
      {
        titulo: "Cuándo basta con RPA o reglas fijas",
        texto:
          "Los datos llegan siempre en el mismo formato, los pasos no cambian y hay pocas excepciones: pasar un listado de un programa a otro, generar un informe periódico o enviar un aviso cuando cambia un estado. Es más sencillo, más predecible y más fácil de revisar.",
      },
      {
        titulo: "Cuándo hace falta un agente de IA",
        texto:
          "La información llega en texto libre o en documentos distintos cada vez, hay que interpretar lo que pide el cliente o el siguiente paso depende del caso. Un agente se adapta a esas variaciones, y a cambio necesita supervisión y medida.",
      },
    ],
    cierre: [
      "No hay que elegir uno para toda la empresa. En un mismo proceso, la IA puede leer y clasificar lo que llega, y unas reglas fijas hacer el registro. Usar IA donde basta una regla encarece el proceso y lo hace menos predecible, así que empezamos siempre por lo más simple que funcione.",
    ],
  },

  coste: {
    titulo: "Cuánto cuesta automatizar un proceso con IA",
    parrafos: [
      "No hay inversión inicial: trabajamos con una cuota mensual adaptada a tu caso, con el mantenimiento y la evolución incluidos, y la concretamos después de la revisión. Lo que sí podemos adelantarte es de qué depende:",
    ],
    factores: [
      "El número de excepciones. Un proceso con un camino claro cuesta mucho menos que otro lleno de variantes que solo conoce una persona.",
      "El estado de los datos. Si están repartidos o se contradicen, hay que ordenarlos antes de que un agente pueda fiarse de ellos.",
      "Los sistemas con los que se conecta y las facilidades que dan para conectarse.",
      "El volumen, porque cada documento o consulta que procesa un modelo de IA tiene un coste de uso.",
      "El riesgo de equivocarse. Cuanto más delicada es la decisión, más controles, pruebas y supervisión hacen falta.",
      "La herramienta que usa tu equipo para revisar y aprobar: a veces sirve una que ya tenéis y a veces hay que construirla.",
    ],
    cierre: [
      "Para saber si compensa, compara esa cuota con lo que hoy cuesta el proceso: las horas que se le dedican, los errores que hay que corregir y lo que se retrasa por el camino. Si el proceso ocurre pocas veces al mes, probablemente no merezca la pena, y te lo diremos.",
      [
        "Si el trabajo manual viene de que tus herramientas no encajan entre sí, quizá el problema esté antes: mira ",
        { clave: "erpCrm", texto: "ERP y CRM a medida" },
        " o el resto del ",
        { clave: "softwareAMedida", texto: "software a medida para empresas" },
        " que desarrollamos.",
      ],
    ],
  },

  ejemplos: {
    titulo: "Qué procesos se pueden automatizar con IA",
    parrafos: [
      "Los mejores candidatos comparten tres rasgos: se repiten a menudo, siguen unas reglas que tu equipo sabría explicar y parten de información que llega en correos, documentos o formularios. Estos cinco suelen cumplirlos:",
    ],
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
      {
        q: "¿De quién es el código?",
        a: "Tuyo. Si el día de mañana lo lleva otro equipo, podrá hacerlo.",
      },
      {
        q: "¿Se integra con lo que ya tengo?",
        a: "Sí. Los agentes trabajan dentro de tus sistemas: ERP, CRM, correo y documentos. En la revisión comprobamos cómo se conecta cada uno y, si alguno no lo permite, te lo decimos y buscamos la alternativa.",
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
