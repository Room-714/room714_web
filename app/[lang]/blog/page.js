import { getDictionary } from "@/app/dictionaries";
import { getAllPosts } from "@/app/lib/blog";
import { Fragment } from "react";
import Image from "next/image";
import Navbar from "@/app/components/Navbar";
import BlogClient from "@/app/components/BlogClient";
import { CATEGORY_IDS } from "@/app/data/BlogCategories";
import { SITE_URL, buildAlternates, samePath } from "@/app/lib/seo/urls";
import { CANAL } from "@/app/lib/layout";
import { socialMeta } from "@/app/lib/seo/social";

const baseUrl = SITE_URL;

export async function generateMetadata({ params }) {
  const { lang = "en" } = await params;
  // Posicionamiento: seo/posicionamiento.md. Con el sufijo ya puesto y
  // `absolute`, para que og:title y twitter:title sean idénticos al <title>
  // (la plantilla del layout solo se aplica al <title>).
  const titles = {
    en: "Blog on digital product and customer experience | Room 714",
    es: "Blog de producto digital y experiencia de cliente | Room 714",
  };
  const descriptions = {
    en: "Room 714 articles on ideating, designing and building digital products, with a focus on customer experience. Practical opinion, no hype.",
    es: "Artículos de Room 714 sobre cómo idear, diseñar y desarrollar producto digital con foco en la experiencia de cliente. Opinión práctica, sin humo.",
  };

  return {
    title: { absolute: titles[lang] },
    description: descriptions[lang],
    alternates: buildAlternates(lang, samePath("/blog")),
    ...socialMeta({
      lang,
      title: titles[lang],
      description: descriptions[lang],
      url: `${baseUrl}/${lang}/blog`,
    }),
  };
}

export default async function BlogPage({ params }) {
  const { lang } = await params;
  const dict = await getDictionary(lang);

  const categories = CATEGORY_IDS.map((id) => ({
    id: id,
    name: dict.blog.categories[id],
  }));

  const posts = await getAllPosts(lang);

  return (
    <main className="flex flex-col bg-white">
      <Navbar dict={dict} isDark={false} />

      {/* Header del Blog */}
      <header className={`w-full pt-32 pb-24 ${CANAL} flex flex-col gap-20 overflow-x-clip`}>
        {/* Un solo <h1> para las dos palabras (antes eran dos). Dentro de un
            h1 solo cabe contenido en línea, así que los div pasan a span con
            las mismas clases: los hijos del flex y los absolutos se siguen
            comportando como bloque, y "our" lleva `block` porque ya no es hijo
            directo del flex. La cruz es decorativa (alt vacío) para que el
            encabezado no se lea "nuestro Cross vuestro blog". */}
        <h1 className="t-h1 flex flex-wrap items-center gap-x-4">
          <span className="relative">
            <span className="block text-black">
              {dict.blog.our}
            </span>

            {/* La Cruz con posicionamiento dinámico */}
            <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className={`relative ${dict.blog.headerConfig.crossConfig}`}>
                <Image
                  src="/blog-cross.svg"
                  alt=""
                  width={120}
                  height={150}
                  className="h-auto w-full priority"
                />
              </span>
            </span>

            {/* "your" dinámico */}
            <span
              className={`absolute select-none ${dict.blog.headerConfig.yourPos}`}
            >
              <span className="text-gray-500 -rotate-12 inline-block">
                {dict.blog.your}
              </span>
            </span>
          </span>

          <span className="text-black">
            {dict.blog.blog}
          </span>
        </h1>

        {/* Subtítulo, con el cuadrado de adorno */}
        <div className="flex">
          <div className="relative">
            <h2 className="t-h2 text-black">
              {dict.blog.beyond.split(" ").map((palabra, i, todas) => (
                <Fragment key={palabra}>
                  {i > 0 && " "}
                  {i === (lang === "es" ? 0 : todas.length - 1) ? (
                    <span className="relative inline-block">
                      {palabra}
                      {/* El recuadro a mano, siempre a la medida de su palabra */}
                      <Image
                        src="/blog-square.svg"
                        alt=""
                        width={120}
                        height={150}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[116%] max-w-none h-auto pointer-events-none"
                      />
                    </span>
                  ) : (
                    palabra
                  )}
                </Fragment>
              ))}
            </h2>
          </div>
        </div>
      </header>

      <BlogClient
        posts={posts}
        categories={categories}
        lang={lang}
        dict={dict.blog}
      />

      {/* 1. Contenedor del Skyline: Proporcional y siempre visible */}
      <section className="w-full bg-gray-300">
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
    </main>
  );
}
