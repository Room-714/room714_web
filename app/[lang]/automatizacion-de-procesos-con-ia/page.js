import { notFound } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import BloqueVideo from "@/app/components/BloqueVideo";
import PrimaryButton from "@/app/components/PrimaryButton";
import FormularioRevision from "@/app/components/erpCrm/FormularioRevision";
import { RelojArena, RobotAgentico } from "@/app/components/erpCrm/Dibujos";
import {
  CasosAnonimos,
  CierreConFormulario,
  Faq,
  FraseConEnlaces,
  Parrafos,
  Pasos,
  Puntos,
  Seccion,
  Tarjetas,
} from "@/app/components/servicio/Bloques";
import { getDictionary } from "@/app/dictionaries";
import { SITE_URL } from "@/app/lib/seo/urls";
import { socialMeta } from "@/app/lib/seo/social";
import { faqSchema, jsonLdGraph, serviceSchema } from "@/app/lib/seo/schema";
import { path } from "@/app/lib/routes.mjs";
import { CANAL } from "@/app/lib/layout";
import { ANCLAS } from "@/app/data/erpCrmAMedida";
import { AUTOMATIZACION_IA as T, ORIGEN_AUTOMATIZACION } from "@/app/data/automatizacionIa";

// Página de servicio «Automatización de procesos con IA» (Google Ads desde el
// 7 de enero de 2027). Dueña de sus términos (headTerms.js) y destino de la
// 301 de la antigua landing /es/incorporar-ia-empresa.
//
// Solo en castellano: /en/<ruta> redirige a la portada inglesa (guardasSoloEs
// en routes.mjs) y aquí cualquier otro idioma es un 404. El BreadcrumbList
// lo emite el layout.
//
// Hero → problema → qué hacemos → qué es un agente → vídeo → qué procesos → IA o
// RPA → cómo trabajamos → por qué Room 714 → cuánto cuesta → casos → FAQ →
// formulario. Sin calculadora: enlaza a la de Software a
// medida. Mismas clases que la landing de ERP y CRM a medida.

const CLAVE = "automatizacionIa";
const URL_PAGINA = `${SITE_URL}${path(CLAVE, "es")}`;
const PLACEMENT = "automatizacion_ia";
const ANCLA_EJEMPLOS = "procesos";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (lang !== "es") notFound();

  return {
    title: { absolute: T.seo.title },
    description: T.seo.description,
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

export default async function AutomatizacionIaPage({ params }) {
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
      {/* Sin versión inglesa: el selector de idioma lleva a la página más
          cercana en inglés, AI in the product. */}
      <Navbar
        dict={dict}
        isDark={true}
        alternatePaths={{ es: path(CLAVE, "es"), en: path("iaProducto", "en") }}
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
              text={T.hero.ctaEjemplos}
              href={`#${ANCLA_EJEMPLOS}`}
              track="cta_click"
              trackPlacement={`${PLACEMENT}_hero_procesos`}
            />
          </div>
        </header>

        {/* 1. El problema, en la caja roja con el reloj de arena */}
        <section className="rounded-[50px] bg-red-700 text-white px-6 py-12 md:px-12 md:py-16 lg:px-16 mb-16 lg:mb-24">
          <div className="grid md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-center">
            <RelojArena className="w-36 md:w-full max-w-60 mx-auto" />
            <div>
              <h2 className="t-h2 mb-8 text-balance">{T.problema.titulo}</h2>
              <Puntos puntos={T.problema.puntos} color="text-white/90" punto="text-white" />
            </div>
          </div>
        </section>

        {/* 2. Qué hacemos: el texto a la izquierda y el robot a la derecha */}
        <section className="mb-16 lg:mb-24 grid md:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-10 lg:gap-16 items-center">
          <div>
            <h2 className="t-h2 text-white mb-8 text-balance">{T.queHacemos.titulo}</h2>
            <Pasos pasos={T.queHacemos.pasos} />
          </div>
          <RobotAgentico className="w-52 md:w-full max-w-xs mx-auto" />
        </section>

        {/* Qué es un agente de IA */}
        <Seccion titulo={T.agente.titulo}>
          <Parrafos parrafos={T.agente.parrafos} className="mb-8" />
          <Puntos puntos={T.agente.puntos} />
          <Parrafos parrafos={T.agente.cierre} className="mt-8" />
        </Seccion>

        {/* El vídeo de presentación, con el botón al formulario debajo */}
        <section className="mb-16 lg:mb-24">
          <BloqueVideo anclaRevision={ANCLAS.revision} placement={`${PLACEMENT}_video_revision`} />
        </section>

        {/* 3. Ejemplos de procesos, genéricos */}
        <Seccion id={ANCLA_EJEMPLOS} titulo={T.ejemplos.titulo}>
          <Parrafos parrafos={T.ejemplos.parrafos} className="mb-10" />
          <Tarjetas bloques={T.ejemplos.bloques} />
          <p className="t-pequeno text-gray-400 mt-8">
            {T.ejemplos.nota}
          </p>
        </Seccion>

        {/* IA o RPA */}
        <Seccion titulo={T.rpa.titulo}>
          <Parrafos parrafos={T.rpa.parrafos} className="mb-10" />
          <Tarjetas bloques={T.rpa.bloques} />
          <Parrafos parrafos={T.rpa.cierre} className="mt-10" />
        </Seccion>

        {/* 4. Cómo trabajamos */}
        <Seccion titulo={T.comoTrabajamos.titulo}>
          <Pasos pasos={T.comoTrabajamos.pasos} />
          <div className="mt-8">
            <FraseConEnlaces partes={T.comoTrabajamos.enlace} placement={PLACEMENT} />
          </div>
        </Seccion>

        {/* 5. Por qué Room 714, con el enlace a la calculadora y a la página
            hermana debajo */}
        <Seccion titulo={T.porQue.titulo}>
          <Tarjetas bloques={T.porQue.bloques} />
          <div className="mt-8">
            <FraseConEnlaces partes={T.verTambien} placement={`${PLACEMENT}_ver_tambien`} />
          </div>
        </Seccion>

        {/* Cuánto cuesta: de qué depende, sin cifras */}
        <Seccion titulo={T.coste.titulo}>
          <Parrafos parrafos={T.coste.parrafos} className="mb-8" />
          <Puntos puntos={T.coste.factores} />
          <Parrafos parrafos={T.coste.cierre} placement={`${PLACEMENT}_coste`} className="mt-8" />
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

      {/* 8. Formulario, sobre blanco. Sin calculadora: no adjunta cálculo. */}
      <CierreConFormulario id={ANCLAS.revision} titulo={T.formulario.titulo} texto={T.formulario.texto}>
        <FormularioRevision
          confirmacion={dict.contact.success}
          origen={ORIGEN_AUTOMATIZACION}
          textos={T.formulario}
          conCalculadora={false}
        />
      </CierreConFormulario>
    </div>
  );
}
