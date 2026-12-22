import { afterEach, describe, expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics", () => ({ track }));

const { trackEvent } = await import("./analytics");

afterEach(() => {
  delete globalThis.window;
  track.mockReset();
});

describe("trackEvent", () => {
  it("empuja el evento al dataLayer de GTM con sus propiedades: solicitud_revision con el origen", () => {
    globalThis.window = {};
    trackEvent("solicitud_revision", { origen: "software-a-medida" });
    trackEvent("solicitud_revision", { origen: "automatizacion-procesos-ia" });
    expect(window.dataLayer).toEqual([
      { event: "solicitud_revision", origen: "software-a-medida" },
      { event: "solicitud_revision", origen: "automatizacion-procesos-ia" },
    ]);
    expect(track).toHaveBeenCalledWith("solicitud_revision", { origen: "software-a-medida" });
  });

  it("respeta un dataLayer que ya existe", () => {
    globalThis.window = { dataLayer: [{ event: "gtm.js" }] };
    trackEvent("calculadora_completada", { total: 1, ahorro: 1 });
    expect(window.dataLayer).toHaveLength(2);
    expect(window.dataLayer[1]).toEqual({ event: "calculadora_completada", total: 1, ahorro: 1 });
  });

  it("nunca lanza", () => {
    globalThis.window = {};
    track.mockImplementation(() => {
      throw new Error("x");
    });
    expect(() => trackEvent("x")).not.toThrow();
  });
});
