"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import PrimaryButton from "@/app/components/PrimaryButton";
import { trackEvent } from "@/app/lib/analytics";
import { leerCampana } from "@/app/lib/campana";
import { formatearEuros } from "@/app/lib/calculadoraErp";
import { path } from "@/app/lib/routes.mjs";
import { cuerpoSolicitud, enviarSolicitud } from "@/app/lib/solicitudRevision";
import { textoAnios } from "@/app/data/erpCrmAMedida";
import { leerCalculoCrudo, suscribirCalculo } from "./calculoCompartido";

// Formulario de «Pide una revisión de procesos», el de la landing de ERP y
// CRM a medida, que usan también Software a medida y Automatización de
// procesos con IA. Cada página le pasa su origen, sus textos y su campo libre
// (la herramienta principal o el proceso que se quiere automatizar).
//
// Usa el mismo envío que Hablemos (POST /api/contact, con los utm_* y el
// gclid de la entrada que guarda CapturaCampana) y el mismo aspecto:
// etiquetas en mayúsculas, campos grises redondeados, pastillas y
// PrimaryButton. En las páginas con calculadora adjunta el último cálculo
// (el servidor lo recalcula).
//
// Al enviarse con éxito mide `solicitud_revision` con el origen y muestra la
// misma confirmación que Hablemos, en su sitio.

const ETIQUETA = "font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase";
const CAMPO =
  "w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-full px-6 py-3 outline-none focus-visible:ring-2 focus-visible:ring-red-500";

const PASTILLA = `px-6 py-1 border border-black rounded-full text-xs sm:text-sm md:text-base lg:text-lg font-bold
  cursor-pointer transition-all select-none hover:bg-black/5
  has-checked:bg-black has-checked:text-white
  has-focus-visible:ring-2 has-focus-visible:ring-red-500 has-focus-visible:ring-offset-2`;

/**
 * @param {object} props
 * @param {{title: string, description: string}} props.confirmacion  dict.contact.success
 * @param {string} props.origen     uno de ORIGENES (app/lib/leads/origenes.js)
 * @param {object} props.textos     el bloque `formulario` de los datos de la página
 * @param {boolean} [props.conCalculadora]  adjuntar el último cálculo de la sesión
 */
export default function FormularioRevision({ confirmacion, origen, textos: T, conCalculadora = true }) {
  const [status, setStatus] = useState("idle");
  // El último cálculo: el que haya en la sesión y los que lleguen después.
  const crudo = useSyncExternalStore(suscribirCalculo, leerCalculoCrudo, () => null);
  const calculo = useMemo(() => {
    if (!conCalculadora) return null;
    try {
      return crudo ? JSON.parse(crudo) : null;
    } catch {
      return null;
    }
  }, [crudo, conCalculadora]);
  const libre = T.campoLibre;

  const enviar = async (e) => {
    e.preventDefault();
    setStatus("loading");
    const f = new FormData(e.target);
    const datos = cuerpoSolicitud({
      leer: (nombre) => f.get(nombre),
      origen,
      campoLibre: libre.nombre,
      campana: leerCampana(),
      calculo,
    });
    const ok = await enviarSolicitud(datos, { track: trackEvent });
    setStatus(ok ? "success" : "error");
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
      <input type="hidden" name="origen" value={origen} />

      <div className="flex flex-col gap-3">
        <label htmlFor="revision-name" className={ETIQUETA}>{T.nombre}</label>
        <input id="revision-name" name="name" required type="text" autoComplete="name" className={CAMPO} />
      </div>
      <div className="flex flex-col gap-3">
        <label htmlFor="revision-company" className={ETIQUETA}>{T.empresa}</label>
        <input id="revision-company" name="company" required type="text" autoComplete="organization" className={CAMPO} />
      </div>
      <div className="flex flex-col gap-3">
        <label htmlFor="revision-email" className={ETIQUETA}>{T.email}</label>
        <input id="revision-email" name="email" required type="email" autoComplete="email" className={CAMPO} />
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
        <label htmlFor={`revision-${libre.nombre}`} className={ETIQUETA}>{libre.etiqueta}</label>
        <input
          id={`revision-${libre.nombre}`}
          name={libre.nombre}
          required
          type="text"
          placeholder={libre.ayuda}
          className={`${CAMPO} placeholder:font-normal placeholder:text-gray-500`}
        />
      </div>

      <div className="flex flex-col gap-3">
        <label htmlFor="revision-message" className={ETIQUETA}>{T.comentario}</label>
        <textarea
          id="revision-message"
          name="message"
          rows={4}
          className="w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-3xl px-6 py-4 outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        />
      </div>

      {calculo?.resultado && T.conCalculo && (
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
