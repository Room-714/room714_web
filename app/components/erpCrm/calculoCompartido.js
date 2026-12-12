"use client";

import { CLAVE_CALCULO } from "@/app/data/erpCrmAMedida";

// El último cálculo de la calculadora, para que el formulario lo adjunte al
// envío. Vive en sessionStorage (muere con la pestaña) y no sale del
// navegador hasta que se envía el formulario. El evento avisa al formulario
// de que hay un cálculo nuevo sin acoplar los dos componentes.

export const EVENTO_CALCULO = "r714:calculo-erp";

/** datos: { entrada, supuestos, resultado } o null para borrarlo. */
export function guardarCalculo(datos) {
  try {
    if (datos) sessionStorage.setItem(CLAVE_CALCULO, JSON.stringify(datos));
    else sessionStorage.removeItem(CLAVE_CALCULO);
  } catch {
    // Sin sessionStorage: el formulario se envía sin el cálculo.
  }
  try {
    window.dispatchEvent(new CustomEvent(EVENTO_CALCULO, { detail: datos }));
  } catch {
    // Silencio deliberado.
  }
}

/**
 * El cálculo guardado, como texto: useSyncExternalStore compara instantáneas
 * por identidad, y un string igual no provoca otro render.
 */
export function leerCalculoCrudo() {
  try {
    return sessionStorage.getItem(CLAVE_CALCULO);
  } catch {
    return null;
  }
}

/** Para useSyncExternalStore: avisa cuando la calculadora guarda un cálculo. */
export function suscribirCalculo(avisar) {
  window.addEventListener(EVENTO_CALCULO, avisar);
  return () => window.removeEventListener(EVENTO_CALCULO, avisar);
}
