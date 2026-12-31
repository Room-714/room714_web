import PrimaryButton from "@/app/components/PrimaryButton";
import VideoRoom714 from "@/app/components/VideoRoom714";
import { VIDEO_ROOM714 as V } from "@/app/data/videoRoom714";
import { CLARO, OSCURO } from "@/app/lib/layout";

/**
 * Título, una línea de texto y el vídeo de presentación. La sección (fondo y
 * márgenes) la pone cada página. `anclaRevision`: solo en las páginas con
 * formulario, añade debajo el botón que lleva a él, igual que el principal de
 * la cabecera.
 *
 * Alineado a la derecha en todos los anchos: es una de las dos excepciones de
 * docs/guia-de-estilo.md.
 */
export default function BloqueVideo({ claro = false, anclaRevision = null, placement }) {
  const color = claro ? CLARO : OSCURO;
  return (
    <div className="ml-auto max-w-4xl text-right">
      <h2 className={`t-h2 ${color.titulo} mb-6 text-balance`}>{V.titulo}</h2>
      <p className={`t-texto ${color.cuerpo} ml-auto max-w-lectura text-balance mb-8`}>{V.texto}</p>
      <VideoRoom714 />
      {anclaRevision && (
        <div className="mt-8 flex justify-end">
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
