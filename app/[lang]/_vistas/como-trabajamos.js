import { getDictionary } from "@/app/dictionaries";
import Image from "next/image";
import Link from "next/link";
import { FraseConEnlaces } from "@/app/components/servicio/Bloques";
import { ENLACES_SERVICIOS } from "@/app/data/enlacesServicios";
import { ArrowRight, Phone } from "lucide-react";
import Navbar from "@/app/components/Navbar";
import BloqueVideo from "@/app/components/BloqueVideo";
import PrimaryButton from "@/app/components/PrimaryButton";
import RulesSlider from "@/app/components/RulesSlider";
import { getRules } from "@/app/data/Rules";
import { VIDEO_ROOM714 } from "@/app/data/videoRoom714";
import { SITE_URL, buildAlternates, langPaths } from "@/app/lib/seo/urls";
import { socialMeta } from "@/app/lib/seo/social";
import { path, pathsOf } from "@/app/lib/routes.mjs";
import { LINKEDIN_FOUNDER, withUtm } from "@/app/lib/links";
import { AIRE_TRAS_BOTON, CANAL, FILETE, TARJETA } from "@/app/lib/layout";
import { faqSchema, jsonLdGraph, serviceSchema, videoSchema } from "@/app/lib/seo/schema";
import { CLUSTERS, pillarHref } from "@/app/lib/seo/clusters";

export async function generateMetadata({ params }) {
  const { lang = "en" } = await params;
  const dict = await getDictionary(lang);
  const rutas = pathsOf("comoTrabajamos");

  return {
    // `absolute` porque el título del Anexo A ya nombra la marca.
    title: { absolute: dict.about.seo.title },
    description: dict.about.seo.description,
    alternates: buildAlternates(lang, langPaths(rutas.es, rutas.en)),
    ...socialMeta({
      lang,
      title: dict.about.seo.title,
      description: dict.about.seo.description,
      url: `${SITE_URL}${rutas[lang]}`,
    }),
  };
}

