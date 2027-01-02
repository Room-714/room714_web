import { beforeEach, expect, it, vi } from "vitest";

const sesion = vi.hoisted(() => ({ valor: null }));
vi.mock("next-auth/next", () => ({ getServerSession: async () => sesion.valor }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/app/lib/authOptions", () => ({ authOptions: {} }));
const avisoFallido = vi.hoisted(() => vi.fn());
vi.mock("@/app/lib/notifications/correosReel", () => ({ sendReelFallidoEmail: avisoFallido }));
vi.mock("@/app/lib/reels/reels", () => ({
  ErrorReel: class extends Error {},
  idReel: Number,
  aprobar: vi.fn(),
  rechazar: vi.fn(),
  reintentar: vi.fn(),
}));

const reels = await import("@/app/lib/reels/reels");
const { aprobarReel, rechazarReel, reintentarReel } = await import("./actions");

beforeEach(() => vi.clearAllMocks());

it("sin sesión no hace nada", async () => {
  sesion.valor = null;
  for (const r of [await aprobarReel(1), await rechazarReel(1, "x"), await reintentarReel(1)]) {
    expect(r.success).toBe(false);
  }
  expect(reels.aprobar).not.toHaveBeenCalled();
  expect(reels.rechazar).not.toHaveBeenCalled();
  expect(reels.reintentar).not.toHaveBeenCalled();
});

it("con sesión ejecuta la acción", async () => {
  sesion.valor = { user: { name: "Admin" } };
  expect(await rechazarReel(1, "Más corto")).toEqual({ success: true });
  expect(reels.rechazar).toHaveBeenCalledWith(1, "Más corto");
});

it("avisa por correo solo si la aprobación deja el reel fallido", async () => {
  sesion.valor = { user: { name: "Admin" } };
  reels.aprobar.mockRejectedValueOnce(new reels.ErrorReel("rechazado por Make"));
  await aprobarReel(1);
  expect(avisoFallido).not.toHaveBeenCalled();
  const err = Object.assign(new reels.ErrorReel("sin confirmar"), { fallido: { id: 1, motivo: "sin confirmar" } });
  reels.aprobar.mockRejectedValueOnce(err);
  expect(await aprobarReel(1)).toEqual({ success: false, error: "sin confirmar" });
  expect(avisoFallido).toHaveBeenCalledWith(err.fallido);
});
