// Calculadora de la landing «ERP y CRM a medida»: cuánto le cuesta a una
// empresa su ERP/CRM de mercado en el horizonte elegido (licencias, partner
// y trabajo manual fuera del sistema) y hasta cuánto podría ahorrar.
//
// Sin "use client": la usan el componente de la calculadora (navegador), el
// API de contacto (que recalcula lo que le llega en lugar de fiarse) y los
// tests. Todos los supuestos viven en CALCULADORA.supuestos: el desplegable
// «Ver supuestos» los pinta desde aquí, con su explicación, y el usuario
// puede ajustarlos dentro de los límites min/max.
//
// Los porcentajes se guardan como el número que ve el usuario (20 = 20 %).
// Los importes no se redondean hasta mostrarlos.

export const CALCULADORA = {
  minimoPersonas: 5,
  maximoPersonas: 100000,
  // El «hasta un 80 %» del mensaje. No es un supuesto ajustable: es el techo
  // de ahorro que se comunica, siempre con la nota de cálculo orientativo.
  ahorroMaximo: 0.8,

  herramientas: {
    erp: { etiqueta: "ERP", erp: true, crm: false },
    crm: { etiqueta: "CRM", erp: false, crm: true },
    ambos: { etiqueta: "Los dos", erp: true, crm: true },
  },
  manual: {
    poco: { etiqueta: "Poco", supuesto: "horasPoco" },
    bastante: { etiqueta: "Bastante", supuesto: "horasBastante" },
    mucho: { etiqueta: "Mucho", supuesto: "horasMucho" },
  },
  porDefecto: { personas: 30, herramientas: "ambos", manual: "bastante" },

  supuestos: {
    erpPrecio: {
      valor: 70,
      unidad: "€/usuario/mes",
      etiqueta: "Licencia de ERP",
      explicacion:
        "Precio de lista de Microsoft Dynamics 365 Business Central Essentials.",
      min: 0,
      max: 1000,
      paso: 1,
    },
    erpUsuarios: {
      valor: 100,
      unidad: "% de usuarios",
      etiqueta: "Usuarios con licencia de ERP",
      explicacion: "Todas las personas que usan las herramientas de gestión.",
      min: 0,
      max: 100,
      paso: 5,
    },
    crmPrecio: {
      valor: 90,
      unidad: "€/usuario/mes",
      etiqueta: "Licencia de CRM",
      explicacion: "Referencia: precios de lista de CRM de mercado.",
      min: 0,
      max: 1000,
      paso: 1,
    },
    crmUsuarios: {
      valor: 30,
      unidad: "% de usuarios",
      etiqueta: "Usuarios con licencia de CRM",
      explicacion: "Comercial y atención al cliente.",
      min: 0,
      max: 100,
      paso: 5,
    },
    otrosPrecio: {
      valor: 20,
      unidad: "€/usuario/mes",
      etiqueta: "Otros SaaS de gestión",
      explicacion:
        "Las herramientas que acompañan al ERP y al CRM: gastos, firma, tareas, informes…",
      min: 0,
      max: 500,
      paso: 1,
    },
    partner: {
      valor: 20,
      unidad: "% de las licencias",
      etiqueta: "Personalización, integraciones y soporte del partner",
      explicacion: "Sobre el coste anual de licencias.",
      min: 0,
      max: 200,
      paso: 5,
    },
    horasPoco: {
      valor: 0.25,
      unidad: "h/usuario/semana",
      etiqueta: "Trabajo manual: poco",
      explicacion: "Horas fuera del sistema (Excel, copiar datos entre herramientas).",
      min: 0,
      max: 40,
      paso: 0.25,
    },
    horasBastante: {
      valor: 0.75,
      unidad: "h/usuario/semana",
      etiqueta: "Trabajo manual: bastante",
      explicacion: "Horas fuera del sistema (Excel, copiar datos entre herramientas).",
      min: 0,
      max: 40,
      paso: 0.25,
    },
    horasMucho: {
      valor: 1.5,
      unidad: "h/usuario/semana",
      etiqueta: "Trabajo manual: mucho",
      explicacion: "Horas fuera del sistema (Excel, copiar datos entre herramientas).",
      min: 0,
      max: 40,
      paso: 0.25,
    },
    costeHora: {
      valor: 25,
      unidad: "€/hora",
      etiqueta: "Coste de una hora de trabajo",
      explicacion: "Coste medio para la empresa de una hora de un empleado.",
      min: 0,
      max: 500,
      paso: 1,
    },
    crecimiento: {
      valor: 10,
      unidad: "% al año",
      etiqueta: "Crecimiento de la plantilla",
      explicacion: "Cada año hay más personas usando las herramientas, y más licencias.",
      min: 0,
      max: 100,
      paso: 1,
    },
    subidaPrecios: {
      valor: 5,
      unidad: "% al año",
      etiqueta: "Subida de precios del SaaS",
      explicacion: "Revisión anual de las tarifas de las licencias.",
      min: 0,
      max: 100,
      paso: 1,
    },
    anios: {
      valor: 3,
      unidad: "años",
      etiqueta: "Horizonte del cálculo",
      explicacion: "Años que suma el cálculo.",
      min: 1,
      max: 5,
      paso: 1,
    },
  },
};

