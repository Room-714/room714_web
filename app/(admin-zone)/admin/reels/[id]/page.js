import Link from "next/link";
import { prisma } from "@/app/lib/prisma";
import { ETIQUETA_REEL } from "@/app/lib/reels/estados";
import { urlPost } from "@/app/lib/reels/reels";
import AccionesReel from "../AccionesReel";

export const dynamic = "force-dynamic";
// La aprobación espera la respuesta de Make (hasta 30 s).
export const maxDuration = 60;

const EXPLICACION = {
  PENDIENTE: "El vídeo se produce en el PC de lunes a viernes a las 11:00. Recibirás un correo cuando esté listo.",
  ENCOLADO: "Aprobado y en la cola de Make, que lo publicará en Instagram y YouTube en su siguiente hueco.",
};

export default async function ReelPage({ params }) {
  const { id } = await params;
  const reel = /^\d{1,9}$/.test(id)
    ? await prisma.reel.findUnique({ where: { id: Number(id) } })
    : null;

  const volver = (
    <Link href="/admin" className="inline-flex items-center min-h-11 text-sm font-bold underline">
      ← Volver a los posts
    </Link>
  );

  if (!reel) {
    return (
      <main className="min-h-screen bg-gray-100 text-black p-4 md:p-8 max-w-4xl mx-auto">
        {volver}
        <h1 className="mt-6 text-2xl font-black">Este reel no existe</h1>
      </main>
    );
  }

  const etiqueta = ETIQUETA_REEL[reel.estado];
  return (
    <main className="min-h-screen bg-gray-100 text-black p-4 md:p-8 max-w-4xl mx-auto">
      {volver}
      <div className="mt-2 bg-white rounded-3xl p-5 md:p-8 border border-gray-200 shadow-sm">
        <span className={`inline-block px-2 py-0.5 rounded border text-xs font-bold ${etiqueta.clase}`}>
          Reel: {etiqueta.texto}
        </span>
        <h1 className="mt-3 text-2xl md:text-3xl font-black">{reel.tituloReel ?? reel.titulo}</h1>
        <a
          href={urlPost(reel.slug)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center min-h-11 text-sm underline text-gray-600"
        >
          Ver el post
        </a>

        <div className={`mt-4 grid gap-6 ${reel.videoUrl ? "md:grid-cols-[280px_1fr]" : ""}`}>
          {reel.videoUrl && (
            <video
              src={reel.videoUrl}
              controls
              playsInline
              preload="metadata"
              className="w-full max-w-[280px] mx-auto aspect-[9/16] rounded-2xl bg-black"
            />
          )}
          <div className="min-w-0">
            {EXPLICACION[reel.estado] && (
              <p className="mb-4 text-sm text-gray-700">{EXPLICACION[reel.estado]}</p>
            )}
            {reel.estado === "FALLIDO" && (
              <p role="alert" className="mb-4 p-4 rounded-2xl border-2 border-red-500 text-sm break-words">
                {reel.motivo}
              </p>
            )}
            {reel.estado === "PENDIENTE" && reel.notaRechazo && (
              <>
                <h2 className="font-black mb-2">Cambios pedidos</h2>
                <p className="mb-4 bg-gray-50 rounded-2xl p-4 text-sm whitespace-pre-wrap break-words">
                  {reel.notaRechazo}
                </p>
              </>
            )}
            {reel.videoUrl && reel.caption && (
              <>
                <h2 className="font-black mb-2">Texto de la publicación</h2>
                <p className="mb-6 bg-gray-50 rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {reel.caption}
                </p>
              </>
            )}
            <AccionesReel id={reel.id} estado={reel.estado} conVideo={Boolean(reel.videoUrl)} />
          </div>
        </div>
      </div>
    </main>
  );
}
