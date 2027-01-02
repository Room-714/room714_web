// Reels de Instagram y YouTube derivados de los posts en español.
//
// PENDIENTE -> PARA_REVISAR -> ENCOLADO, y FALLIDO.
// - PENDIENTE: lo crea /api/cron/publish al publicarse el post, o un rechazo.
// - PARA_REVISAR / FALLIDO: los pone el worker por POST /api/reels/[id]/estado.
// - ENCOLADO: solo desde el panel, con «Aprobar». El worker no puede ponerlo.
//
// Cada cambio es un updateMany condicionado al estado de partida: si dos
// peticiones llegan a la vez (doble clic), solo una lo consigue.
import { createHash, timingSafeEqual } from "node:crypto";
import { prisma } from "@/app/lib/prisma";

const SITE = "https://www.room714.com";
const TIMEOUT_MAKE_MS = 30_000;
export const MAX_CAPTION = 2200; // límite de Instagram
export const MAX_TITULO = 100; // límite de YouTube
const MAX_NOTA = 1000;

export const SIN_CONFIRMAR =
  "El envío a Make no se pudo confirmar. Comprueba en la cola de Make si el reel está antes de volver a aprobarlo: podría publicarse dos veces.";

/** Error con el código HTTP que le corresponde en la API. */
export class ErrorReel extends Error {
  constructor(mensaje, status = 400) {
    super(mensaje);
    this.status = status;
  }
}

export function workerAutorizado(request) {
  const token = process.env.REELS_WORKER_TOKEN;
  if (!token) return false;
  const hash = (v) => createHash("sha256").update(v).digest();
  return timingSafeEqual(
    hash(request.headers.get("authorization") ?? ""),
    hash(`Bearer ${token}`),
  );
}

export function idReel(valor) {
  const id = /^\d{1,9}$/.test(String(valor)) ? Number(valor) : 0;
  if (!id) throw new ErrorReel("Id de reel no válido");
  return id;
}

const texto = (v) => (typeof v === "string" ? v.trim() : "");
export const urlPost = (slug) => `${SITE}/es/blog/${slug}`;

/** Un encargo por post con versión española. Repetirlo no duplica nada. */
export async function crearEncargos(posts) {
  const data = posts.flatMap((post) => {
    const es = post.translations.find((t) => t.lang === "es");
    return es ? [{ postId: post.id, slug: es.slug, titulo: es.title }] : [];
  });
  if (data.length === 0) return 0;
  const { count } = await prisma.reel.createMany({ data, skipDuplicates: true });
  return count;
}

/** Lo que el worker tiene que producir, del más antiguo al más reciente. */
export async function listarPendientes() {
  const reels = await prisma.reel.findMany({
    // Un post despublicado o borrado después del encargo no lleva reel.
    where: { estado: "PENDIENTE", post: { published: true } },
    orderBy: { createdAt: "asc" },
  });
  return reels.map((r) => ({
    id: r.id,
    slug: r.slug,
    titulo: r.titulo,
    url: urlPost(r.slug),
    fecha: r.createdAt.toISOString(),
    estado: "pendiente",
    nota_rechazo: r.notaRechazo,
  }));
}

