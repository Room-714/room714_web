import { NextResponse } from "next/server";
import { listarPendientes, workerAutorizado } from "@/app/lib/reels/reels";

export const dynamic = "force-dynamic";

export async function GET(request) {
  if (!workerAutorizado(request)) return new Response("No autorizado", { status: 401 });
  try {
    return NextResponse.json({ reels: await listarPendientes() });
  } catch (err) {
    console.error("Error en reels/pendientes:", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
