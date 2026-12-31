"use client";

import { useEffect, useRef } from "react";

// El contenedor central mide 1600 px (max-w-400 en el layout) y es opaco:
// hasta ese ancho tapa el vídeo entero y no hay nada que ver.
const SE_VE = "(min-width: 1601px)";

/**
 * El vídeo de los laterales. Sin `autoPlay` a propósito: ese atributo anula
 * `preload="none"` y el navegador lo descargaría a la vez que el contenido.
 * Arranca cuando la página ha terminado de cargar y solo si se ve.
 */
export default function FondoVideo() {
  const ref = useRef(null);

  useEffect(() => {
    const seVe = window.matchMedia(SE_VE);
    const actualizar = () => {
      if (document.readyState !== "complete") return;
      if (seVe.matches) ref.current?.play().catch(() => {});
      else ref.current?.pause();
    };

    actualizar();
    window.addEventListener("load", actualizar);
    seVe.addEventListener("change", actualizar);
    return () => {
      window.removeEventListener("load", actualizar);
      seVe.removeEventListener("change", actualizar);
    };
  }, []);

  return (
    <video
      ref={ref}
      preload="none"
      muted
      loop
      playsInline
      className="w-full h-full object-cover"
    >
      <source src="/videos/background.mp4" type="video/mp4" />
    </video>
  );
}
