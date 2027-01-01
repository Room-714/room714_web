"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { VIDEO_ROOM714 as V } from "@/app/data/videoRoom714";
import { medirVideoPlay } from "@/app/lib/videoRoom714";

// El botón desaparece al pulsarlo: el foco pasa al reproductor para que quien
// usa el teclado no vuelva al principio de la página.
const enfocar = (iframe) => iframe?.focus({ preventScroll: true });

/**
 * El vídeo de presentación. Hasta que se pulsa solo hay una portada local:
 * ninguna petición a YouTube. El hueco de 16:9 es el mismo antes y después,
 * así que nada salta.
 */
export default function VideoRoom714() {
  const [reproduciendo, setReproduciendo] = useState(false);

  const reproducir = () => {
    medirVideoPlay();
    setReproduciendo(true);
  };

  return (
    <div className="relative w-full aspect-video rounded-4xl overflow-hidden bg-black">
      {reproduciendo ? (
        <iframe
          ref={enfocar}
          src={`${V.embedUrl}?autoplay=1&rel=0&playsinline=1`}
          title={V.tituloIframe}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        // Toda la portada es el botón; el círculo solo lo señala.
        <button
          type="button"
          onClick={reproducir}
          aria-label={V.boton}
          className="group absolute inset-0 w-full h-full cursor-pointer rounded-4xl focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-red-500"
        >
          <Image
            src={V.portada}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 820px, 100vw"
            className="object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-red-600 group-hover:bg-red-700 text-white transition-all group-active:scale-95">
              <Play className="w-7 h-7 md:w-9 md:h-9 ml-1" fill="currentColor" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
