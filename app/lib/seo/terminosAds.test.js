import { describe, expect, it } from "vitest";
import { decodificarInforme, leerInformeAds, proponerTemas } from "./terminosAds";

const INFORME = [
  "Informe de términos de búsqueda",
  "1 de enero de 2027 - 31 de enero de 2027",
  "Término de búsqueda,Tipo de concordancia,Campaña,Clics,Impr.,Coste,Conversiones",
  'cuánto cuesta un erp a medida,Concordancia amplia,ERP,4,"1.234","12,50","1,00"',
  "migrar de sage a otro programa,Concordancia amplia,ERP,3,40,9,0",
  '"migrar de sage, a otro programa",Frase,Software,2,10,3,"1,00"',
  "software a medida,Exacta,Software,20,300,80,2",
  "room 714,Exacta,Marca,5,6,1,0",
  "curso de erp gratis,Amplia,ERP,1,50,1,0",
  "observabilidad de agentes de ia,Amplia,IA,1,20,1,0",
  "automatizar presupuestos de obra,Amplia,IA,6,80,14,0",
  "cuándo cambiar de erp,Amplia,ERP,2,30,3,0",
  "Total: Cuenta,,,44,1770,124,4",
].join("\r\n");

describe("leerInformeAds", () => {
  it("salta la cabecera y los totales, y entiende números a la española", () => {
    const filas = leerInformeAds(INFORME);
    expect(filas).toHaveLength(9);
    expect(filas[0]).toEqual({ termino: "cuánto cuesta un erp a medida", clics: 4, impresiones: 1234, conversiones: 1 });
  });

  it("acepta tabuladores, cabeceras en inglés y números a la inglesa", () => {
    const tsv = 'Search term\tClicks\tImpr.\tConversions\ncrm propio\t2\t1,234\t0.50\n';
    expect(leerInformeAds(tsv)).toEqual([{ termino: "crm propio", clics: 2, impresiones: 1234, conversiones: 0.5 }]);
  });

  it("sin columna de términos, lanza un error que dice qué informe hace falta", () => {
    expect(() => leerInformeAds("a,b\n1,2")).toThrow(/Términos de búsqueda/);
  });

  it("lee el CSV para Excel de Google Ads (UTF-16) y el UTF-8 con BOM", () => {
    const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("Término", "utf16le")]);
    expect(decodificarInforme(utf16)).toBe("Término");
    expect(decodificarInforme(Buffer.from("\uFEFFTérmino", "utf8"))).toBe("Término");
  });
});

describe("proponerTemas", () => {
  const { propuestas, descartadas } = proponerTemas(leerInformeAds(INFORME), {
    publicados: [],
    cola: ["cuándo cambiar de ERP"],
  });
  const motivo = (t) => descartadas.find((d) => d.termino === t)?.motivo;

  it("propone los que no son de una página, por conversiones y clics, sumando los equivalentes", () => {
    expect(propuestas.map((p) => p.termino)).toEqual(["migrar de sage a otro programa", "automatizar presupuestos de obra"]);
    expect(propuestas[0]).toMatchObject({ clics: 5, impresiones: 50, conversiones: 1, pagina: "erpCrm" });
    expect(propuestas[1].pagina).toBe("automatizacionIa");
  });

  it("descarta con su motivo marca, términos de página, sin compra, observabilidad y ya cubiertos", () => {
    expect(motivo("room 714")).toBe("marca");
    expect(motivo("software a medida")).toMatch(/página/);
    expect(motivo("cuánto cuesta un erp a medida")).toMatch(/página/);
    expect(motivo("curso de erp gratis")).toBe("sin intención de compra");
    expect(motivo("observabilidad de agentes de ia")).toBe("prioridad baja");
    expect(motivo("cuándo cambiar de erp")).toBe("ya está en la cola");
  });

  it("descarta lo que ya cubre un post", () => {
    const r = proponerTemas([{ termino: "deuda técnica", clics: 1, impresiones: 1, conversiones: 0 }], {
      publicados: [{ title_es: "La deuda técnica de tu software" }],
      cola: [],
    });
    expect(r.propuestas).toEqual([]);
    expect(r.descartadas[0].motivo).toBe("ya lo cubre un post");
  });
});
