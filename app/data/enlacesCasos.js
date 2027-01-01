// Frases de los tres casos que enlazan a una página de servicio, solo en
// castellano, que es donde existen esas páginas. No cambian ninguna palabra:
// `texto` es literal del diccionario (es.casos) y la plantilla del caso lo
// convierte en enlace. `hicimos` va por índice de paso.

export const ENLACES_CASOS = {
  saasAutogestion: {
    hicimos: { 1: { clave: "softwareAMedida", texto: "Una plataforma nueva diseñada desde la tarea del cliente" } },
    donde: { clave: "erpCrm", texto: "muchas herramientas corporativas que antes eran imprescindibles" },
  },
  activacionCanonico: {
    donde: { clave: "automatizacionIa", texto: "IA agéntica" },
  },
  iaEcommerce: {
    llevamos: { clave: "automatizacionIa", texto: "llevar IA a producción en una empresa" },
  },
};
