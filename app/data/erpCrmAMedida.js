// Landing de campaña «ERP y CRM a medida» (Google Ads, diciembre de 2026).
//
// Solo existe en castellano (la ruta vive en SOLO_ES de app/lib/routes.mjs),
// así que sus textos van aquí y no en los diccionarios, que son bilingües.
//
// Reglas del encargo:
//   - Clientes siempre anónimos y ninguna cifra de clientes: se enlaza a
//     /es/casos en lugar de dar datos.
//   - El «hasta un 80 %» de ahorro solo aparece en la calculadora, nunca sin
//     «hasta» y siempre con `calculadora.nota` debajo. Lo vigila
//     app/lib/calculadoraErp.test.js.
//   - Sin plazos inventados en «Cómo trabajamos».

import { ORIGENES } from "@/app/lib/leads/origenes";

export const ERP_CRM = {
  seo: {
    title: "ERP y CRM a medida con agentes de IA | Room 714",
    description:
      "Los SaaS de café para todos te obligan a adaptar tus procesos. Hoy el software propio cuesta menos: tu ERP y tu CRM a medida, con agentes de IA.",
  },

  hero: {
    titular: "Tu ERP y tu CRM, hechos a la medida de tu empresa",
    subtitulo:
      "Los SaaS de café para todos te obligan a adaptar tus procesos a su software. Hoy hacer software propio cuesta menos que nunca: adaptamos tus herramientas a cómo trabaja tu empresa, con agentes de IA.",
    ctaCalculadora: "Calcula cuánto puedes ahorrar",
    ctaRevision: "Pide una revisión de procesos",
  },

  problema: {
    titulo: "Lo que cuesta el café para todos",
    puntos: [
      "Licencias por usuario que crecen con la plantilla: cada persona que entra sube la factura.",
      "Funciones que pagas y no usas, porque el paquete está pensado para todas las empresas a la vez.",
      "Personalizaciones e integraciones caras, que dependen del partner y de su calendario.",
      "Procesos que viven fuera del sistema, en Excel y en el correo, porque el software no se adapta a cómo trabajáis.",
    ],
  },

  porQueAhora: {
    titulo: "¿Por qué ahora?",
    parrafos: [
      "La IA agéntica ha abaratado el desarrollo de software. Tener herramientas propias, hechas para tus procesos, ha dejado de ser cosa de grandes empresas.",
      "Y no se queda en pantallas: los agentes de IA ejecutan procesos. Pasan datos de una herramienta a otra, preparan documentos o avisan cuando algo se sale de lo normal, mientras tu equipo decide lo que importa.",
    ],
  },

  calculadora: {
    titulo: "¿Cuánto te cuesta el café para todos?",
    texto:
      "Tres preguntas para estimar lo que pagas entre licencias, partner y trabajo manual.",
    personas: {
      pregunta: "¿Cuántas personas usan vuestras herramientas de gestión?",
      error: "Indica un número entero de al menos 5 personas.",
    },
    herramientas: { pregunta: "¿Qué usáis?" },
    manual: {
      pregunta:
        "¿Cuánto trabajo se hace fuera del sistema (Excel, copiar datos entre herramientas)?",
    },
    calcular: "Calcular",
    vacio: "Responde las tres preguntas y pulsa «Calcular».",
    resultado: {
      // {anios} se sustituye por el horizonte («3 años»)
      total: "Lo que te cuesta en {anios}",
      mensual: "unos {mensual} al mes",
      licencias: "Licencias",
      personalizaciones: "Personalización, integraciones y soporte del partner",
      manual: "Trabajo manual fuera del sistema",
    },
    // {ahorro} y {anios} se sustituyen al pintar. El 80 % va siempre con
    // «hasta» y con la nota debajo.
    mensaje:
      "Con Room 714 podrías ahorrar hasta un 80 % de este coste (unos {ahorro} en {anios}), sin renunciar a nada de lo que usas hoy e incluso mejorándolo: un entorno hecho a la medida de tus procesos, con agentes de IA que trabajan para tu equipo. Y no te dejamos dependiendo de nosotros: formamos a tu equipo para que gane autonomía y pueda hacer evolucionar el nuevo entorno.",
    nota: "Cálculo orientativo con precios de lista públicos y supuestos medios. El ahorro real depende de tus procesos y se concreta en la revisión.",
    cta: "Quiero mi revisión gratuita",
    supuestos: {
      titulo: "Ver supuestos",
      texto:
        "Son medias de mercado. Cámbialos si conoces tus cifras: el resultado se recalcula al momento.",
      restablecer: "Restablecer supuestos",
    },
  },

  erp: {
    titulo: "ERP a medida: cuándo compensa frente a un ERP estándar",
    parrafos: [
      "Un ERP estándar resuelve muy bien lo que todas las empresas hacen igual. El problema empieza con lo que haces de otra manera: tus tarifas, tu forma de producir, tus condiciones con cada cliente. Ahí el programa pide personalizaciones, y cada personalización se paga al hacerla y otra vez en cada actualización.",
      "Un ERP a medida parte de tu proceso y solo tiene lo que usas. Compensa cuando se cumplen varias de estas señales:",
    ],
    puntos: [
      "Hay hojas de cálculo que completan lo que el ERP no hace, y alguien dedica parte de la semana a cuadrarlas.",
      "Pagas licencias completas para personas que solo consultan un dato o validan un paso.",
      "Un cambio pequeño tarda porque depende del calendario del partner.",
      "El mismo dato se escribe en dos programas y no siempre coincide.",
      "Formar a alguien nuevo consiste, sobre todo, en explicarle los atajos para esquivar el sistema.",
    ],
    cierre: [
      "Un ERP a medida puede llevar tarifas distintas por cliente, avisar cuando un material no va a llegar a tiempo, pedir la aprobación de una compra a quien toca o enseñar a cada persona solo lo que necesita para su trabajo. No es una versión reducida de un ERP grande, sino tu manera de operar convertida en herramienta.",
      "Si solo te suena una de las señales, quizá baste con integrar mejor lo que ya tienes. Y si tu empresa trabaja como la mayoría de su sector, un ERP estándar bien implantado es una buena decisión: no hay motivo para construir lo que ya existe.",
      [
        "Tampoco hay que cambiarlo todo. Puedes dejar la contabilidad donde está y empezar por el proceso que más duele, como pedidos, almacén o compras. El mismo criterio vale para cualquier otra herramienta, y lo explicamos en ",
        { clave: "softwareAMedida", texto: "software a medida para empresas" },
        ".",
      ],
    ],
  },

  crm: {
    titulo: "CRM a medida: cuándo se te queda corto el CRM estándar",
    parrafos: [
      "Los CRM de mercado están pensados para un equipo comercial que persigue oportunidades por fases. Si vendes así, encajan. Si tu venta depende de visitas, renovaciones, proyectos largos o distribuidores, el equipo acaba rellenando campos para el informe y llevando la relación con el cliente en otra parte.",
      "Estas son las señales de que se te ha quedado corto:",
    ],
    puntos: [
      "El equipo comercial apunta lo importante en su libreta o en el correo, y el CRM se rellena a última hora.",
      "Atención al cliente no ve lo que se prometió en la venta, y ventas no ve las incidencias abiertas.",
      "Para preparar un presupuesto hay que salir del CRM y buscar precios, stock o condiciones en otro sitio.",
      "Los informes no responden a lo que pregunta la dirección y se rehacen a mano.",
      "Usas una parte pequeña de las funciones, pero pagas el plan que las incluye todas.",
    ],
    cierre: [
      "Antes de cambiarlo, conviene mirar por qué no se usa. A veces sobran campos obligatorios o falta una integración, y con eso basta. Otras veces el problema es de fondo: el CRM obliga a contar la venta de una forma que no es la vuestra, y ninguna configuración lo arregla.",
      "Un CRM a medida pone delante lo que tu equipo necesita en cada conversación: qué ha comprado el cliente, qué tiene pendiente, qué se le prometió y cuál es el siguiente paso. Y como comparte datos con el ERP, el presupuesto aceptado se convierte en pedido sin volver a escribirlo.",
      [
        "Es también donde antes se nota la IA: un agente puede resumir la última conversación, preparar el seguimiento o avisar de un cliente que ha dejado de pedir. Tienes más ejemplos en ",
        { clave: "automatizacionIa", texto: "automatización de procesos con IA" },
        ".",
      ],
    ],
  },

  porDondeEmpezar: {
    titulo: "¿ERP, CRM o los dos? Por dónde empezar",
    parrafos: [
      "No hace falta decidirlo todo de golpe. Empieza por el sitio donde hoy se pierde más tiempo o más dinero y deja que lo demás venga después:",
    ],
    puntos: [
      "Si el atasco está dentro (pedidos que se reescriben, stock que no cuadra, compras sin control), empieza por la parte de ERP.",
      "Si está fuera (oportunidades que se enfrían, clientes que preguntan dos veces lo mismo), empieza por la de CRM.",
      "Si está entre los dos, porque ventas promete lo que operaciones no puede cumplir, empieza por conectar los datos que comparten.",
    ],
    cierre: [
      "En la revisión de procesos lo vemos contigo: qué herramientas tenéis, qué se hace fuera de ellas y qué cambio se notaría antes. Sales con una propuesta de por dónde empezar, también si la respuesta es que no hace falta cambiar nada.",
    ],
  },

  comoTrabajamos: {
    titulo: "Cómo trabajamos",
    pasos: [
      {
        titulo: "Revisión de procesos y herramientas.",
        texto:
          "Vemos cómo trabaja de verdad tu equipo, qué hace cada herramienta y dónde se pierde el tiempo. Lo que funciona se queda.",
      },
      {
        titulo: "Diseño del entorno a medida.",
        texto:
          "Diseñamos las herramientas a partir de tus procesos, no al revés, y decidimos dónde un agente de IA puede encargarse del trabajo repetitivo.",
      },
      {
        titulo: "Construcción por partes, conviviendo con lo actual.",
        texto:
          "Sustituimos un proceso cada vez, sin parar la operación: lo nuevo convive con lo que ya tienes hasta que deja de hacer falta.",
      },
      {
        titulo: "Formación de tu equipo.",
        texto:
          "Formamos a tu equipo para que gane autonomía en la evolución del nuevo entorno.",
      },
      {
        titulo: "Evolución continua.",
        texto:
          "El entorno crece con tu empresa, con una cuota mensual y sin inversión inicial.",
      },
    ],
    casos: {
      antes: "¿Quieres ver cómo trabajamos con otras empresas? ",
      enlace: "Mira nuestros casos",
      despues: ".",
    },
  },

  honestidad: {
    titulo: "No siempre compensa salir de un SaaS.",
    texto:
      "A veces basta con integrarlo y poner agentes encima. Si es tu caso, te lo decimos.",
    remate:
      "Mantenemos lo que funciona, como la contabilidad o las nóminas, y sustituimos lo que no.",
  },

  faq: {
    titulo: "Preguntas frecuentes",
    items: [
      {
        q: "¿Cuánto cuesta?",
        a: "Una cuota mensual adaptada a tu caso, sin inversión inicial. La concretamos después de la revisión de procesos, cuando sabemos qué hay que construir.",
      },
      {
        q: "¿Y el mantenimiento y la evolución?",
        a: "Están incluidos en la cuota.",
      },
      {
        q: "¿Dependeremos de vosotros?",
        a: "No. Formamos a tu equipo para que gane autonomía y pueda hacer evolucionar el entorno.",
      },
      {
        q: "¿Qué pasa con mis datos?",
        a: "Los migramos por partes, proceso a proceso, y lo nuevo convive con tus herramientas actuales mientras tanto.",
      },
      {
        q: "¿Podemos empezar por un solo proceso?",
        a: "Sí, y es lo que recomendamos: se elige el proceso que más compensa y el resto llega después.",
      },
      {
        q: "¿Cuánto tarda?",
        a: "Depende de los procesos que cubra, y no damos plazos antes de la revisión. Sustituimos un proceso cada vez: el primero empieza a usarse mientras preparamos el siguiente.",
      },
      {
        q: "¿De quién es el código?",
        a: "Tuyo. Si el día de mañana lo lleva otro equipo, podrá hacerlo.",
      },
      {
        q: "¿Se integra con lo que ya tengo?",
        a: "Sí. Mantenemos lo que funciona, como la contabilidad o las nóminas, y conectamos con ello lo nuevo. En la revisión comprobamos cómo se conecta cada herramienta y, si alguna no lo permite, te lo decimos.",
      },
    ],
  },

  formulario: {
    titulo: "Pide una revisión de procesos",
    texto:
      "45 minutos para ver tus procesos y tus herramientas, y decirte qué compensa cambiar y qué no.",
    nombre: "Nombre",
    empresa: "Empresa",
    email: "Email",
    empleados: {
      pregunta: "Número de empleados",
      opciones: ["Menos de 20", "De 20 a 50", "De 51 a 250", "De 251 a 500", "Más de 500"],
    },
    // El campo libre: se envía como `herramienta`.
    campoLibre: {
      nombre: "herramienta",
      etiqueta: "Herramienta principal",
      ayuda: "La que más usáis",
    },
    comentario: "Comentario (opcional)",
    // {total} y {anios} se sustituyen al pintar.
    conCalculo:
      "Adjuntaremos tu cálculo a la solicitud: {total} en {anios}.",
    privacidad: {
      antes: "Al enviar aceptas la ",
      enlace: "política de privacidad",
      despues: ". Usamos tus datos solo para responder a tu solicitud.",
    },
    enviar: "Pide tu revisión gratuita de 45 min",
    enviando: "Enviando…",
    error: "No hemos podido enviarlo. Inténtalo de nuevo en unos minutos.",
  },
};

/** Origen con el que se guarda el contacto, en `Lead.origen`. */
export const ORIGEN_ERP_CRM = ORIGENES.erpCrm;

/** Anclas de la página, para los botones. */
export const ANCLAS = { calculadora: "calculadora", revision: "revision" };

/** Dónde deja la calculadora su último cálculo para el formulario. */
export const CLAVE_CALCULO = "r714_calculadora_erp";
/** Marca de que calculadora_completada ya se midió en esta sesión. */
export const CLAVE_EVENTO = "r714_calculadora_erp_medida";

/** «3 años», «1 año». */
export const textoAnios = (n) => `${n} ${n === 1 ? "año" : "años"}`;
