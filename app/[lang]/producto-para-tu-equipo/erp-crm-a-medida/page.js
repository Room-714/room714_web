import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import BloqueVideo from "@/app/components/BloqueVideo";
import PrimaryButton from "@/app/components/PrimaryButton";
import CalculadoraErp from "@/app/components/erpCrm/CalculadoraErp";
import FormularioRevision from "@/app/components/erpCrm/FormularioRevision";
import { CafeHumeante, RelojArena, RobotAgentico } from "@/app/components/erpCrm/Dibujos";
import { getDictionary } from "@/app/dictionaries";
import { SITE_URL } from "@/app/lib/seo/urls";
import { socialMeta } from "@/app/lib/seo/social";
import { jsonLdGraph, serviceSchema } from "@/app/lib/seo/schema";
import { path } from "@/app/lib/routes.mjs";
import { CANAL } from "@/app/lib/layout";
import { ANCLAS, ERP_CRM as T, ORIGEN_ERP_CRM } from "@/app/data/erpCrmAMedida";

// Landing de campaña «ERP y CRM a medida» (Google Ads, diciembre de 2026).
//
// Solo en castellano: /en/<ruta> redirige a la portada inglesa (guardasSoloEs
// en routes.mjs) y aquí cualquier otro idioma es un 404. Cuelga de Producto
// para tu equipo, que la enlaza; el BreadcrumbList (Inicio › Producto para tu
// equipo › ERP y CRM a medida) lo emite el layout.
//
// Hero → el problema → por qué ahora → vídeo → calculadora → cómo trabajamos →
// honestidad → FAQ → formulario. Tipografías, tarjetas y botones son los de
// las páginas de servicio y la landing de IA en tu empresa.

const CLAVE = "erpCrm";
const URL_PAGINA = `${SITE_URL}${path(CLAVE, "es")}`;

const H2 = "font-title font-black text-2xl md:text-4xl lg:text-5xl leading-tight";
const TEXTO = "font-body text-lg md:text-xl lg:text-2xl leading-normal";

function Seccion({ id, titulo, children, className = "" }) {
  return (
    <section id={id} className={`mb-16 lg:mb-24 scroll-mt-20 ${className}`}>
      <h2 className={`${H2} text-white mb-8 max-w-4xl text-balance`}>{titulo}</h2>
      {children}
    </section>
  );
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (lang !== "es") notFound();

  return {
    title: { absolute: T.seo.title },
    description: T.seo.description,
    // Canónica a sí misma, sin parámetros (los anuncios llegan con gclid y
    // utm_*), y solo hreflang es: no hay versión inglesa.
    alternates: {
      canonical: URL_PAGINA,
      languages: { es: URL_PAGINA },
    },
    ...socialMeta({
      lang: "es",
      title: T.seo.title,
      description: T.seo.description,
      url: URL_PAGINA,
    }),
  };
}

