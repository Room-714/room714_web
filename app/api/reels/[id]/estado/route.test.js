import { beforeEach, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ registrar: vi.fn(), listo: vi.fn(async () => ({ success: true })), fallido: vi.fn(async () => ({ success: true })) }));
vi.mock("@/app/lib/reels/reels", () => ({
  ErrorReel: class extends Error {},
  idReel: Number,
  workerAutorizado: () => true,
  registrarDelWorker: m.registrar,
}));
vi.mock("@/app/lib/notifications/correosReel", () => ({ sendReelListoEmail: m.listo, sendReelFallidoEmail: m.fallido }));

const { POST } = await import("./route");
const pide = async () =>
  (await POST(new Request("http://x", { method: "POST", body: "{}" }), { params: Promise.resolve({ id: "1" }) })).json();

beforeEach(() => vi.clearAllMocks());

it("manda el correo que corresponde a cada estado", async () => {
  m.registrar.mockResolvedValue({ reel: { id: 1, estado: "PARA_REVISAR" }, avisar: true });
  expect(await pide()).toMatchObject({ estado: "para_revisar", aviso_enviado: true });
  expect(m.fallido).not.toHaveBeenCalled();

  m.registrar.mockResolvedValue({ reel: { id: 1, estado: "FALLIDO", motivo: "Sin voz" }, avisar: true });
  expect(await pide()).toMatchObject({ estado: "fallido", aviso_enviado: true });
  expect(m.fallido).toHaveBeenCalledWith(expect.objectContaining({ motivo: "Sin voz" }));
  expect(m.listo).toHaveBeenCalledTimes(1);
});

it("una entrega repetida no manda correo", async () => {
  m.registrar.mockResolvedValue({ reel: { id: 1, estado: "PARA_REVISAR" }, avisar: false });
  expect(await pide()).toMatchObject({ aviso_enviado: false });
  expect(m.listo).not.toHaveBeenCalled();
});
