import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import Navbar from "@/app/components/Navbar";
import PrimaryButton from "@/app/components/PrimaryButton";
import { getDictionary } from "@/app/dictionaries";
import { SITE_URL, buildAlternates, langPaths } from "@/app/lib/seo/urls";
import { socialMeta } from "@/app/lib/seo/social";
import { jsonLdGraph, serviceSchema } from "@/app/lib/seo/schema";
import { path, pathsOf } from "@/app/lib/routes.mjs";
import { AIRE_TRAS_BOTON, CANAL } from "@/app/lib/layout";

// Plantilla única de las cuatro páginas de situación. Cada ruta la instancia
// con su clave, así que hay una sola maqueta que mantener.
//
// Patrón del Anexo A: hero → Te suena si… → Qué hacemos → Lo hemos hecho
// antes → (Con qué hemos convivido) → (Lo que no hacemos) → cierre. Las dos
// secciones entre paréntesis solo existen en algunas páginas, y la plantilla
// las omite cuando no hay texto en lugar de dejar un hueco con título.

function Seccion({ titulo, children, className = "" }) {
  return (
    <section className={`mb-10 lg:mb-14 ${className}`}>
      <h2 className="font-title font-black text-2xl md:text-3xl lg:text-4xl text-white mb-6 leading-tight">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

export function situacion(clave) {
  async function generateMetadata({ params }) {
    const { lang = "en" } = await params;
    const dict = await getDictionary(lang);
    const t = dict.situaciones[clave];
    const rutas = pathsOf(clave);

    return {
      title: { absolute: t.seoTitle },
      description: t.seoDescription,
      alternates: buildAlternates(lang, langPaths(rutas.es, rutas.en)),
      ...socialMeta({
        lang,
        title: t.seoTitle,
        description: t.seoDescription,
        url: `${SITE_URL}${rutas[lang]}`,
      }),
    };
  }

  async function Page({ params }) {
    const { lang } = await params;
    const dict = await getDictionary(lang);
    const t = dict.situaciones[clave];
    const labels = dict.situaciones.labels;
    const serviceJsonLd = jsonLdGraph(
      serviceSchema({
        clave,
        lang,
        url: `${SITE_URL}${pathsOf(clave)[lang]}`,
        description: t.seoDescription,
      }),
    );

    return (
      <div className="flex flex-col bg-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
        />
        <Navbar dict={dict} isDark={true} />

        <main className={`${CANAL} pt-8 pb-16`}>
          {/* Hero */}
          <header className="max-w-4xl mb-12 lg:mb-16">
            <h1 className="font-title font-black text-3xl md:text-5xl lg:text-6xl text-white leading-tight mb-8">
              {t.heroTitle}
            </h1>
            <p className="font-body text-lg md:text-xl lg:text-2xl text-gray-300 leading-normal mb-10">
              {t.heroDescription}
            </p>
            <PrimaryButton
              text={dict.situaciones.cta}
              isRed={true}
              href={path("hablemos", lang)}
              track="cta_click"
              trackPlacement={`situacion_${clave}_hero`}
            />
          </header>

          <div className="w-full">
            {/* Te suena si… */}
            <Seccion titulo={labels.teSuena}>
              <ul className="flex flex-col gap-4">
                {t.teSuenaSi.map((linea) => (
                  <li key={linea} className="flex gap-4">
                    <span
                      className="font-hand text-red-500 text-xl md:text-2xl shrink-0 leading-tight"
                      aria-hidden="true"
                    >
                      ·
                    </span>
                    <p className="font-body text-lg md:text-xl lg:text-2xl text-gray-300 leading-normal">
                      {linea}
                    </p>
                  </li>
                ))}
              </ul>
            </Seccion>

            {/* Qué hacemos */}
            <Seccion titulo={labels.queHacemos}>
              <div className="flex flex-col gap-6">
                {t.queHacemos.map((paso, index) => (
                  <div key={paso.title} className="flex gap-4 lg:gap-6">
                    <span className="font-hand text-xl md:text-2xl text-red-500 shrink-0 pt-1">
                      {`0${index + 1}`}
                    </span>
                    <p className="font-body text-lg md:text-xl lg:text-2xl text-gray-300 leading-normal">
                      <strong className="font-bold text-white">
                        {paso.title}
                      </strong>{" "}
                      {paso.body}
                    </p>
                  </div>
                ))}
              </div>
              {/* Enlaces a páginas hermanas, solo en castellano: las
                  landings y páginas de servicio de SOLO_ES. Uno o varios,
                  cada uno en su párrafo. */}
              {[t.verTambien ?? []].flat().map((v) => (
                <p
                  key={v.clave}
                  className="font-body text-base md:text-lg text-gray-400 leading-normal mt-8"
                >
                  {v.antes}
                  <Link
                    href={path(v.clave, lang)}
                    data-track="cta_click"
                    data-track-placement={`situacion_${clave}_ver_tambien_${v.clave}`}
                    className="text-white underline hover:text-red-500"
                  >
                    {v.enlace}
                  </Link>
                  {v.despues}
                </p>
              ))}
            </Seccion>

            {/* Lo hemos hecho antes */}
            <Seccion titulo={labels.hechoAntes}>
              <div className="flex flex-col gap-4 mb-8">
                {t.hechoAntes.map((caso) => (
                  <Link
                    key={caso.title}
                    href={path(caso.clave, lang)}
                    data-track="caso_click"
                    data-track-placement={`situacion_${clave}_${caso.clave}`}
                    className="group block rounded-4xl overflow-hidden bg-[#F2F2F2]
                      bg-[linear-gradient(to_right,rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.05)_1px,transparent_1px)]
                      bg-size-[40px_40px]
                      hover:bg-[#F8F8F8] transition-all duration-500 p-6 lg:p-8"
                  >
                    <p className="font-body text-base md:text-lg lg:text-xl text-gray-900 leading-normal">
                      <strong className="font-bold text-black">
                        {caso.title}
                      </strong>{" "}
                      {caso.body}{" "}
                      <span className="font-hand text-red-500 whitespace-nowrap group-hover:underline">
                        → {labels.verCaso}
                      </span>
                    </p>
                  </Link>
                ))}
              </div>
              <p className="font-body text-base md:text-lg text-gray-400 leading-normal">
                <strong className="font-bold text-gray-300">
                  {labels.otros}
                </strong>{" "}
                {t.otros}
              </p>
            </Seccion>

            {/* Con qué hemos convivido: solo "Producto para tu equipo" */}
            {t.convivido && (
              <Seccion titulo={labels.convivido}>
                <p className="font-body text-lg md:text-xl lg:text-2xl text-gray-300 leading-normal">
                  {t.convivido}
                </p>
              </Seccion>
            )}

            {/* Lo que no hacemos: no está en las cuatro páginas */}
            {t.noHacemos && (
              <Seccion titulo={labels.noHacemos}>
                <p className="font-body text-lg md:text-xl lg:text-2xl text-gray-300 leading-normal">
                  {t.noHacemos}
                </p>
              </Seccion>
            )}
          </div>
        </main>

        {/* Cierre, con el patrón del CTA final del resto del sitio */}
        <section className="relative z-10 w-full bg-white rounded-t-[50px] px-6 py-16 lg:px-16 lg:py-16 text-center text-black">
          <h2 className="font-hand text-3xl md:text-5xl lg:text-6xl mb-8 leading-[1.45]">
            {t.cierre.title}
          </h2>
          <p className="font-body text-lg md:text-xl lg:text-2xl text-gray-700 mb-10 max-w-3xl mx-auto leading-normal">
            {t.cierre.body}
          </p>
          <div className={`flex justify-center ${AIRE_TRAS_BOTON}`}>
            <PrimaryButton
              text={dict.situaciones.cta}
              isRed={true}
              icon={Phone}
              href={path("hablemos", lang)}
              track="cta_click"
              trackPlacement={`situacion_${clave}_cierre`}
            />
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
      </div>
    );
  }

  return { Page, generateMetadata };
}
