import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { isMadridHour } from "@/app/lib/time/madrid";
import { ventanaSinRecoger } from "@/app/lib/reels/ventana";
import { sendReelsSinRecogerEmail } from "@/app/lib/notifications/correosReel";

export const maxDuration = 60;

// 18:00 de Madrid, de lunes a viernes: avisa de los encargos que el worker del
// PC tenía que haber hecho hoy y siguen PENDIENTE. Dos entradas en vercel.json,
// una por horario estacional; aquí se descarta la que no toca.
const TARGET_HOUR = 18;

export async function GET(request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (!isMadridHour(TARGET_HOUR)) {
    return NextResponse.json({ message: "Saltado: no son las 18:00 en Madrid" });
  }

  try {
    const { desde, hasta } = ventanaSinRecoger(new Date());
    const reels = await prisma.reel.findMany({
      // updatedAt y no createdAt: cuenta también los rechazados, que vuelven a
      // PENDIENTE días después de crearse.
      where: { estado: "PENDIENTE", post: { published: true }, updatedAt: { gt: desde, lte: hasta } },
      orderBy: { createdAt: "asc" },
    });
    const correo = reels.length ? await sendReelsSinRecogerEmail(reels) : null;
    return NextResponse.json({ pendientes: reels.map((r) => r.id), sent: correo?.success === true });
  } catch (err) {
    console.error("Error en cron/reels-pendientes:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