export default async function ComoTrabajamosPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const t = dict.about;
  const rules = getRules(dict);
  const url = `${SITE_URL}${path("comoTrabajamos", lang)}`;

  // Service (el servicio completo, con sus tres fases como catálogo) y
  // FAQPage, con el mismo texto que se pinta abajo.
  const servicio = serviceSchema({
    clave: "comoTrabajamos",
    lang,
    url,
    description: t.seo.description,
  });
  const jsonLd = jsonLdGraph(
    servicio && {
      ...servicio,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: t.fases.title,
        itemListElement: t.fases.items.map((fase) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: fase.title,
            serviceType: CLUSTERS[fase.cluster].topic[lang],
            description: fase.hacemos,
          },
        })),
      },
    },
    faqSchema({ url, items: t.faq.items }),
    // El vídeo solo está en la versión en castellano.
    lang === "es" && videoSchema({ url, video: VIDEO_ROOM714 }),
  );

  return (
    <div className="bg-white flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Blanco, no rojo: el rojo asomaba por las esquinas redondeadas de
          las secciones de abajo y dejaba dos piquitos en cada una. */}
      <Navbar dict={dict} isDark={false} />
      <main className="flex flex-col overflow-x-hidden">
        {/* Hero */}
        <section className={`w-full ${CANAL} py-16 bg-white flex flex-col`}>
          <h1 className="t-h1 text-black mb-8">{t.hero.title}</h1>
          <p className="t-entradilla text-red-500 max-w-4xl">
            {t.hero.description}
          </p>
        </section>

        {/* El vídeo de presentación, solo en castellano */}
        {lang === "es" && (
          <section className={`w-full bg-white ${CANAL} pb-16`}>
            <BloqueVideo claro />
          </section>
        )}

        {/* El método */}
        <section className={`w-full bg-white ${CANAL} pb-16`}>
          <div className="w-full">
            <h2 className="t-h2 text-black mb-10">
              {t.metodo.title}
            </h2>
            <div className="flex flex-col gap-6">
              {t.metodo.pasos.map((paso, index) => (
                <div key={paso.title} className="flex items-baseline gap-4 lg:gap-6">
                  <span className="t-numero text-red-500 shrink-0 pt-1">
                    {`0${index + 1}`}
                  </span>
                  <p className="t-texto text-gray-700">
                    <strong className="font-bold text-black">
                      {paso.title}
                    </strong>{" "}
                    {paso.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Diseño y desarrollo de producto digital: las tres fases de
            servicio, que son los tres clusters del posicionamiento. Cada una
            enlaza a su post principal (PILLAR_POSTS en clusters.js). Tarjeta
            con filete rojo, como las cifras de los casos. Título y párrafo a
            la derecha: excepción de docs/guia-de-estilo.md. */}
        <section className={`w-full bg-white ${CANAL} pb-16`}>
          <div className="w-full">
            <h2 className="t-h2 text-black text-right mb-6">
              {t.fases.title}
            </h2>
            <p className="t-entradilla text-gray-700 text-right ml-auto max-w-lectura text-pretty mb-10">
              {t.fases.lead}
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {t.fases.items.map((fase, index) => (
                <article key={fase.cluster} className={`${TARJETA} flex flex-col`}>
                  <div className={FILETE} />
                  <div className="px-6 py-8 flex flex-col h-full">
                    <span className="t-numero text-red-500 mb-2">
                      {`0${index + 1}`}
                    </span>
                    <h3 className="t-h3 text-black mb-6">
                      {fase.title}
                    </h3>
                    <p className="t-texto font-bold text-red-500 mb-1">
                      {t.fases.labels.hacemos}
                    </p>
                    <p className="t-texto text-gray-700 mb-5">
                      {fase.hacemos}
                    </p>
                    <p className="t-texto font-bold text-red-500 mb-1">
                      {t.fases.labels.entregamos}
                    </p>
                    <p className="t-texto text-gray-700 mb-8">
                      {fase.entregamos}
                    </p>
                    <Link
                      href={pillarHref(fase.cluster, lang)}
                      className="t-texto font-bold group mt-auto inline-flex items-start gap-2 text-black hover:text-red-500 transition-colors"
                    >
                      <span>{fase.enlace}</span>
                      <ArrowRight
                        size={20}
                        strokeWidth={2.5}
                        className="shrink-0 mt-1 transform group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            {/* Enlaces de texto a las páginas de servicio, solo en castellano */}
            {lang === "es" && (
              <div className="mt-10">
                <FraseConEnlaces
                  partes={ENLACES_SERVICIOS.comoTrabajamos}
                  placement="como_trabajamos_servicios"
                  className="text-gray-700"
                  enlace="text-black"
                />
              </div>
            )}
          </div>
        </section>

        {/* Resultados: solo casos y cifras ya publicados en la web (casos y
            "otros proyectos" de Producto para tus clientes). */}
        <section className={`w-full bg-white ${CANAL} pb-24`}>
          <div className="w-full">
            <h2 className="t-h2 text-black mb-6">
              {t.resultados.title}
            </h2>
            <p className="t-entradilla text-gray-700 mb-10">
              {t.resultados.lead}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {t.resultados.items.map((r) => (
                <div key={r.sector} className={`${TARJETA} flex flex-col`}>
                  <div className={FILETE} />
                  <div className="px-6 py-8 flex flex-col h-full">
                    <p className="t-pequeno text-gray-500 mb-4">
                      {r.sector}
                    </p>
                    <p className="t-cifra text-red-500 mb-4">
                      {r.cifra}
                    </p>
                    <p className="t-texto text-gray-700 mb-6">
                      {r.texto}
                    </p>
                    <Link
                      href={path(r.ruta, lang)}
                      className="t-texto font-bold group mt-auto inline-flex items-center gap-2 text-black hover:text-red-500 transition-colors"
                    >
                      {r.ruta === "casos" ? t.resultados.verCasos : t.resultados.verCaso}
                      <ArrowRight
                        size={20}
                        strokeWidth={2.5}
                        className="transform group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quién está detrás */}
        <section
          className={`w-full bg-gray-300 rounded-t-[50px] -mt-10 relative ${CANAL} pt-16 pb-16`}
        >
          <div className="w-full">
            <h2 className="t-h2 text-black mb-10">
              {t.quien.title}
            </h2>

            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
              <Image
                src="/about/jose-antonio-ces.jpg"
                alt={t.quien.nombre}
                width={320}
                height={320}
                className="rounded-full shrink-0 w-32 h-32 lg:w-40 lg:h-40 object-cover"
              />
              <div>
                <h3 className="t-h3 text-black mb-1">
                  {t.quien.nombre}
                </h3>
                <p className="t-acento-sm text-red-500 mb-6">
                  {t.quien.cargo}
                </p>
                <p className="t-destacado text-black mb-6">
                  «{t.quien.cita}»
                </p>
                <p className="t-texto text-gray-700 mb-6">
                  {t.quien.bio}
                </p>
                {/* El mismo botón redondo del footer, aquí a la cuenta
                    personal del fundador y no a la de la empresa. */}
                <a
                  href={withUtm(LINKEDIN_FOUNDER, {
                    campaign: "web",
                    content: "como-trabajamos",
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track-placement="como-trabajamos"
                  className="inline-block p-2 bg-white rounded-full hover:opacity-70 transition-opacity"
                >
                  <Image
                    src="/linkedin.svg"
                    alt="LinkedIn"
                    width={30}
                    height={30}
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* En qué creemos: los cuatro valores que ya existían, con su
            slider */}
        <section className="w-full bg-red-700 rounded-t-[50px] -mt-10 relative z-10 pt-16 pb-20">
          <h2 className={`t-h2 text-white mb-10 ${CANAL}`}>
            {t.rules.title_line1}{" "}
            <span className="relative inline-block">
              <span className="relative z-20">{t.rules.title_line2}</span>
              <Image
                src="/about/circle.svg"
                alt=""
                width={116}
                height={42}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[135%] max-w-none h-auto pointer-events-none"
              />
            </span>
          </h2>

          <RulesSlider rules={rules} />
        </section>

        {/* Preguntas frecuentes. En blanco y redondeada arriba, como la roja:
            las dos son tarjetas apiladas. Cierra la página, así que el botón
            va dentro y ya no hace falta una sección aparte para él. */}
        <section
          className={`w-full bg-white rounded-t-[50px] -mt-10 relative z-20 ${CANAL} pt-16`}
        >
          <div className="w-full">
            {/* Preguntas frecuentes. El texto es el mismo que va en el
                FAQPage del JSON-LD de arriba. */}
            <h2 className="t-h2 text-black mb-10">
              {t.faq.title}
            </h2>
            <div className="flex flex-col gap-8 mb-12">
              {t.faq.items.map((item) => (
                <div key={item.q}>
                  <h3 className="t-h3 text-black mb-3">
                    {item.q}
                  </h3>
                  <p className="t-texto text-gray-700">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>

            <div className={`flex ${AIRE_TRAS_BOTON}`}>
              <PrimaryButton
                text={t.cta}
                isRed={true}
                icon={Phone}
                href={path("hablemos", lang)}
                track="cta_click"
                trackPlacement="como_trabajamos_cierre"
              />
            </div>
          </div>
        </section>
      </main>

      {/* 1. Contenedor del Skyline: Proporcional y siempre visible */}
      <section className="w-full bg-white">
        <div className="w-[60%] ml-auto leading-0 flex">
          <Image
            src="/skyline.svg"
            alt="City Skyline"
            width={1920}
            height={400}
            className="w-full h-auto block"
            priority
          />
        </div>
      </section>
    </div>
  );
}
