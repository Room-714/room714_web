import { beforeEach, describe, expect, it, vi } from "vitest";

// Tabla en memoria con la misma condición por estado que usa la BD.
const bd = vi.hoisted(() => ({ filas: [] }));
vi.mock("@/app/lib/prisma", () => ({
  prisma: {
    reel: {
      findUnique: async ({ where }) => {
        const f = bd.filas.find((x) => x.id === where.id);
        return f ? { ...f } : null;
      },
      updateMany: async ({ where, data }) => {
        const f = bd.filas.find((x) => x.id === where.id && x.estado === where.estado);
        if (f) Object.assign(f, data);
        return { count: f ? 1 : 0 };
      },
      createMany: vi.fn(async ({ data }) => ({ count: data.length })),
      findMany: vi.fn(async () => bd.filas),
    },
  },
}));

const { prisma } = await import("@/app/lib/prisma");
const r = await import("./reels");

const VIDEO = "https://abc.public.blob.vercel-storage.com/r4.mp4";
const entrega = { estado: "para_revisar", video_url: VIDEO, caption: "Texto" };
const fila = (extra = {}) => ({
  id: 1, slug: "mi-post", titulo: "Mi post", estado: "PENDIENTE", videoUrl: null, caption: null,
  tituloReel: null, notaRechazo: null, motivo: null, createdAt: new Date("2027-01-04T06:30:00Z"), ...extra,
});
const enRevision = { estado: "PARA_REVISAR", videoUrl: VIDEO, caption: "Texto", tituloReel: "Corto" };

beforeEach(() => {
  bd.filas = [fila()];
  process.env.REELS_WORKER_TOKEN = "token-de-prueba";
  process.env.MAKE_REELS_WEBHOOK = "https://hook.example.test/reels";
  prisma.reel.createMany.mockClear();
});

describe("workerAutorizado", () => {
  const pide = (authorization) =>
    r.workerAutorizado(new Request("http://x", { headers: authorization ? { authorization } : {} }));

  it("solo con el token exacto, y nunca si falta la variable", () => {
    expect(pide("Bearer token-de-prueba")).toBe(true);
    expect(pide("Bearer otro")).toBe(false);
    expect(pide()).toBe(false);
    delete process.env.REELS_WORKER_TOKEN;
    expect(pide("Bearer undefined")).toBe(false);
  });
});

describe("encargos", () => {
  it("uno por post en español, sin duplicar", async () => {
    await r.crearEncargos([
      { id: 7, translations: [{ lang: "en", slug: "a", title: "A" }, { lang: "es", slug: "b", title: "B" }] },
      { id: 8, translations: [{ lang: "en", slug: "c", title: "C" }] },
    ]);
    expect(prisma.reel.createMany).toHaveBeenCalledWith({
      data: [{ postId: 7, slug: "b", titulo: "B" }],
      skipDuplicates: true,
    });
  });

  it("los pendientes llevan la URL y la nota de rechazo", async () => {
    bd.filas = [fila({ notaRechazo: "Más corto" })];
    expect(await r.listarPendientes()).toEqual([{
      id: 1, slug: "mi-post", titulo: "Mi post", url: "https://www.room714.com/es/blog/mi-post",
      fecha: "2027-01-04T06:30:00.000Z", estado: "pendiente", nota_rechazo: "Más corto",
    }]);
  });
});

