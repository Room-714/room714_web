import { getDictionary } from "@/app/dictionaries";
import Navbar from "@/app/components/Navbar";
import CareersWizard from "@/app/components/CareersWizard";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_URL, buildAlternates, samePath } from "@/app/lib/seo/urls";
import { path } from "@/app/lib/routes.mjs";
import { CANAL } from "@/app/lib/layout";
import { OFERTA_IA_DATA } from "@/app/data/ofertas";

// Las ofertas con página propia, en el orden en que se enseñan.
const OFERTAS_ABIERTAS = [OFERTA_IA_DATA];

const baseUrl = SITE_URL;

export async function generateMetadata({ params }) {
  const { lang = "en" } = await params;
  const titles = {
    en: "Careers — Join Room 714",
    es: "Empleo — Únete a Room 714",
  };
  const descriptions = {
    en: "Send us your CV. We review every profile in product, design, usability and engineering. Quick wizard, AI-assisted screening, honest feedback.",
    es: "Envíanos tu CV. Revisamos cada perfil en producto, diseño, usabilidad y tecnología. Wizard breve, criba asistida por IA, feedback honesto.",
  };

  return {
    // Ya nombra la marca: `absolute` evita el sufijo repetido del layout.
    title: { absolute: titles[lang] },
    description: descriptions[lang],
    alternates: buildAlternates(lang, samePath("/careers")),
    openGraph: {
      title: titles[lang],
      description: descriptions[lang],
      url: `${baseUrl}/${lang}/careers`,
      type: "website",
    },
  };
}

export default async function CareersPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const t = dict.careers;

  return (
    <div className="flex flex-col bg-black min-h-screen">
      <Navbar dict={dict} isDark={true} />

      <main className={`flex-1 flex flex-col ${CANAL} py-12 md:py-20`}>
        {/* Hero header */}
        <header className="w-full max-w-4xl mb-10 md:mb-14">
          <h1 className="t-h1 text-white">
            {t.hero.title}
          </h1>
          <p className="t-destacado text-red-500 mt-3">
            {t.hero.tagline}
          </p>
          <p className="t-entradilla text-gray-300 mt-6 max-w-2xl">
            {t.hero.lead}
          </p>
        </header>

        {/* Ofertas abiertas */}
        {OFERTAS_ABIERTAS.length > 0 && (
          <section className="w-full max-w-3xl mb-10">
            <p className="t-acento-sm text-red-500 mb-3">
              {t.abiertas.label}
            </p>
            <ul className="space-y-3">
              {OFERTAS_ABIERTAS.map((o) => (
                <li key={o.ruta}>
                  <Link
                    href={path(o.ruta, lang)}
                    className="group flex items-center justify-between gap-4 bg-white rounded-2xl p-5 md:p-6 hover:bg-red-50 transition-colors"
                  >
                    <span className="t-h4 text-black">
                      {o[lang].titulo}
                    </span>
                    <span className="t-boton flex-none inline-flex items-center gap-2 uppercase tracking-wide text-red-600">
                      {t.abiertas.cta}
                      <ArrowRight
                        size={18}
                        strokeWidth={3}
                        className="transform group-hover:translate-x-1 transition-transform"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Disclaimer */}
        <aside className="w-full max-w-3xl mb-10 bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6">
          <p className="t-acento-sm text-red-500 mb-2">
            {t.disclaimer.label}
          </p>
          <p className="t-pequeno text-gray-200">
            {t.disclaimer.body}
          </p>
        </aside>

        {/* Wizard */}
        <div className="w-full">
          <CareersWizard dict={dict} lang={lang} />
        </div>
      </main>

      {/* Skyline */}
      <section className="w-full bg-black">
        <div className="w-[60%] ml-auto leading-0 flex">
          <Image
            src="/skyline.svg"
            alt="City Skyline"
            width={1920}
            height={400}
            className="w-full h-auto block invert opacity-20"
            priority
          />
        </div>
      </section>
    </div>
  );
}
