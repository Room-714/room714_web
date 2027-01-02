import { describe, expect, it } from "vitest";
import { ventanaSinRecoger } from "./ventana";

const dentro = (ahora, creado) => {
  const { desde, hasta } = ventanaSinRecoger(new Date(ahora));
  return new Date(creado) > desde && new Date(creado) <= hasta;
};

describe("ventanaSinRecoger", () => {
  it("avisa el mismo día del encargo de las 07:30, en invierno y en verano", () => {
    expect(dentro("2027-01-04T17:00:00Z", "2027-01-04T06:30:05Z")).toBe(true);
    expect(dentro("2027-07-05T16:00:00Z", "2027-07-05T05:30:05Z")).toBe(true);
  });

  it("un post manual de las 17:00 se avisa al día siguiente, no a la hora", () => {
    expect(dentro("2027-01-05T17:00:00Z", "2027-01-05T16:00:05Z")).toBe(false);
    expect(dentro("2027-01-06T17:00:00Z", "2027-01-05T16:00:05Z")).toBe(true);
  });

  it("lo del viernes por la tarde y el fin de semana se avisa el lunes", () => {
    expect(dentro("2027-01-11T17:00:00Z", "2027-01-08T16:00:05Z")).toBe(true);
    expect(dentro("2027-01-11T17:00:00Z", "2027-01-10T12:00:00Z")).toBe(true);
  });

  it("no repite el aviso al día siguiente", () => {
    expect(dentro("2027-01-05T17:00:00Z", "2027-01-04T06:30:05Z")).toBe(false);
  });
});
