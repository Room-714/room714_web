import Image from "next/image";
import Link from "next/link";
import PrimaryButton from "@/app/components/PrimaryButton";
import { path } from "@/app/lib/routes.mjs";
import { CANAL } from "@/app/lib/layout";
import { CALCULADORA } from "@/app/lib/calculadoraErp";

// Bloques de las páginas de servicio de campaña (Software a medida y
// Automatización de procesos con IA). La tipografía sale de docs/guia-de-estilo.md. Componentes
// de servidor: los datos llegan de app/data/<página>.js.

// La tarjeta clara con cuadrícula de "Lo hemos hecho antes".
const TARJETA = `rounded-4xl bg-[#F2F2F2]
  bg-[linear-gradient(to_right,rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.05)_1px,transparent_1px)]
  bg-size-[40px_40px] p-6 lg:p-8`;

/** Sección sobre negro con su H2. */
export function Seccion({ id, titulo, children, className = "" }) {
  return (
    <section id={id} className={`mb-16 lg:mb-24 scroll-mt-20 ${className}`}>
      <h2 className="t-h2 text-white mb-8 max-w-4xl text-balance">{titulo}</h2>
      {children}
    </section>
  );
}

/** Lista con el punto rojo de las páginas de situación. */
export function Puntos({ puntos, color = "text-gray-300", punto = "text-red-500" }) {
  return (
    <ul className="flex flex-col gap-5">
      {puntos.map((p) => (
        <li key={p} className="flex gap-4 items-baseline">
          <span className={`t-numero ${punto} shrink-0`} aria-hidden="true">
            ·
          </span>
          <p className={`t-texto ${color}`}>{p}</p>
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
        <li key={paso.titulo} className="flex gap-4 lg:gap-6 items-baseline">
          <span className="t-numero text-red-500 shrink-0">
            {`0${i + 1}`}
          </span>
          <p className="t-texto text-gray-300">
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
          <h3 className="t-h3 text-black mb-4">
            <Destacado texto={b.titulo} parte={b.destacado} />
          </h3>
          <p className="t-texto text-gray-900">
            {b.texto}
          </p>
        </div>
      ))}
    </div>
  );
}

/**
 * Textos y enlaces internos seguidos. `partes`: textos y
 * { clave, texto, ancla? } con una clave de routes.mjs, o { href, texto } para
 * un artículo del blog. Sin target ni rel: son enlaces internos.
 */
function conEnlaces(partes, placement, enlace) {
  return partes.map((p, i) =>
    typeof p === "string" ? (
      p
    ) : (
      <Link
        key={i}
        href={p.href ?? `${path(p.clave, "es")}${p.ancla ? `#${p.ancla}` : ""}`}
        data-track="cta_click"
        data-track-placement={`${placement}_${p.clave ?? "blog"}`}
        className={`${enlace} underline hover:text-red-500`}
      >
        {p.texto}
      </Link>
    ),
  );
}

/** Párrafos de texto corrido: cada uno, un texto o partes con enlaces. */
export function Parrafos({ parrafos, placement, className = "" }) {
  return (
    <div className={`flex flex-col gap-6 ${className}`}>
      {parrafos.map((p, i) => (
        <p key={i} className="t-texto text-gray-300">
          {conEnlaces([p].flat(), placement, "text-white")}
        </p>
      ))}
    </div>
  );
}

/** Título de un apartado dentro de una sección sobre negro. */
export function Apartado({ titulo, children }) {
  return (
    <div className="mt-10">
      <h3 className="t-h3 text-white mb-6 max-w-4xl text-balance">{titulo}</h3>
      {children}
    </div>
  );
}

/**
 * Los supuestos de la calculadora, leídos de ella: si cambian allí, cambian
 * aquí. `claves`: las de CALCULADORA.supuestos que se enseñan.
 */
export function SupuestosCalculadora({ claves }) {
  const linea = (clave) => {
    const { etiqueta, valor, unidad, explicacion } = CALCULADORA.supuestos[clave];
    const cifra = String(valor).replace(".", ",");
    return `${etiqueta}: ${cifra} ${unidad}. ${explicacion}`;
  };
  return <Puntos puntos={claves.map(linea)} />;
}

/** Una frase con enlaces, en gris pequeño como los «ver también». */
export function FraseConEnlaces({ partes, placement, className = "text-gray-400", enlace = "text-white" }) {
  return (
    <p className={`t-pequeno ${className}`}>
      {conEnlaces(partes, placement, enlace)}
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
            <p className="t-texto font-bold text-red-500 mb-1">{etiqueta}</p>
            <h3 className="t-h3 text-black mb-3">
              {c.heroTitle}
            </h3>
            <p className="t-texto text-gray-900 mb-6">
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
          <summary className="flex justify-between items-center gap-6 cursor-pointer list-none t-h4 text-white hover:text-red-500">
            {q}
            <span
              className="t-numero text-red-500 transition-transform group-open:rotate-45"
              aria-hidden="true"
            >
              +
            </span>
          </summary>
          <p className="t-texto text-gray-300 mt-4">{a}</p>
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
            <h2 className="t-h2 mb-6 text-balance">{titulo}</h2>
            <p className="t-texto text-gray-700">{texto}</p>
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
