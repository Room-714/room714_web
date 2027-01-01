import { describe, expect, it } from "vitest";
import { clicEnRedSocial } from "@/app/components/AnalyticsEvents";
import { INSTAGRAM_COMPANY, LINKEDIN_COMPANY, withUtm } from "@/app/lib/links";

// Los tests corren sin DOM: basta con un closest que entienda a[href*="..."].
function dentroDeEnlace(href) {
  const enlace = { href };
  const closest = (selector) =>
    href.includes(selector.match(/href\*="([^"]+)"/)[1]) ? enlace : null;
  return { enlace, icono: { closest } };
}

describe("clicEnRedSocial", () => {
  it.each([
    [LINKEDIN_COMPANY, "linkedin_click"],
    [INSTAGRAM_COMPANY, "instagram_click"],
  ])("%s lanza %s", (url, nombre) => {
    const { enlace, icono } = dentroDeEnlace(
      withUtm(url, { campaign: "web", content: "footer" }),
    );
    expect(clicEnRedSocial(icono)).toEqual({ enlace, nombre });
  });

  it("no mide otros enlaces ni elementos sin closest", () => {
    expect(clicEnRedSocial(dentroDeEnlace("https://www.room714.com/es/blog").icono)).toBeNull();
    expect(clicEnRedSocial({})).toBeNull();
  });
});