export default async function ErpCrmAMedidaPage({ params }) {
  const { lang } = await params;
  if (lang !== "es") notFound();

  const dict = await getDictionary("es");
  const serviceJsonLd = jsonLdGraph(
    serviceSchema({
      clave: CLAVE,
      lang: "es",
      url: URL_PAGINA,
      description: T.seo.description,
    }),
  );

  return (
    <div className="flex flex-col bg-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      {/* Sin versión inglesa: el selector de idioma lleva a la página
          hermana en inglés, Product for your team. */}
      <Navbar
        dict={dict}
        isDark={true}
        alternatePaths={{ es: path(CLAVE, "es"), en: path("productoEquipo", "en") }}
      />

      <main className={`${CANAL} pt-8 pb-8`}>
        {/* a) Hero */}
        <header className="max-w-4xl mb-16 lg:mb-24">
          <h1 className="font-title font-black text-4xl md:text-5xl lg:text-6xl leading-tight text-balance text-white mb-8">
            {T.hero.titular}
          </h1>
          <p className={`${TEXTO} text-gray-300 mb-10`}>{T.hero.subtitulo}</p>
          <div className="flex flex-wrap gap-4">
            <PrimaryButton
              text={T.hero.ctaCalculadora}
              isRed={true}
              href={`#${ANCLAS.calculadora}`}
              track="cta_click"
              trackPlacement="erp_crm_hero_calculadora"
            />
            <PrimaryButton
              text={T.hero.ctaRevision}
              href={`#${ANCLAS.revision}`}
              track="cta_click"
              trackPlacement="erp_crm_hero_revision"
            />
          </div>
        </header>

        {/* b) El problema, en la caja roja de la landing de IA: el café
            humeante a la izquierda y el texto a la derecha. */}
        <section className="rounded-[50px] bg-red-700 text-white px-6 py-12 md:px-12 md:py-16 lg:px-16 mb-16 lg:mb-24">
          <div className="grid md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-center">
            <CafeHumeante className="w-44 md:w-full max-w-xs mx-auto" />
            <div>
              <h2 className={`${H2} mb-8 text-balance`}>{T.problema.titulo}</h2>
              <ul className="flex flex-col gap-5">
                {T.problema.puntos.map((punto) => (
                  <li key={punto} className="flex gap-4">
                    <span className="font-hand text-white text-2xl shrink-0 leading-tight" aria-hidden="true">
                      ·
                    </span>
                    <p className={`${TEXTO} text-white/90`}>{punto}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* c) ¿Por qué ahora? El texto a la izquierda y el reloj de arena a
            la derecha, en el lado opuesto al café. */}
        <section className="mb-16 lg:mb-24 grid md:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-10 lg:gap-16 items-center">
          <div>
            <h2 className={`${H2} text-white mb-8 text-balance`}>{T.porQueAhora.titulo}</h2>
            <div className="flex flex-col gap-6">
              {T.porQueAhora.parrafos.map((p) => (
                <p key={p} className={`${TEXTO} text-gray-300`}>{p}</p>
              ))}
            </div>
          </div>
          <RelojArena className="w-36 md:w-full max-w-60 mx-auto" />
        </section>

        {/* El vídeo de presentación, con el enlace al formulario debajo */}
        <section className="mb-16 lg:mb-24">
          <BloqueVideo anclaRevision={ANCLAS.revision} placement="erp_crm_video_revision" />
        </section>

        {/* d) Calculadora */}
        <Seccion id={ANCLAS.calculadora} titulo={T.calculadora.titulo}>
          <p className={`${TEXTO} text-gray-300 mb-10 max-w-4xl`}>{T.calculadora.texto}</p>
          <CalculadoraErp />
        </Seccion>

        {/* e) Cómo trabajamos: los pasos numerados de las páginas de servicio */}
        <Seccion titulo={T.comoTrabajamos.titulo}>
          <ol className="flex flex-col gap-6">
            {T.comoTrabajamos.pasos.map((paso, i) => (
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
          <p className="font-body text-base md:text-lg text-gray-400 leading-normal mt-8">
            {T.comoTrabajamos.casos.antes}
            <Link
              href={path("casos", "es")}
              data-track="cta_click"
              data-track-placement="erp_crm_casos"
              className="text-white underline hover:text-red-500"
            >
              {T.comoTrabajamos.casos.enlace}
            </Link>
            {T.comoTrabajamos.casos.despues}
          </p>
        </Seccion>

        {/* f) Honestidad: el robot agéntico a la izquierda, en el mismo lado
            que el café, y el texto a la derecha. */}
        <section className="mb-16 lg:mb-24 grid md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-center">
          <RobotAgentico className="w-52 md:w-full max-w-xs mx-auto" />
          <div>
            <h2 className={`${H2} text-white mb-8 text-balance`}>{T.honestidad.titulo}</h2>
            <p className={`${TEXTO} text-gray-300 mb-8`}>{T.honestidad.texto}</p>
            <p className="font-hand text-red-500 text-2xl md:text-3xl lg:text-4xl leading-[1.45] text-balance">
              {T.honestidad.remate}
            </p>
          </div>
        </section>

        {/* g) Preguntas frecuentes, desplegables */}
        <Seccion titulo={T.faq.titulo}>
          <div className="border-t border-white/20 max-w-4xl">
            {T.faq.items.map(({ q, a }) => (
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
        </Seccion>
      </main>

      {/* h) Formulario, sobre blanco: enlaza con el skyline */}
      <section
        id={ANCLAS.revision}
        className={`w-full bg-white text-black rounded-t-[50px] relative z-1 scroll-mt-20 ${CANAL} pt-16 pb-20`}
      >
        <div className="grid lg:grid-cols-2 gap-x-16 gap-y-10">
          <div>
            <h2 className={`${H2} mb-6 text-balance`}>{T.formulario.titulo}</h2>
            <p className={`${TEXTO} text-gray-700`}>{T.formulario.texto}</p>
          </div>
          <FormularioRevision
            confirmacion={dict.contact.success}
            origen={ORIGEN_ERP_CRM}
            textos={T.formulario}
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
