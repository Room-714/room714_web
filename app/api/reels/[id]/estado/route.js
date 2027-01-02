import { NextResponse } from "next/server";
import { ErrorReel, idReel, registrarDelWorker, workerAutorizado } from "@/app/lib/reels/reels";
import { sendReelFallidoEmail, sendReelListoEmail } from "@/app/lib/notifications/correosReel";

export const maxDuration = 30;

export async function POST(request, { params }) {
  if (!workerAutorizado(request)) return new Response("No autorizado", { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const { reel, avisar } = await registrarDelWorker(idReel(id), body);
    const enviar = reel.estado === "FALLIDO" ? sendReelFallidoEmail : sendReelListoEmail;
    const correo = avisar ? await enviar(reel) : null;
    return NextResponse.json({
      ok: true,
      id: reel.id,
      estado: reel.estado.toLowerCase(),
      aviso_enviado: correo?.success === true,
    });
  } catch (err) {
    if (err instanceof ErrorReel) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Error en reels/estado:", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
