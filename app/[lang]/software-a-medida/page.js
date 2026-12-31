import { notFound } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import BloqueVideo from "@/app/components/BloqueVideo";
import PrimaryButton from "@/app/components/PrimaryButton";
import CalculadoraErp from "@/app/components/erpCrm/CalculadoraErp";
import FormularioRevision from "@/app/components/erpCrm/FormularioRevision";
import { CafeHumeante } from "@/app/components/erpCrm/Dibujos";
import {
  Apartado,
  CasosAnonimos,
  CierreConFormulario,
  Faq,
  FraseConEnlaces,
  Parrafos,
  Pasos,
  Puntos,
  Seccion,
  SupuestosCalculadora,
  Tarjetas,
} from "@/app/components/servicio/Bloques";
import { getDictionary } from "@/app/dictionaries";
import { SITE_URL } from "@/app/lib/seo/urls";
import { socialMeta } from "@/app/lib/seo/social";
import { faqSchema, jsonLdGraph, serviceSchema } from "@/app/lib/seo/schema";
import { path } from "@/app/lib/routes.mjs";
import { CANAL } from "@/app/lib/layout";
import { ANCLAS, ERP_CRM } from "@/app/data/erpCrmAMedida";
import { ORIGEN_SOFTWARE, SOFTWARE_A_MEDIDA as T } from "@/app/data/softwareAMedida";

// Página de servicio «Software a medida» (Google Ads desde el 7 de enero de
// 2027). Dueña de «software a medida» y sus variantes (headTerms.js).
//
// Solo en castellano: /en/<ruta> redirige a la portada inglesa (guardasSoloEs
// en routes.mjs) y aquí cualquier otro idioma es un 404. El BreadcrumbList
// (Inicio › Software a medida) lo emite el layout.
//
// Hero → problema → qué hacemos → qué desarrollamos → vídeo → paso a paso → a
// medida o SaaS → por qué Room 714 → cuánto cuesta → calculadora → casos → FAQ →
// formulario. Mismas clases, tarjetas y botones
// que la landing de ERP y CRM a medida; la calculadora es la suya.

const CLAVE = "softwareAMedida";
const URL_PAGINA = `${SITE_URL}${path(CLAVE, "es")}`;
const PLACEMENT = "software_a_medida";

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
    robots: { index: true, follow: true },
    ...socialMeta({
      lang: "es",
      title: T.seo.title,
      description: T.seo.description,
      url: URL_PAGINA,
    }),
  };
}

