"use server";

import { getServerSession } from "next-auth/next";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/app/lib/authOptions";
import { sendReelFallidoEmail } from "@/app/lib/notifications/correosReel";
import { ErrorReel, aprobar, idReel, rechazar, reintentar } from "@/app/lib/reels/reels";

// Las server actions se pueden invocar por POST desde cualquier ruta: la
// sesión se comprueba aquí y no solo en el proxy.
async function ejecutar(id, accion) {
  try {
    if (!(await getServerSession(authOptions))) {
      return { success: false, error: "La sesión ha caducado. Vuelve a entrar." };
    }
    await accion(idReel(id));
    return { success: true };
  } catch (err) {
    if (err.fallido) await sendReelFallidoEmail(err.fallido);
    if (err instanceof ErrorReel) return { success: false, error: err.message };
    console.error("Error en la acción del reel:", err);
    return { success: false, error: "No se pudo completar. Recarga para ver el estado actual." };
  } finally {
    revalidatePath(`/admin/reels/${Number(id)}`);
  }
}

export async function aprobarReel(id) {
  return ejecutar(id, (reelId) => aprobar(reelId));
}

export async function rechazarReel(id, nota) {
  return ejecutar(id, (reelId) => rechazar(reelId, nota));
}

export async function reintentarReel(id) {
  return ejecutar(id, (reelId) => reintentar(reelId));
}
