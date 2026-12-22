// Envío del formulario «Pide tu revisión» de las páginas de servicio (ERP y
// CRM a medida, Software a medida y Automatización de procesos con IA).
//
// Va aparte del componente (FormularioRevision) para poder probarlo sin
// navegador: qué se manda a /api/contact y cuándo se mide la conversión.

/**
 * El cuerpo que se manda a /api/contact.
 * `leer(nombre)`: el valor de un campo del formulario (FormData#get).
 * `campoLibre`: el nombre del campo libre de la página («herramienta» o
 * «proceso»). `calculo`: el último cálculo de la calculadora o null.
 */
export function cuerpoSolicitud({ leer, origen, campoLibre, campana, calculo }) {
  return {
    origen,
    name: leer("name"),
    company: leer("company"),
    email: leer("email"),
    employees: leer("employees"),
    [campoLibre]: leer(campoLibre),
    message: leer("message"),
    interests: [],
    campana,
    calculadora: calculo
      ? { entrada: calculo.entrada, supuestos: calculo.supuestos }
      : null,
  };
}

/**
 * Manda la solicitud y, solo si el servidor la acepta, mide
 * `solicitud_revision` con el origen de la página (dataLayer de GTM y Vercel
 * Analytics, vía trackEvent). Devuelve true si se envió.
 */
export async function enviarSolicitud(datos, { fetch: f = fetch, track }) {
  try {
    const res = await f("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    if (!res.ok) return false;
    track("solicitud_revision", { origen: datos.origen });
    return true;
  } catch {
    return false;
  }
}