export default async function SoftwareAMedidaPage({ params }) {
  const { lang } = await params;
  if (lang !== "es") notFound();

  const dict = await getDictionary("es");
  const jsonLd = jsonLdGraph(
    serviceSchema({
      clave: CLAVE,
      lang: "es",
      url: URL_PAGINA,
      description: T.seo.description,
    }),
    faqSchema({ url: URL_PAGINA, items: T.faq.items }),
  );

  return (
    <div className="flex flex-col bg-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Sin versión inglesa: el selector de idioma lleva a Product for
          your team, como la landing de ERP y CRM. */}
      <Navbar
        dict={dict}
        isDark={true}
        alternatePaths={{ es: path(CLAVE, "es"), en: path("productoEquipo", "en") }}
      />

      <main className={`${CANAL} pt-8 pb-8`}>
        {/* Hero */}
        <header className="max-w-4xl mb-16 lg:mb-24">
          <h1 className="t-h1 text-balance text-white mb-8">
            {T.hero.titular}
          </h1>
          <p className="t-entradilla text-gray-300 mb-10">{T.hero.subtitulo}</p>
          <div className="flex flex-wrap gap-4">
            <PrimaryButton
              text={T.hero.ctaRevision}
              isRed={true}
              href={`#${ANCLAS.revision}`}
              track="cta_click"
              trackPlacement={`${PLACEMENT}_hero_revision`}
            />
            <PrimaryButton
              text={T.hero.ctaCalculadora}
              href={`#${ANCLAS.calculadora}`}
              track="cta_click"
              trackPlacement={`${PLACEMENT}_hero_calculadora`}
            />
          </div>
        </header>

        {/* 1. El problema, en la caja roja con el café */}
        <section className="rounded-[50px] bg-red-700 text-white px-6 py-12 md:px-12 md:py-16 lg:px-16 mb-16 lg:mb-24">
          <div className="grid md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-center">
            <CafeHumeante className="w-44 md:w-full max-w-xs mx-auto" />
            <div>
              <h2 className="t-h2 mb-8 text-balance">{T.problema.titulo}</h2>
              <p className="t-texto text-white/90 mb-8">{T.problema.texto}</p>
              <Puntos puntos={T.problema.puntos} color="text-white/90" punto="text-white" />
            </div>
          </div>
        </section>

        {/* 2. Qué hacemos: los dos frentes */}
        <Seccion titulo={T.queHacemos.titulo}>
          <p className="t-entradilla text-gray-300 mb-10 max-w-4xl">{T.queHacemos.texto}</p>
          <Tarjetas bloques={T.queHacemos.frentes} />
          <p className="t-destacado text-red-500 text-balance mt-10 mb-8">
            {T.queHacemos.remate}
          </p>
          <FraseConEnlaces partes={T.queHacemos.verTambien} placement={`${PLACEMENT}_ver_tambien`} />
        </Seccion>

        {/* Qué desarrollamos, con enlaces a las otras dos páginas de venta */}
        <Seccion titulo={T.tipos.titulo}>
          <Parrafos parrafos={T.tipos.parrafos} className="mb-10" />
          <Tarjetas bloques={T.tipos.bloques} />
          <Parrafos parrafos={T.tipos.enlaces} placement={`${PLACEMENT}_tipos`} className="mt-10" />
        </Seccion>

        {/* El vídeo de presentación, con el botón al formulario debajo */}
        <section className="mb-16 lg:mb-24">
          <BloqueVideo anclaRevision={ANCLAS.revision} placement={`${PLACEMENT}_video_revision`} />
        </section>

        {/* 3. Cómo trabajamos */}
        <Seccion titulo={T.comoTrabajamos.titulo}>
          <Pasos pasos={T.comoTrabajamos.pasos} />
          <div className="mt-8">
            <FraseConEnlaces partes={T.comoTrabajamos.enlace} placement={PLACEMENT} />
          </div>
        </Seccion>

        {/* A medida o SaaS */}
        <Seccion titulo={T.saas.titulo}>
          <Parrafos parrafos={T.saas.parrafos} className="mb-10" />
          <Tarjetas bloques={T.saas.conviene} />
          <Parrafos parrafos={T.saas.cierre} placement={`${PLACEMENT}_saas`} className="mt-10" />
        </Seccion>

        {/* 4. Por qué Room 714 */}
        <Seccion titulo={T.porQue.titulo}>
          <Tarjetas bloques={T.porQue.bloques} />
        </Seccion>

        {/* Cuánto cuesta: de qué depende y los supuestos de la calculadora */}
        <Seccion titulo={T.coste.titulo}>
          <Parrafos parrafos={T.coste.parrafos} />
          <Apartado titulo={T.coste.factoresTitulo}>
            <Puntos puntos={T.coste.factores} />
          </Apartado>
          <Apartado titulo={T.coste.comparacionTitulo}>
            <Parrafos parrafos={T.coste.comparacion} className="mb-8" />
            <SupuestosCalculadora claves={T.coste.supuestos} />
            <Parrafos parrafos={T.coste.cierre} placement={`${PLACEMENT}_coste`} className="mt-8" />
          </Apartado>
        </Seccion>

        {/* 5. La calculadora de la landing de ERP y CRM, tal cual */}
        <Seccion id={ANCLAS.calculadora} titulo={ERP_CRM.calculadora.titulo}>
          <p className="t-entradilla text-gray-300 mb-10 max-w-4xl">{T.calculadora.texto}</p>
          <CalculadoraErp placement={`${PLACEMENT}_calculadora`} />
        </Seccion>

        {/* 6. Casos anónimos */}
        <Seccion titulo={T.casos.titulo}>
          <CasosAnonimos casos={T.casos.lista} dict={dict} placement={PLACEMENT} />
          <div className="mt-8">
            <FraseConEnlaces partes={T.casos.todos} placement={PLACEMENT} />
          </div>
        </Seccion>

        {/* 7. Preguntas frecuentes (FAQPage en el JSON-LD de arriba) */}
        <Seccion titulo={T.faq.titulo}>
          <Faq items={T.faq.items} />
        </Seccion>
      </main>

      {/* 8. Formulario, sobre blanco */}
      <CierreConFormulario id={ANCLAS.revision} titulo={T.formulario.titulo} texto={T.formulario.texto}>
        <FormularioRevision
          confirmacion={dict.contact.success}
          origen={ORIGEN_SOFTWARE}
          textos={T.formulario}
        />
      </CierreConFormulario>
    </div>
  );
}