describe("registrarDelWorker", () => {
  it("entrega el vídeo y avisa una sola vez aunque se repita", async () => {
    expect((await r.registrarDelWorker(1, entrega)).avisar).toBe(true);
    expect(bd.filas[0]).toMatchObject({ estado: "PARA_REVISAR", videoUrl: VIDEO, tituloReel: "Mi post" });
    expect((await r.registrarDelWorker(1, entrega)).avisar).toBe(false);
  });

  it("no puede encolar ni tocar un reel ya encolado", async () => {
    await expect(r.registrarDelWorker(1, { estado: "encolado" })).rejects.toMatchObject({ status: 400 });
    bd.filas = [fila({ estado: "ENCOLADO" })];
    await expect(r.registrarDelWorker(1, entrega)).rejects.toMatchObject({ status: 409 });
  });

  it.each([
    [{ ...entrega, video_url: "https://otro.com/r.mp4" }],
    [{ ...entrega, video_url: "http://abc.public.blob.vercel-storage.com/r.mp4" }],
    [{ ...entrega, caption: " " }],
    [{ ...entrega, caption: "x".repeat(2201) }],
    [{ ...entrega, titulo: "x".repeat(101) }],
    [{ estado: "fallido" }],
    [null],
  ])("rechaza datos no válidos (%#)", async (body) => {
    await expect(r.registrarDelWorker(1, body)).rejects.toMatchObject({ status: 400 });
    expect(bd.filas[0].estado).toBe("PENDIENTE");
  });

  it("guarda el motivo del fallo y 404 si no existe", async () => {
    await r.registrarDelWorker(1, { estado: "fallido", motivo: "Sin créditos" });
    expect(bd.filas[0]).toMatchObject({ estado: "FALLIDO", motivo: "Sin créditos" });
    await expect(r.registrarDelWorker(9, entrega)).rejects.toMatchObject({ status: 404 });
  });
});

describe("aprobar", () => {
  beforeEach(() => { bd.filas = [fila(enRevision)]; });

  it("manda a Make los tres campos y lo encola", async () => {
    const f = vi.fn(async () => new Response("Accepted"));
    await r.aprobar(1, f);
    expect(f.mock.calls[0][0]).toBe("https://hook.example.test/reels");
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ video_url: VIDEO, caption: "Texto", titulo: "Corto" });
    expect(bd.filas[0]).toMatchObject({ estado: "ENCOLADO", motivo: null });
    expect(bd.filas[0].encoladoAt).toBeInstanceOf(Date);
  });

  it("un doble clic llama a Make una sola vez", async () => {
    const f = vi.fn(async () => new Response("Accepted"));
    const res = await Promise.allSettled([r.aprobar(1, f), r.aprobar(1, f)]);
    expect(f).toHaveBeenCalledTimes(1);
    expect(res.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(bd.filas[0].estado).toBe("ENCOLADO");
  });

  it("rechazo claro de Make (4xx): sigue para revisar", async () => {
    await expect(r.aprobar(1, async () => new Response("", { status: 400 }))).rejects.toThrow("no se ha encolado");
    expect(bd.filas[0].estado).toBe("PARA_REVISAR");
  });

  it.each([
    ["5xx", async () => new Response("", { status: 500 })],
    ["sin respuesta", async () => { throw new Error("timeout"); }],
  ])("respuesta dudosa (%s): fallido con aviso", async (_, f) => {
    await expect(r.aprobar(1, f)).rejects.toMatchObject({ status: 502 });
    expect(bd.filas[0]).toMatchObject({ estado: "FALLIDO", motivo: r.SIN_CONFIRMAR });
  });

  it("sin webhook configurado no cambia nada", async () => {
    delete process.env.MAKE_REELS_WEBHOOK;
    await expect(r.aprobar(1, vi.fn())).rejects.toMatchObject({ status: 503 });
    expect(bd.filas[0].estado).toBe("PARA_REVISAR");
  });
});

describe("rechazar y reintentar", () => {
  it("rechazar exige nota y devuelve a pendiente sin el vídeo", async () => {
    bd.filas = [fila(enRevision)];
    await expect(r.rechazar(1, "  ")).rejects.toMatchObject({ status: 400 });
    await r.rechazar(1, "Más corto");
    expect(bd.filas[0]).toMatchObject({ estado: "PENDIENTE", notaRechazo: "Más corto", videoUrl: null });
  });

  it("reintentar vuelve a revisión si hay vídeo y a pendiente si no", async () => {
    bd.filas = [fila({ ...enRevision, estado: "FALLIDO" })];
    await r.reintentar(1);
    expect(bd.filas[0].estado).toBe("PARA_REVISAR");
    bd.filas = [fila({ estado: "FALLIDO" })];
    await r.reintentar(1);
    expect(bd.filas[0].estado).toBe("PENDIENTE");
  });
});
