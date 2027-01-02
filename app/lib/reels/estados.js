// Estados de un reel en el panel. Sin dependencias: lo importa también el
// cliente.
export const ETIQUETA_REEL = {
  PENDIENTE: { texto: "pendiente", clase: "border-gray-300 text-gray-700 bg-white" },
  PARA_REVISAR: { texto: "para revisar", clase: "border-amber-400 text-amber-800 bg-amber-50" },
  ENCOLADO: { texto: "encolado", clase: "border-green-500 text-green-800 bg-green-50" },
  FALLIDO: { texto: "fallido", clase: "border-red-400 text-red-800 bg-red-50" },
};
