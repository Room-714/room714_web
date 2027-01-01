// Frases con enlace hacia las páginas de servicio solo en castellano
// (Software a medida, Automatización de procesos con IA y ERP y CRM a
// medida) desde la home, Cómo trabajamos y el pie. Van aquí y no en los diccionarios porque solo existen en
// castellano. Las pinta FraseConEnlaces (app/components/servicio/Bloques.js):
// textos y { clave, texto } con una clave de routes.mjs.

export const ENLACES_SERVICIOS = {
  home: [
    "¿Buscas algo más concreto? Hacemos ",
    { clave: "softwareAMedida", texto: "software a medida para empresas" },
    ", ",
    { clave: "automatizacionIa", texto: "automatización de procesos con IA" },
    " y ",
    { clave: "erpCrm", texto: "ERP y CRM a medida" },
    ".",
  ],
  comoTrabajamos: [
    "Con este mismo método hacemos ",
    { clave: "softwareAMedida", texto: "software a medida" },
    " para los procesos con tus clientes y tus empleados, y ",
    { clave: "automatizacionIa", texto: "automatización de procesos con agentes de IA" },
    ".",
  ],
};

/** La línea de enlaces del pie, encima de la de Empleo y los legales. */
export const ENLACES_PIE = [
  { clave: "softwareAMedida", texto: "Software a medida" },
  { clave: "automatizacionIa", texto: "Automatización de procesos con IA" },
  { clave: "erpCrm", texto: "ERP y CRM a medida" },
];
