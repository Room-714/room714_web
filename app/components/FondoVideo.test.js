import { statSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import FondoVideo from "./FondoVideo";

describe("vídeo de fondo", () => {
  it("no se descarga con la página: preload none y sin autoplay, que lo anularía", () => {
    const html = renderToStaticMarkup(<FondoVideo />);
    expect(html).toContain('preload="none"');
    expect(html).not.toMatch(/autoplay/i);
    expect(html).toContain('src="/videos/background.mp4"');
  });

  it("pesa menos de 1,5 MB", () => {
    expect(statSync("public/videos/background.mp4").size).toBeLessThan(1_500_000);
  });
});
