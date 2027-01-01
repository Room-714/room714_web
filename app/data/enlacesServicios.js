// Frases con enlace hacia las páginas de servicio solo en castellano
// (Software a medida y Automatización de procesos con IA) desde la home y
// Cómo trabajamos. Van aquí y no en los diccionarios porque solo existen en
// castellano. Las pinta FraseConEnlaces (app/components/servicio/Bloques.js):
// textos y { clave, texto } con una clave de routes.mjs.

export const ENLACES_SERVICIOS = {
  home: [
    "¿Buscas algo más concreto? Hacemos ",
    { clave: "softwareAMedida", texto: "software a medida para empresas" },
    " y ",
    { clave: "automatizacionIa", texto: "automatización de procesos con IA" },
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
