import { beforeEach, expect, it, vi } from "vitest";

const sesion = vi.hoisted(() => ({ valor: null }));
vi.mock("next-auth/next", () => ({ getServerSession: async () => sesion.valor }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/app/lib/authOptions", () => ({ authOptions: {} }));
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
