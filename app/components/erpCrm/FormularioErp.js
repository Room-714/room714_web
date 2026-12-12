"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import PrimaryButton from "@/app/components/PrimaryButton";
import { trackEvent } from "@/app/lib/analytics";
import { leerCampana } from "@/app/lib/campana";
import { formatearEuros } from "@/app/lib/calculadoraErp";
import { path } from "@/app/lib/routes.mjs";
import { ERP_CRM, ORIGEN_ERP_CRM, textoAnios } from "@/app/data/erpCrmAMedida";
import { leerCalculoCrudo, suscribirCalculo } from "./calculoCompartido";

// Formulario de «Pide una revisión de procesos». Usa el mismo envío que
// Hablemos (POST /api/contact, con los utm_* y el gclid de la entrada que
// guarda CapturaCampana) y el mismo aspecto: etiquetas en mayúsculas,
// campos grises redondeados, pastillas y PrimaryButton. Añade el origen
// "landing-erp-crm", la herramienta principal y, si se usó la calculadora,
// sus respuestas y su resultado (el servidor los recalcula).
//
// Al enviarse con éxito mide `solicitud_revision` y muestra la misma
// confirmación que Hablemos, en su sitio.

const T = ERP_CRM.formulario;

const ETIQUETA = "font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase";
const CAMPO =
  "w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-full px-6 py-3 outline-none focus-visible:ring-2 focus-visible:ring-red-500";

const PASTILLA = `px-6 py-1 border border-black rounded-full text-xs sm:text-sm md:text-base lg:text-lg font-bold
  cursor-pointer transition-all select-none hover:bg-black/5
  has-checked:bg-black has-checked:text-white
  has-focus-visible:ring-2 has-focus-visible:ring-red-500 has-focus-visible:ring-offset-2`;

export default function FormularioErp({ confirmacion }) {
  const [status, setStatus] = useState("idle");
  // El último cálculo: el que haya en la sesión y los que lleguen después.
  const crudo = useSyncExternalStore(suscribirCalculo, leerCalculoCrudo, () => null);
  const calculo = useMemo(() => {
    try {
      return crudo ? JSON.parse(crudo) : null;
    } catch {
      return null;
    }
  }, [crudo]);

  const enviar = async (e) => {
    e.preventDefault();
    setStatus("loading");
    const f = new FormData(e.target);
    const datos = {
      origen: f.get("origen"),
      name: f.get("name"),
      company: f.get("company"),
      email: f.get("email"),
      employees: f.get("employees"),
      herramienta: f.get("herramienta"),
      message: f.get("message"),
      interests: [],
      campana: leerCampana(),
      calculadora: calculo
        ? { entrada: calculo.entrada, supuestos: calculo.supuestos }
        : null,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setStatus("success");
      trackEvent("solicitud_revision", { origen: ORIGEN_ERP_CRM });
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-start" role="status">
        <CheckCircle2 size={60} className="text-red-600 mb-8" />
        <p className="font-hand text-5xl sm:text-6xl md:text-7xl mb-4 text-black leading-[1.45]">
          {confirmacion.title}
        </p>
        <p className="font-body text-xl sm:text-2xl md:text-3xl text-gray-600 max-w-2xl">
          {confirmacion.description}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="w-full flex flex-col gap-6">
      <input type="hidden" name="origen" value={ORIGEN_ERP_CRM} />

      <div className="flex flex-col gap-3">
        <label htmlFor="erp-name" className={ETIQUETA}>{T.nombre}</label>
        <input id="erp-name" name="name" required type="text" autoComplete="name" className={CAMPO} />
      </div>
      <div className="flex flex-col gap-3">
        <label htmlFor="erp-company" className={ETIQUETA}>{T.empresa}</label>
        <input id="erp-company" name="company" required type="text" autoComplete="organization" className={CAMPO} />
      </div>
      <div className="flex flex-col gap-3">
        <label htmlFor="erp-email" className={ETIQUETA}>{T.email}</label>
        <input id="erp-email" name="email" required type="email" autoComplete="email" className={CAMPO} />
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className={`${ETIQUETA} mb-4`}>{T.empleados.pregunta}</legend>
        <div className="flex flex-wrap gap-3">
          {T.empleados.opciones.map((opcion, i) => (
            <label key={opcion} className={PASTILLA}>
              <input
                type="radio"
                name="employees"
                value={opcion}
                required={i === 0}
                className="sr-only"
              />
              {opcion}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3">
        <label htmlFor="erp-herramienta" className={ETIQUETA}>{T.herramienta.etiqueta}</label>
        <input
          id="erp-herramienta"
          name="herramienta"
          required
          type="text"
          placeholder={T.herramienta.ayuda}
          className={`${CAMPO} placeholder:font-normal placeholder:text-gray-500`}
        />
      </div>

      <div className="flex flex-col gap-3">
        <label htmlFor="erp-message" className={ETIQUETA}>{T.comentario}</label>
        <textarea
          id="erp-message"
          name="message"
          rows={4}
          className="w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-3xl px-6 py-4 outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        />
      </div>

      {calculo?.resultado && (
        <p className="font-body text-base md:text-lg text-gray-700 leading-normal">
          {T.conCalculo
            .replace("{total}", formatearEuros(calculo.resultado.total))
            .replace("{anios}", textoAnios(calculo.resultado.anios))}
        </p>
      )}

      <p className="font-body text-sm md:text-base text-gray-700 leading-normal">
        {T.privacidad.antes}
        <Link href={path("privacidad", "es")} target="_blank" className="underline hover:text-red-600">
          {T.privacidad.enlace}
        </Link>
        {T.privacidad.despues}
      </p>

      {status === "error" && (
        <p role="alert" className="font-body text-sm md:text-base text-red-700">
          {T.error}
        </p>
      )}

      <div className="flex justify-center lg:justify-end mt-2">
        <PrimaryButton
          text={status === "loading" ? T.enviando : T.enviar}
          isRed={true}
          type="submit"
          icon={status === "loading" ? Loader2 : Send}
          disabled={status === "loading"}
        />
      </div>
    </form>
  );
}
