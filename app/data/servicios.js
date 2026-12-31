// Las tres páginas de venta, con el texto con el que se enlazan desde el menú,
// el pie, la portada y el cierre de los artículos. Solo existen en castellano
// (SOLO_ES, app/lib/routes.mjs): la versión inglesa no pinta nada de esto.

export const SERVICIOS = [
  {
    clave: "softwareAMedida",
    // Menú y pie.
    nombre: "Software a medida",
    // Portada: el texto del enlace y la frase de su tarjeta.
    enlace: "Software a medida para empresas",
    frase: "El software con el que trabajan tus clientes y tu equipo, hecho a partir de tus procesos.",
    // Cierre de los artículos del blog.
    cierre: "Vemos tus procesos y tus herramientas, y te decimos qué compensa hacer a medida y qué no.",
  },
  {
    clave: "automatizacionIa",
    nombre: "Automatización de procesos con IA",
    enlace: "Automatización de procesos con IA",
    frase: "Agentes de IA que hacen el trabajo repetitivo dentro de tus sistemas, con tu equipo al mando.",
    cierre: "Vemos tus procesos y te decimos cuáles compensa automatizar con IA y por cuál empezar.",
  },
  {
    clave: "erpCrm",
    nombre: "ERP y CRM a medida",
    enlace: "ERP y CRM a medida",
    frase: "Tus herramientas de gestión, adaptadas a cómo trabaja tu empresa y con agentes de IA.",
    cierre: "Vemos tu ERP, tu CRM y lo que se hace fuera de ellos, y te decimos qué compensa cambiar y qué no.",
  },
];

/** El servicio de una clave de SOLO_ES. */
export const servicio = (clave) => SERVICIOS.find((s) => s.clave === clave);
