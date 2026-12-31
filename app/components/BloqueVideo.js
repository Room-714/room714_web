import PrimaryButton from "@/app/components/PrimaryButton";
import VideoRoom714 from "@/app/components/VideoRoom714";
import { H2, TEXTO } from "@/app/components/servicio/Bloques";
import { VIDEO_ROOM714 as V } from "@/app/data/videoRoom714";
import { CLARO, OSCURO } from "@/app/lib/layout";

/**
 * Título, una línea de texto y el vídeo de presentación. La sección (fondo y
 * márgenes) la pone cada página. `anclaRevision`: solo en las páginas con
 * formulario, añade debajo el botón que lleva a él, igual que el principal de
 * la cabecera.
 */
export default function BloqueVideo({ claro = false, claseTitulo = H2, anclaRevision = null, placement }) {
  const color = claro ? CLARO : OSCURO;
  return (
    <div className="max-w-4xl">
      <h2 className={`${claseTitulo} ${color.titulo} mb-6 text-balance`}>{V.titulo}</h2>
      <p className={`${TEXTO} ${color.cuerpo} mb-8`}>{V.texto}</p>
      <VideoRoom714 />
      {anclaRevision && (
        <div className="mt-8">
          <PrimaryButton
            text={V.botonRevision}
            isRed={true}
            href={`#${anclaRevision}`}
            track="cta_click"
            trackPlacement={placement}
          />
        </div>
      )}
    </div>
  );
}
