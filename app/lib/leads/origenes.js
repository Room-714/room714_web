// Los valores de `Lead.origen`: de dónde llega cada contacto.
//
// ORIGENES son los que se aceptan hoy en altas nuevas (POST /api/contact).
// Cualquier otro valor que mande el navegador se guarda como "hablemos".
//
// ORIGENES_HISTORICOS son de la campaña «IA en tu empresa», retirada el
// 2026-12-22 (landing /es/incorporar-ia-empresa y cuestionario de IA). Siguen
// en las filas antiguas de la tabla Lead, que no se borran ni se migran, pero
// ya no se aceptan en altas nuevas. Se dejan aquí como registro de lo que
// significan.

export const ORIGENES = {
  hablemos: "hablemos",
  erpCrm: "landing-erp-crm",
  software: "software-a-medida",
  automatizacion: "automatizacion-procesos-ia",
};

export const ORIGENES_HISTORICOS = {
  // Formulario de la landing «Incorporar la IA en tu empresa».
  landingIaEmpresas: "landing-ia-empresas",
  // Cuestionario (inventario) de IA de esa misma landing.
  inventarioIa: "inventario-ia",
};
