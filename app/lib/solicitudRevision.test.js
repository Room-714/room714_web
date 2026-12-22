import { describe, expect, it, vi } from "vitest";
import { cuerpoSolicitud, enviarSolicitud } from "./solicitudRevision";
import { ORIGEN_SOFTWARE, SOFTWARE_A_MEDIDA } from "@/app/data/softwareAMedida";
import { AUTOMATIZACION_IA, ORIGEN_AUTOMATIZACION } from "@/app/data/automatizacionIa";
import { ERP_CRM, ORIGEN_ERP_CRM } from "@/app/data/erpCrmAMedida";

const CAMPOS = {
  name: "Nombre",
  company: "Empresa",
  email: "persona@empresa.test",
  employees: "De 20 a 50",
  herramienta: "Un ERP",
  proceso: "Facturas",
  message: "Hola",
};
const leer = (n) => CAMPOS[n] ?? null;
const respuesta = (ok) => vi.fn().mockResolvedValue({ ok });

describe("los orígenes de cada página", () => {
  it("son los que espera Lead.origen", () => {
    expect(ORIGEN_SOFTWARE).toBe("software-a-medida");
    expect(ORIGEN_AUTOMATIZACION).toBe("automatizacion-procesos-ia");
    expect(ORIGEN_ERP_CRM).toBe("landing-erp-crm");
  });
});

describe("cuerpoSolicitud", () => {
  it("Software a medida: su origen, la herramienta y el cálculo (sin el resultado del navegador)", () => {
    const calculo = { entrada: { personas: 30 }, supuestos: { partner: 20 }, resultado: { total: 1 } };
    const datos = cuerpoSolicitud({
      leer,
      origen: ORIGEN_SOFTWARE,
      campoLibre: SOFTWARE_A_MEDIDA.formulario.campoLibre.nombre,
      campana: { gclid: "G" },
      calculo,
    });
    expect(datos).toMatchObject({
      origen: "software-a-medida",
      name: "Nombre",
      herramienta: "Un ERP",
      employees: "De 20 a 50",
      campana: { gclid: "G" },
      calculadora: { entrada: calculo.entrada, supuestos: calculo.supuestos },
    });
    expect(datos.calculadora).not.toHaveProperty("resultado");
    expect(datos).not.toHaveProperty("proceso");
  });

  it("Automatización con IA: su origen y el proceso, sin cálculo", () => {
    const datos = cuerpoSolicitud({
      leer,
      origen: ORIGEN_AUTOMATIZACION,
      campoLibre: AUTOMATIZACION_IA.formulario.campoLibre.nombre,
      campana: {},
      calculo: null,
    });
    expect(datos.origen).toBe("automatizacion-procesos-ia");
    expect(datos.proceso).toBe("Facturas");
    expect(datos.calculadora).toBeNull();
    expect(datos).not.toHaveProperty("herramienta");
  });

  it("ERP y CRM sigue mandando la herramienta", () => {
    const datos = cuerpoSolicitud({ leer, origen: ORIGEN_ERP_CRM, campoLibre: ERP_CRM.formulario.campoLibre.nombre, campana: {}, calculo: null });
    expect(datos).toMatchObject({ origen: "landing-erp-crm", herramienta: "Un ERP" });
  });
});

describe("enviarSolicitud", () => {
  it.each([ORIGEN_SOFTWARE, ORIGEN_AUTOMATIZACION, ORIGEN_ERP_CRM])(
    "%s: POST a /api/contact con su origen y, si va bien, solicitud_revision con ese origen",
    async (origen) => {
      const fetch = respuesta(true);
      const track = vi.fn();
      const ok = await enviarSolicitud({ origen, name: "x" }, { fetch, track });
      expect(ok).toBe(true);
      const [url, opciones] = fetch.mock.calls[0];
      expect(url).toBe("/api/contact");
      expect(opciones.method).toBe("POST");
      expect(JSON.parse(opciones.body).origen).toBe(origen);
      expect(track).toHaveBeenCalledExactlyOnceWith("solicitud_revision", { origen });
    },
  );

  it("si el servidor rechaza el envío, no mide la conversión", async () => {
    const track = vi.fn();
    expect(await enviarSolicitud({ origen: ORIGEN_SOFTWARE }, { fetch: respuesta(false), track })).toBe(false);
    expect(track).not.toHaveBeenCalled();
  });

  it("si la red falla, tampoco", async () => {
    const track = vi.fn();
    const fetch = vi.fn().mockRejectedValue(new Error("red"));
    expect(await enviarSolicitud({ origen: ORIGEN_AUTOMATIZACION }, { fetch, track })).toBe(false);
    expect(track).not.toHaveBeenCalled();
  });
});