function videoValido(valor) {
  try {
    const url = new URL(valor);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

async function buscar(id) {
  const reel = await prisma.reel.findUnique({ where: { id } });
  if (!reel) throw new ErrorReel("Reel no encontrado", 404);
  return reel;
}

async function cambiar(id, desde, data) {
  const { count } = await prisma.reel.updateMany({ where: { id, estado: desde }, data });
  if (count === 0) {
    throw new ErrorReel("El reel ya no está en ese estado. Recarga para ver el actual.", 409);
  }
}

/**
 * Lo que comunica el worker. Devuelve { reel, avisar }: `avisar` es false si
 * repite una entrega ya registrada, para no mandar dos correos.
 */
export async function registrarDelWorker(id, body) {
  const estado = body?.estado;
  if (estado !== "para_revisar" && estado !== "fallido") {
    throw new ErrorReel('estado debe ser "para_revisar" o "fallido"; "encolado" solo lo pone la aprobación en el panel');
  }
  const reel = await buscar(id);

  if (estado === "fallido") {
    const motivo = texto(body.motivo).slice(0, MAX_NOTA);
    if (!motivo) throw new ErrorReel("Falta motivo");
    await cambiar(id, "PENDIENTE", { estado: "FALLIDO", motivo });
    return { reel: { ...reel, estado: "FALLIDO", motivo }, avisar: true };
  }

  const videoUrl = texto(body.video_url);
  const caption = texto(body.caption);
  const tituloReel = texto(body.titulo) || reel.titulo;
  if (!videoValido(videoUrl)) throw new ErrorReel("video_url debe ser una URL https pública de Vercel Blob");
  if (!caption) throw new ErrorReel("Falta caption");
  if (caption.length > MAX_CAPTION) throw new ErrorReel(`caption supera los ${MAX_CAPTION} caracteres de Instagram`);
  if (tituloReel.length > MAX_TITULO) throw new ErrorReel(`El título supera los ${MAX_TITULO} caracteres de YouTube: envía un titulo más corto`);

  if (reel.estado === "PARA_REVISAR" && reel.videoUrl === videoUrl) {
    return { reel, avisar: false };
  }
  const data = { estado: "PARA_REVISAR", videoUrl, caption, tituloReel, motivo: null };
  await cambiar(id, "PENDIENTE", data);
  return { reel: { ...reel, ...data }, avisar: true };
}

// El reel se queda FALLIDO: se adjunta para que el panel mande el aviso.
function sinConfirmar(reel) {
  const err = new ErrorReel(SIN_CONFIRMAR, 502);
  err.fallido = { ...reel, estado: "FALLIDO", motivo: SIN_CONFIRMAR };
  return err;
}

/** «Aprobar»: manda el reel a la cola de Make y lo deja ENCOLADO. */
export async function aprobar(id, fetchImpl = fetch) {
  const webhook = process.env.MAKE_REELS_WEBHOOK;
  if (!webhook) throw new ErrorReel("Falta MAKE_REELS_WEBHOOK: no se ha enviado nada", 503);
  const reel = await buscar(id);

  // Se reserva ANTES de llamar a Make y como FALLIDO: si la función se corta a
  // mitad, queda el aviso de comprobar la cola y no un «Aprobar» listo para
  // publicarlo otra vez.
  await cambiar(id, "PARA_REVISAR", { estado: "FALLIDO", motivo: SIN_CONFIRMAR });

  let res;
  try {
    res = await fetchImpl(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        video_url: reel.videoUrl,
        caption: reel.caption,
        titulo: reel.tituloReel ?? reel.titulo,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MAKE_MS),
    });
  } catch {
    throw sinConfirmar(reel);
  }

  if (res.status >= 400 && res.status < 500) {
    // Make lo ha rechazado: seguro que no está en la cola.
    await cambiar(id, "FALLIDO", { estado: "PARA_REVISAR", motivo: null });
    throw new ErrorReel(`Make ha rechazado el envío (${res.status}). El reel no se ha encolado.`, 502);
  }
  if (!res.ok) throw sinConfirmar(reel);

  await cambiar(id, "FALLIDO", { estado: "ENCOLADO", motivo: null, encoladoAt: new Date() });
}

/** «Rechazar»: vuelve a PENDIENTE con la nota, para que el worker lo rehaga. */
export async function rechazar(id, nota) {
  const notaRechazo = texto(nota).slice(0, MAX_NOTA);
  if (!notaRechazo) throw new ErrorReel("Escribe una nota con lo que hay que cambiar");
  await cambiar(id, "PARA_REVISAR", { estado: "PENDIENTE", notaRechazo, videoUrl: null });
}

/** «Reintentar» un FALLIDO: a revisión si ya había vídeo; si no, a producción. */
export async function reintentar(id) {
  const reel = await buscar(id);
  await cambiar(id, "FALLIDO", {
    estado: reel.videoUrl ? "PARA_REVISAR" : "PENDIENTE",
    motivo: null,
  });
}
