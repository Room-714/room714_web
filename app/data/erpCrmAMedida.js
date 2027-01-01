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
    titular: "ERP y CRM a medida para tu empresa",
    subtitulo:
      "Los SaaS de café para todos te obligan a adaptar tus procesos a su software. Hoy hacer software propio cuesta menos que nunca: adaptamos tus herramientas a cómo trabaja tu empresa, con agentes de IA.",
    ctaCalculadora: "Calcula cuánto puedes ahorrar",
    ctaRevision: "Cuéntanos tu caso",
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
    titulo: "ERP y CRM a medida: por qué ahora",
    parrafos: [
      "La IA agéntica ha abaratado el desarrollo de software. Tener herramientas propias, hechas para tus procesos, ha dejado de ser cosa de grandes empresas.",
      "Y no se queda en pantallas: los agentes de IA ejecutan procesos. Pasan datos de una herramienta a otra, preparan documentos o avisan cuando algo se sale de lo normal, mientras tu equipo decide lo que importa.",
    ],
  },

  calculadora: {
    titulo: "¿Cuánto te cuesta tu ERP o tu CRM?",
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

  comoTrabajamos: {
    titulo: "Cómo cambiar de ERP o de CRM sin parar la operación",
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
        q: "¿Cuánto cuesta un ERP o un CRM a medida?",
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
        q: "¿Qué pasa con mis datos al cambiar de ERP o de CRM?",
        a: "Los migramos por partes, proceso a proceso, y lo nuevo convive con tus herramientas actuales mientras tanto.",
      },
      {
        q: "¿Podemos empezar por un solo proceso?",
        a: "Sí.",
      },
      {
        q: "¿Es una alternativa a SAP, Salesforce o HubSpot?",
        a: "Sí, cuando pagas por funciones que no usas o el paquete no se adapta a cómo trabajas. Si te encaja, te diremos que te quedes con él.",
      },
    ],
  },

  formulario: {
    titulo: "Cuéntanos tu caso",
    texto: "30 minutos para que nos cuentes qué te pasa.",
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
    enviar: "Hablemos 30 minutos",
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
