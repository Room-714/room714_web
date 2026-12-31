import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

let medirVideoPlay;

beforeEach(async () => {
  // Módulo nuevo en cada test: recuerda qué páginas ya ha medido.
  vi.resetModules();
  globalThis.window = { location: { pathname: "/es/software-a-medida" } };
  ({ medirVideoPlay } = await import("./videoRoom714"));
});

afterEach(() => {
  delete globalThis.window;
});

describe("medirVideoPlay", () => {
  it("empuja video_play al dataLayer con el vídeo y la página", () => {
    medirVideoPlay();
    expect(window.dataLayer).toEqual([
      { event: "video_play", video: "room714-entrevista", pagina: "/es/software-a-medida" },
    ]);
  });

  it("solo una vez por página, y otra vez en una página distinta", () => {
    medirVideoPlay();
    medirVideoPlay();
    window.location.pathname = "/es/como-trabajamos";
    medirVideoPlay();
    window.location.pathname = "/es/software-a-medida";
    medirVideoPlay();
    expect(window.dataLayer.map((e) => e.pagina)).toEqual([
      "/es/software-a-medida",
      "/es/como-trabajamos",
    ]);
  });
});