/** { erpPrecio: 70, … }: los valores de los supuestos sin ajustar. */
export function supuestosPorDefecto() {
  return Object.fromEntries(
    Object.entries(CALCULADORA.supuestos).map(([clave, def]) => [clave, def.valor]),
  );
}

/** Un supuesto dentro de sus límites; si no es un número, su valor por defecto. */
export function acotarSupuesto(clave, valor) {
  const def = CALCULADORA.supuestos[clave];
  const n = typeof valor === "string" ? Number(valor.replace(",", ".")) : Number(valor);
  if (valor === "" || valor === null || !Number.isFinite(n)) return def.valor;
  const acotado = Math.min(def.max, Math.max(def.min, n));
  return clave === "anios" ? Math.round(acotado) : acotado;
}

/** Todos los supuestos conocidos, acotados. Ignora claves que no existen. */
export function acotarSupuestos(supuestos = {}) {
  const s = supuestos && typeof supuestos === "object" ? supuestos : {};
  return Object.fromEntries(
    Object.keys(CALCULADORA.supuestos).map((clave) => [
      clave,
      clave in s ? acotarSupuesto(clave, s[clave]) : CALCULADORA.supuestos[clave].valor,
    ]),
  );
}

/** P1: un número entero de personas, como mínimo 5. */
export function personasValidas(valor) {
  if (valor === "" || valor === null || valor === undefined) return false;
  const n = Number(valor);
  return (
    Number.isInteger(n) &&
    n >= CALCULADORA.minimoPersonas &&
    n <= CALCULADORA.maximoPersonas
  );
}

/**
 * El coste en el horizonte (y = 0 … anios-1):
 *   u = personas · (1 + crecimiento)^y      f = (1 + subidaPrecios)^y
 *   licencias = Σ [ERP? u·%ERP·precioERP·12 + CRM? u·%CRM·precioCRM·12 + u·otros·12] · f
 *   personalizaciones = licencias · partner
 *   manual = Σ u · horas · 52 · costeHora
 *   ahorro = total · 0,80
 */
export function calcular(
  { personas, herramientas, manual },
  supuestos = supuestosPorDefecto(),
) {
  const s = supuestos;
  const uso = CALCULADORA.herramientas[herramientas];
  const horas = s[CALCULADORA.manual[manual].supuesto];
  const n = Number(personas);

  let licencias = 0;
  let trabajoManual = 0;
  for (let y = 0; y < s.anios; y++) {
    const u = n * (1 + s.crecimiento / 100) ** y;
    const f = (1 + s.subidaPrecios / 100) ** y;
    const erp = uso.erp ? u * (s.erpUsuarios / 100) * s.erpPrecio * 12 : 0;
    const crm = uso.crm ? u * (s.crmUsuarios / 100) * s.crmPrecio * 12 : 0;
    const otros = u * s.otrosPrecio * 12;
    licencias += (erp + crm + otros) * f;
    trabajoManual += u * horas * 52 * s.costeHora;
  }

  const personalizaciones = licencias * (s.partner / 100);
  const total = licencias + personalizaciones + trabajoManual;
  return {
    licencias,
    personalizaciones,
    manual: trabajoManual,
    total,
    mensual: total / (s.anios * 12),
    ahorro: total * CALCULADORA.ahorroMaximo,
    anios: s.anios,
  };
}

/** Entero con separador de miles es-ES (punto), también con cuatro cifras. */
export function formatearNumero(valor) {
  const n = Math.round(Number(valor) || 0);
  const signo = n < 0 ? "-" : "";
  return signo + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** «273.167 €», con espacio duro para que la cifra no se separe del símbolo. */
export function formatearEuros(valor) {
  return `${formatearNumero(valor)} €`;
}

/** Los importes del resultado, redondeados a euros (para guardar y medir). */
export function redondearResultado(r) {
  return {
    licencias: Math.round(r.licencias),
    personalizaciones: Math.round(r.personalizaciones),
    manual: Math.round(r.manual),
    total: Math.round(r.total),
    mensual: Math.round(r.mensual),
    ahorro: Math.round(r.ahorro),
    anios: r.anios,
  };
}

/**
 * Lo que manda el formulario cuando se usó la calculadora, saneado en el
 * servidor: solo entradas válidas y supuestos conocidos y acotados, y el
 * resultado recalculado aquí. Devuelve null si no hay nada aprovechable.
 */
export function normalizarCalculadora(datos) {
  if (!datos || typeof datos !== "object") return null;
  const e = datos.entrada;
  if (!e || typeof e !== "object") return null;
  if (!personasValidas(e.personas)) return null;
  if (!Object.hasOwn(CALCULADORA.herramientas, e.herramientas)) return null;
  if (!Object.hasOwn(CALCULADORA.manual, e.manual)) return null;

  const entrada = {
    personas: Number(e.personas),
    herramientas: e.herramientas,
    manual: e.manual,
  };
  const supuestos = acotarSupuestos(datos.supuestos);
  return {
    entrada,
    supuestos,
    resultado: redondearResultado(calcular(entrada, supuestos)),
  };
}
