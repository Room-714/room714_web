"use client";

import { useEffect } from "react";
import { trackEvent } from "@/app/lib/analytics";

const EVENTOS_REDES = [
  ['a[href*="linkedin.com"]', "linkedin_click"],
  ['a[href*="instagram.com"]', "instagram_click"],
];

/** El enlace a una red social que contiene el elemento pulsado y su evento. */
export function clicEnRedSocial(elemento) {
  for (const [selector, nombre] of EVENTOS_REDES) {
    const enlace = elemento.closest?.(selector);
    if (enlace) return { enlace, nombre };
  }
  return null;
}

/**
 * Un único oyente de clics en todo el documento, en lugar de un onClick por
 * botón. Así los CTA siguen siendo componentes de servidor (PrimaryButton
 * recibe su icono como prop, y eso no cruza la frontera cliente/servidor) y
 * marcar un botón cuesta añadirle un atributo, no convertirlo en cliente.
 *
 * Dos cosas se miden aquí:
 *
 *   - Cualquier elemento con data-track="nombre_del_evento".
 *   - Cualquier enlace a linkedin.com o instagram.com, sin marcarlo uno a uno.
 */
export default function AnalyticsEvents() {
  useEffect(() => {
    const alHacerClic = (evento) => {
      const marcado = evento.target.closest?.("[data-track]");
      if (marcado) {
        trackEvent(marcado.dataset.track, {
          placement: marcado.dataset.trackPlacement || undefined,
          path: window.location.pathname,
        });
        return;
      }

      const red = clicEnRedSocial(evento.target);
      if (red) {
        trackEvent(red.nombre, {
          placement: red.enlace.dataset.trackPlacement || undefined,
          path: window.location.pathname,
        });
      }
    };

    document.addEventListener("click", alHacerClic, { capture: true });
    return () =>
      document.removeEventListener("click", alHacerClic, { capture: true });
  }, []);

  return null;
}
