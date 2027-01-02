import { beforeEach, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ findMany: vi.fn(), enviar: vi.fn(async () => ({ success: true })), hora: 18 }));
vi.mock("@/app/lib/prisma", () => ({ prisma: { reel: { findMany: m.findMany } } }));
vi.mock("@/app/lib/notifications/correosReel", () => ({ sendReelsSinRecogerEmail: m.enviar }));
vi.mock("@/app/lib/time/madrid", async (orig) => ({ ...(await orig()), isMadridHour: (h) => h === m.hora }));

const { GET } = await import("./route");
const pide = (auth = "Bearer secreto") => GET(new Request("http://x", { headers: { authorization: auth } }));

beforeEach(() => {
  process.env.CRON_SECRET = "secreto";
  m.hora = 18;
  m.findMany.mockReset().mockResolvedValue([{ id: 3, titulo: "Uno" }]);
  m.enviar.mockClear();
});

it("avisa de los pendientes a las 18:00", async () => {
  expect(await (await pide()).json()).toEqual({ pendientes: [3], sent: true });
  expect(m.findMany.mock.calls[0][0].where).toMatchObject({ estado: "PENDIENTE", post: { published: true } });
});

it("sin pendientes, a otra hora o sin secreto no manda nada", async () => {
  m.findMany.mockResolvedValue([]);
  await pide();
  m.hora = 17;
  await pide();
  expect((await pide("Bearer otro")).status).toBe(401);
  expect(m.enviar).not.toHaveBeenCalled();
});
