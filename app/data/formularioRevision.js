// Textos comunes del formulario de contacto de las páginas de servicio
// (Software a medida y Automatización de procesos con IA). Son los mismos de
// la landing de ERP y CRM a medida, título y texto incluidos; cada página
// añade su campo libre.

import { ERP_CRM } from "./erpCrmAMedida";

const { titulo, texto, nombre, empresa, email, empleados, comentario, conCalculo, privacidad, enviar, enviando, error } =
  ERP_CRM.formulario;

export const FORMULARIO_REVISION = {
  titulo,
  texto,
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
