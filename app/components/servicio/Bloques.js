import Image from "next/image";
import Link from "next/link";
import PrimaryButton from "@/app/components/PrimaryButton";
import { path } from "@/app/lib/routes.mjs";
import { CANAL } from "@/app/lib/layout";

// Bloques de las páginas de servicio de campaña (Software a medida y
// Automatización de procesos con IA). Son las mismas clases que la landing de
// ERP y CRM a medida, sacadas aquí para no copiarlas dos veces. Componentes
// de servidor: los datos llegan de app/data/<página>.js.

export const H2 = "font-title font-black text-2xl md:text-4xl lg:text-5xl leading-tight";
export const TEXTO = "font-body text-lg md:text-xl lg:text-2xl leading-normal";

// La tarjeta clara con cuadrícula de "Lo hemos hecho antes".
const TARJETA = `rounded-4xl bg-[#F2F2F2]
  bg-[linear-gradient(to_right,rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.05)_1px,transparent_1px)]
  bg-size-[40px_40px] p-6 lg:p-8`;

/** Sección sobre negro con su H2. */
export function Seccion({ id, titulo, children, className = "" }) {
  return (
    <section id={id} className={`mb-16 lg:mb-24 scroll-mt-20 ${className}`}>
      <h2 className={`${H2} text-white mb-8 max-w-4xl text-balance`}>{titulo}</h2>
      {children}
    </section>
  );
}

/** Lista con el punto manuscrito de las páginas de situación. */
export function Puntos({ puntos, color = "text-gray-300", punto = "text-red-500" }) {
  return (
    <ul className="flex flex-col gap-5">
      {puntos.map((p) => (
        <li key={p} className="flex gap-4">
          <span className={`font-hand ${punto} text-2xl shrink-0 leading-tight`} aria-hidden="true">
            ·
          </span>
          <p className={`${TEXTO} ${color}`}>{p}</p>
        </li>
      ))}
    </ul>
  );
}

/** Pasos numerados 01, 02…: título en negrita y texto seguido. */
export function Pasos({ pasos }) {
  return (
    <ol className="flex flex-col gap-6">
      {pasos.map((paso, i) => (
        <li key={paso.titulo} className="flex gap-4 lg:gap-6">
          <span className="font-hand text-xl md:text-2xl text-red-500 shrink-0 pt-1">
            {`0${i + 1}`}
          </span>
          <p className={`${TEXTO} text-gray-300`}>
            <strong className="font-bold text-white">{paso.titulo}</strong>{" "}
            {paso.texto}
          </p>
        </li>
      ))}
    </ol>
  );
}

/** El texto con una parte en rojo (si la hay). */
function Destacado({ texto, parte }) {
  const i = parte ? texto.indexOf(parte) : -1;
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <span className="text-red-600">{parte}</span>
      {texto.slice(i + parte.length)}
    </>
  );
}

/** Tarjetas claras con título y texto, en dos columnas. */
export function Tarjetas({ bloques }) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {bloques.map((b) => (
        <div key={b.titulo} className={TARJETA}>
          <h3 className="font-title font-black text-xl md:text-2xl lg:text-3xl text-black mb-4 leading-tight">
            <Destacado texto={b.titulo} parte={b.destacado} />
          </h3>
          <p className="font-body text-base md:text-lg lg:text-xl text-gray-900 leading-normal">
            {b.texto}
          </p>
        </div>
      ))}
    </div>
  );
}

/**
 * Una frase con enlaces internos, en gris pequeño como los «ver también» de
 * las páginas de situación. `partes`: textos y { clave, texto, ancla? } con
 * una clave de routes.mjs. Sin target ni rel: son enlaces internos.
 */
export function FraseConEnlaces({ partes, placement, className = "text-gray-400", enlace = "text-white" }) {
  return (
    <p className={`font-body text-base md:text-lg leading-normal ${className}`}>
      {partes.map((p, i) =>
        typeof p === "string" ? (
          p
        ) : (
          <Link
            key={i}
            href={`${path(p.clave, "es")}${p.ancla ? `#${p.ancla}` : ""}`}
            data-track="cta_click"
            data-track-placement={`${placement}_${p.clave}`}
            className={`${enlace} underline hover:text-red-500`}
          >
            {p.texto}
          </Link>
        ),
      )}
    </p>
  );
}

/**
 * Casos anónimos: el titular y el resumen de cada caso tal como están en la
 * página de casos (sin cifras ni nombres), con una etiqueta de sector y tipo
 * de solución, y el enlace a su página.
 */
export function CasosAnonimos({ casos, dict, placement }) {
  return (
    <div className="flex flex-col gap-4">
      {casos.map(({ clave, etiqueta }) => {
        const c = dict.casos[clave];
        return (
          <div key={clave} className={TARJETA}>
            <p className="font-hand text-red-500 text-lg md:text-xl leading-[1.45] mb-1">{etiqueta}</p>
            <h3 className="font-title font-black text-xl md:text-2xl lg:text-3xl text-black mb-3 leading-tight">
              {c.heroTitle}
            </h3>
            <p className="font-body text-base md:text-lg lg:text-xl text-gray-900 leading-normal mb-6">
              {c.resumen}
            </p>
            <PrimaryButton
              text={dict.casos.labels.verCaso}
              isRed={true}
              href={path(clave, "es")}
              track="caso_click"
              trackPlacement={`${placement}_${clave}`}
            />
          </div>
        );
      })}
    </div>
  );
}

/** Preguntas frecuentes, desplegables (su FAQPage lo emite la página). */
export function Faq({ items }) {
  return (
    <div className="border-t border-white/20 max-w-4xl">
      {items.map(({ q, a }) => (
        <details key={q} className="group border-b border-white/20 py-5">
          <summary className="flex justify-between items-center gap-6 cursor-pointer list-none font-title font-black text-xl md:text-2xl text-white hover:text-red-500">
            {q}
            <span
              className="font-hand text-red-500 text-3xl leading-none transition-transform group-open:rotate-45"
              aria-hidden="true"
            >
              +
            </span>
          </summary>
          <p className={`${TEXTO} text-gray-300 mt-4`}>{a}</p>
        </details>
      ))}
    </div>
  );
}

/** Cierre sobre blanco con el formulario, y el skyline debajo. */
export function CierreConFormulario({ id, titulo, texto, children }) {
  return (
    <>
      <section
        id={id}
        className={`w-full bg-white text-black rounded-t-[50px] relative z-1 scroll-mt-20 ${CANAL} pt-16 pb-20`}
      >
        <div className="grid lg:grid-cols-2 gap-x-16 gap-y-10">
          <div>
            <h2 className={`${H2} mb-6 text-balance`}>{titulo}</h2>
            <p className={`${TEXTO} text-gray-700`}>{texto}</p>
          </div>
          {children}
        </div>
      </section>
      <section className="w-full bg-white">
        <div className="w-[60%] ml-auto leading-0 flex">
          <Image
            src="/skyline.svg"
            alt="City Skyline"
            width={1920}
            height={400}
            className="w-full h-auto block"
          />
        </div>
      </section>
    </>
  );
}
