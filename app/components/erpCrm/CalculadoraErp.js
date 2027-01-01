"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import PrimaryButton from "@/app/components/PrimaryButton";
import { trackEvent } from "@/app/lib/analytics";
import {
  CALCULADORA,
  acotarSupuestos,
  calcular,
  formatearEuros,
  personasValidas,
  redondearResultado,
  supuestosPorDefecto,
} from "@/app/lib/calculadoraErp";
import {
  ANCLAS,
  CLAVE_EVENTO,
  ERP_CRM,
  textoAnios,
} from "@/app/data/erpCrmAMedida";
import { guardarCalculo } from "./calculoCompartido";

// Calculadora de la landing «ERP y CRM a medida». Todo se calcula en el
// navegador: nada se envía hasta que se manda el formulario (#revision),
// que adjunta el último cálculo.
//
// El resultado aparece al pulsar «Calcular» y, a partir de ahí, se
// recalcula al cambiar cualquier respuesta o supuesto. La primera vez que se
// muestra en la sesión se mide `calculadora_completada`.
//
// Mismos materiales que el cuestionario de la landing de IA: pastillas con
// radio nativo, contenedor gris claro de las tarjetas, PrimaryButton.

const T = ERP_CRM.calculadora;
const [mensajeAntes, mensajeDespues] = T.mensaje.split("{ahorro}");

const PASTILLA = `flex items-center gap-3 px-5 py-2 border border-black rounded-full
  text-sm md:text-base lg:text-lg font-bold cursor-pointer transition-all select-none
  hover:bg-black/5
  has-checked:bg-black has-checked:text-white
  has-focus-visible:ring-2 has-focus-visible:ring-red-500 has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-[#F2F2F2]`;

const PREGUNTA = "font-body font-bold text-sm sm:text-base md:text-lg uppercase";
const CAMPO =
  "bg-white border border-black/15 text-gray-800 font-bold rounded-full px-6 py-3 outline-none focus-visible:ring-2 focus-visible:ring-red-500";

/** Sustituye {clave} en un texto. */
const rellenar = (texto, valores) =>
  texto.replace(/\{(\w+)\}/g, (_, k) => valores[k] ?? "");

function medirUnaVez(resultado) {
  try {
    if (sessionStorage.getItem(CLAVE_EVENTO)) return;
    sessionStorage.setItem(CLAVE_EVENTO, "1");
  } catch {
    // Sin sessionStorage se mide igualmente; como mucho, una vez por carga.
  }
  trackEvent("calculadora_completada", {
    total: resultado.total,
    ahorro: resultado.ahorro,
  });
}

