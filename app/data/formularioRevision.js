// Textos comunes del formulario «Pide tu revisión» de las páginas de
// servicio (Software a medida y Automatización de procesos con IA). Son los
// mismos de la landing de ERP y CRM a medida; cada página añade su título,
// su texto y su campo libre.

import { ERP_CRM } from "./erpCrmAMedida";

const { nombre, empresa, email, empleados, comentario, conCalculo, privacidad, enviar, enviando, error } =
  ERP_CRM.formulario;

export const FORMULARIO_REVISION = {
  nombre,
  empresa,
  email,
  empleados,
  comentario,
  conCalculo,
  privacidad,
  enviar,
  enviando,
  error,
};