function Pastillas({ nombre, opciones, valor, onChange }) {
  return (
    <div className="flex flex-wrap gap-3">
      {Object.entries(opciones).map(([id, o]) => (
        <label key={id} className={PASTILLA}>
          <input
            type="radio"
            name={nombre}
            value={id}
            checked={valor === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          {o.etiqueta}
        </label>
      ))}
    </div>
  );
}

// `placement`: de dónde viene el clic del botón del resultado. La usan la
// landing de ERP y CRM y Software a medida, con el mismo texto y el mismo
// evento `calculadora_completada`.
export default function CalculadoraErp({ placement = "erp_crm_calculadora" }) {
  const [personas, setPersonas] = useState(String(CALCULADORA.porDefecto.personas));
  const [herramientas, setHerramientas] = useState(CALCULADORA.porDefecto.herramientas);
  const [manual, setManual] = useState(CALCULADORA.porDefecto.manual);
  // Los supuestos tal como se escriben (texto); se acotan al calcular.
  const [supuestos, setSupuestos] = useState(() =>
    Object.fromEntries(
      Object.entries(supuestosPorDefecto()).map(([k, v]) => [k, String(v)]),
    ),
  );
  const [mostrado, setMostrado] = useState(false);
  const [aviso, setAviso] = useState(false);

  const valido = personasValidas(personas);
  const calculo = useMemo(() => {
    if (!valido) return null;
    const entrada = { personas: Number(personas), herramientas, manual };
    const s = acotarSupuestos(supuestos);
    return {
      entrada,
      supuestos: s,
      resultado: redondearResultado(calcular(entrada, s)),
    };
  }, [valido, personas, herramientas, manual, supuestos]);

  // Una vez mostrado, cada cambio deja el cálculo al día para el formulario.
  useEffect(() => {
    if (mostrado) guardarCalculo(calculo);
  }, [mostrado, calculo]);

  const pulsarCalcular = (e) => {
    e.preventDefault();
    if (!calculo) {
      setAviso(true);
      return;
    }
    setAviso(false);
    setMostrado(true);
    medirUnaVez(calculo.resultado);
  };

  const restablecer = () =>
    setSupuestos(
      Object.fromEntries(
        Object.entries(supuestosPorDefecto()).map(([k, v]) => [k, String(v)]),
      ),
    );

  const r = calculo?.resultado;
  const anios = r ? textoAnios(r.anios) : "";
  const verResultado = mostrado && r;

  return (
    <div
      className="rounded-4xl bg-[#F2F2F2]
        bg-[linear-gradient(to_right,rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.05)_1px,transparent_1px)]
        bg-size-[40px_40px] text-black p-6 md:p-10 lg:p-12"
    >
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Las tres preguntas */}
        <form onSubmit={pulsarCalcular} className="flex flex-col gap-8" noValidate>
          <div className="flex flex-col gap-3">
            <label htmlFor="calc-personas" className={PREGUNTA}>
              {T.personas.pregunta}
            </label>
            <input
              id="calc-personas"
              type="number"
              inputMode="numeric"
              min={CALCULADORA.minimoPersonas}
              step={1}
              value={personas}
              onChange={(e) => {
                setPersonas(e.target.value);
                if (aviso && personasValidas(e.target.value)) setAviso(false);
              }}
              aria-invalid={(aviso || mostrado) && !valido}
              aria-describedby="calc-personas-error"
              className={`${CAMPO} w-40`}
            />
            {(aviso || mostrado) && !valido && (
              <p id="calc-personas-error" role="alert" className="font-body text-sm md:text-base text-red-700">
                {T.personas.error}
              </p>
            )}
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className={`${PREGUNTA} mb-3`}>{T.herramientas.pregunta}</legend>
            <Pastillas
              nombre="calc-herramientas"
              opciones={CALCULADORA.herramientas}
              valor={herramientas}
              onChange={setHerramientas}
            />
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className={`${PREGUNTA} mb-3`}>{T.manual.pregunta}</legend>
            <Pastillas
              nombre="calc-manual"
              opciones={CALCULADORA.manual}
              valor={manual}
              onChange={setManual}
            />
          </fieldset>

          <PrimaryButton text={T.calcular} isRed={true} type="submit" icon={Calculator} />
        </form>

        {/* El resultado */}
        <div aria-live="polite" className="flex flex-col">
          {verResultado ? (
            <>
              <p className="font-hand text-red-500 text-xl md:text-2xl leading-[1.45] mb-1">
                {rellenar(T.resultado.total, { anios })}
              </p>
              <p className="font-title font-black text-4xl md:text-5xl lg:text-6xl leading-tight mb-1">
                {formatearEuros(r.total)}
              </p>
              <p className="font-body text-lg md:text-xl text-gray-700 mb-6">
                {rellenar(T.resultado.mensual, { mensual: formatearEuros(r.mensual) })}
              </p>

              <dl className="border-t border-black/15 mb-6">
                {[
                  [T.resultado.licencias, r.licencias],
                  [T.resultado.personalizaciones, r.personalizaciones],
                  [T.resultado.manual, r.manual],
                ].map(([etiqueta, valor]) => (
                  <div
                    key={etiqueta}
                    className="flex justify-between gap-4 py-3 border-b border-black/15"
                  >
                    <dt className="font-body text-base md:text-lg text-gray-800">{etiqueta}</dt>
                    <dd className="font-body font-bold text-base md:text-lg whitespace-nowrap">
                      {formatearEuros(valor)}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="font-body text-base md:text-lg lg:text-xl text-gray-900 leading-normal mb-3">
                {/* La cifra de ahorro, en negrita roja dentro de la frase */}
                {rellenar(mensajeAntes, { anios })}
                <strong className="font-bold text-red-600">{formatearEuros(r.ahorro)}</strong>
                {rellenar(mensajeDespues, { anios })}
              </p>
              <p className="font-body text-xs md:text-sm text-gray-600 leading-normal mb-8">
                {T.nota}
              </p>
              <PrimaryButton
                text={T.cta}
                isRed={true}
                href={`#${ANCLAS.revision}`}
                track="cta_click"
                trackPlacement={placement}
              />
            </>
          ) : (
            <p className="font-hand text-red-500 text-2xl md:text-3xl leading-[1.45] lg:mt-10">
              {T.vacio}
            </p>
          )}
        </div>
      </div>

      {/* Los supuestos, ajustables */}
      <details className="group mt-10 border-t border-black/15 pt-6">
        <summary className="font-title font-black text-lg md:text-xl cursor-pointer select-none list-none flex items-center gap-2 w-fit hover:text-red-600">
          <span className="transition-transform group-open:rotate-90" aria-hidden="true">›</span>
          {T.supuestos.titulo}
        </summary>
        <p className="font-body text-base md:text-lg text-gray-700 leading-normal mt-4 mb-6">
          {T.supuestos.texto}
        </p>
        <div className="grid md:grid-cols-2 gap-x-10 gap-y-5">
          {Object.entries(CALCULADORA.supuestos).map(([clave, def]) => (
            <div key={clave} className="flex flex-col gap-1">
              <label htmlFor={`calc-${clave}`} className="font-body font-bold text-sm md:text-base">
                {def.etiqueta}
              </label>
              <div className="flex items-center gap-3">
                <input
                  id={`calc-${clave}`}
                  type="number"
                  inputMode="decimal"
                  min={def.min}
                  max={def.max}
                  step={def.paso}
                  value={supuestos[clave]}
                  onChange={(e) =>
                    setSupuestos((s) => ({ ...s, [clave]: e.target.value }))
                  }
                  className={`${CAMPO} w-32 py-2`}
                />
                <span className="font-body text-sm md:text-base text-gray-700">{def.unidad}</span>
              </div>
              <p className="font-body text-xs md:text-sm text-gray-600 leading-normal">
                {def.explicacion}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <PrimaryButton text={T.supuestos.restablecer} icon={RotateCcw} onClick={restablecer} />
        </div>
      </details>
    </div>
  );
}
