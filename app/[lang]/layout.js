import "@/app/globals.css";
import { Fragment } from "react";
import Link from "next/link";
import Script from "next/script";
import Image from "next/image";
import { getDictionary } from "@/app/dictionaries";
import {
  Montserrat,
  Gantari,
  Montserrat_Alternates,
  Mynerve,
} from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import CookieBanner from "@/app/components/CookieBanner";
import ConfigurarCookies from "@/app/components/ConfigurarCookies";
import { ENLACES_PIE } from "@/app/data/enlacesServicios";
import BreadcrumbSchema from "@/app/components/BreadcrumbSchema";
import { SITE_URL } from "@/app/lib/seo/urls";
import { socialMeta } from "@/app/lib/seo/social";
import {
  founderSchema,
  jsonLdGraph,
  organizationSchema,
} from "@/app/lib/seo/schema";
import { INSTAGRAM_COMPANY, LINKEDIN_COMPANY, withUtm } from "@/app/lib/links";
import { path } from "@/app/lib/routes.mjs";
import AnalyticsEvents from "@/app/components/AnalyticsEvents";
import CapturaCampana from "@/app/components/CapturaCampana";
import KitConsultingFooter from "@/app/components/KitConsultingFooter";
import { Analytics } from "@vercel/analytics/next";
import { cookies } from "next/headers";

const fontGantari = Gantari({
  subsets: ["latin"],
  variable: "--font-gantari",
  weight: ["300", "400", "500", "700"],
});

const fontMontserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

const fontAlternates = Montserrat_Alternates({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-montserrat-alternates",
});

const fontMynerve = Mynerve({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-mynerve",
});

// --- CONFIGURACIÓN DE METADATOS DINÁMICOS (SEO) ---
export async function generateMetadata({ params }) {
  const { lang = "en" } = await params;
  const baseUrl = SITE_URL;
  // Los valores por defecto son los de la portada, del mismo diccionario que
  // usa ella: así og:title y twitter:title no se quedan con un mensaje viejo
  // cuando cambia el title.
  const { seo } = (await getDictionary(lang)).home;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      // El default solo lo ven las 404 de dentro del sitio: todas las páginas
      // declaran su propio title (la portada también, en su page.js), y
      // cuando una página llama a notFound() Next descarta sus metadatos y
      // usa estos. Antes era el de la portada, y un post inexistente salía
      // con el title de la home.
      default: lang === "es" ? "Página no encontrada | Room 714" : "Page not found | Room 714",
      template: `%s | Room 714`,
    },
    description: seo.description,
    // Sin `alternates` a propósito: cada página declara su canónica y sus
    // hreflang (la portada también, en su page.js). Lo único que heredaba la
    // del layout eran los 404, que salían con canonical a la portada.
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: "K7UJlm_Q0B9ceNoSoa4Vxk56C16FKSffjUx2SZhLi2o",
    },
    ...socialMeta({
      lang,
      title: seo.title,
      description: seo.description,
      url: `${baseUrl}/${lang}`,
    }),
  };
}

export default async function RootLayout({ children, params }) {
  const { lang = "en" } = await params;
  const dict = await getDictionary(lang);
  const cookieStore = await cookies();
  const hasConsent = cookieStore.get("cookie_consent")?.value === "true";

  // La organización y su fundador van en TODAS las páginas, con @id estables:
  // los artículos y las páginas de caso los referencian por @id en lugar de
  // volver a describirlos.
  const jsonLd = jsonLdGraph(organizationSchema(lang), founderSchema());

  return (
    <html
      lang={lang}
      className={`${fontGantari.variable} ${fontMontserrat.variable} ${fontAlternates.variable} ${fontMynerve.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <BreadcrumbSchema />
        {/* Modo de consentimiento v2, modalidad básica: GTM solo se carga si
            hay consentimiento (más abajo), y antes de cargarlo se le dan a
            Google las cuatro señales. Sin consentimiento no se carga nada,
            así que no hay estado «denegado» que comunicar. */}
        {hasConsent && (
          <script
            dangerouslySetInnerHTML={{
              __html:
                "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}" +
                "gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});" +
                "gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});",
            }}
          />
        )}
      </head>

      {/* Solo cargamos tracking si hay consentimiento explícito */}
      {hasConsent && (
        <>
          <GoogleTagManager gtmId="GTM-M6HTKWS4" />
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "v1w8qfn9bx");
            `}
          </Script>
        </>
      )}

      <body
        // `overflow-x-clip` y no `hidden`: clip corta el desborde horizontal
        // sin romper los `position: sticky` de las tarjetas de la portada,
        // que un ancestro con overflow:hidden desactivaría.
        className="font-body antialiased bg-[#1A1A1A] min-h-screen relative overflow-x-clip"
        suppressHydrationWarning={true}
      >
        {/* CAPA 1: EL VÍDEO (FIJO AL FONDO DE TODO) */}
        <div className="fixed inset-0 w-full h-full -z-10">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          >
            {/* Verifica que esta ruta sea exacta en tu carpeta public */}
            <source src="/videos/background.mp4" type="video/mp4" />
          </video>
          {/* Oscurecemos un poco el vídeo para que no distraiga en los laterales */}
          <div className="absolute inset-0" />
        </div>

        {/* CAPA 2: TU CONTENEDOR CENTRAL (EL QUE TAPA EL VÍDEO) */}
        {/* Importante: Aquí mantenemos el bg-[#1A1A1A] SÓLIDO */}
        <div className="relative z-10 w-full mx-auto max-w-400 min-h-screen shadow-[0_0_100px_rgba(0,0,0,0.1)] bg-[#1A1A1A] overflow-x-clip">
          <main className="relative">{children}</main>

          {/* FOOTER */}
          <footer className="w-full bg-[#1A1A1A] relative z-10 -mt-1">
            {/* BLOQUE PRINCIPAL */}
            <div className="w-full mx-auto flex justify-between items-start py-8 px-6">
              {/* LADO IZQUIERDO: Personaje y frase */}
              <div className="flex flex-col justify-start items-center pl-2 gap-2">
                <span className="font-hand text-center text-base sm:text-lg md:text-xl lg:text-2xl mb-2 text-white">
                  {dict.footer.we_are}
                </span>
                <div className="relative w-40 h-20 sm:w-48 sm:h-24 md:w-64 md:h-32 lg:w-80 lg:h-40">
                  <Image
                    src="/fig-footer.svg"
                    alt="Footer figure"
                    fill
                    sizes="(max-width: 768px) 128px, (max-width: 1024px) 256px, 320px"
                    className="object-contain object-left"
                    priority={false}
                  />
                </div>
              </div>

              {/* LADO DERECHO: Logo y Links */}
              <div className="flex flex-col items-end gap-2 w-auto">
                {/* LOGO */}
                <div className="relative w-30 h-15 sm:w-36 sm:h-18 md:w-48 md:h-24 lg:w-60 lg:h-30 self-end">
                  <Image
                    src="/logo-dark.svg"
                    alt="Room 714 logo"
                    fill
                    className="object-contain object-right"
                  />
                </div>

                {/* SOCIAL LINKS} */}
                <div>
                  <p className="font-hand text-white text-sm sm:text-base md:text-xl lg:text-2xl mb-3">
                    {dict.footer.text_links}
                  </p>
                  <div className="flex items-center justify-end gap-4">
                    {/* LinkedIn */}
                    <Link
                      href={withUtm(LINKEDIN_COMPANY, {
                        campaign: "web",
                        content: "footer",
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-track-placement="footer"
                      className="shrink-0 p-2 bg-white rounded-full hover:opacity-70 transition-opacity"
                    >
                      <Image
                        src="/linkedin.svg"
                        alt="LinkedIn logo"
                        width={30}
                        height={30}
                        className="filter"
                      />
                    </Link>
                    {/* Instagram: SVG en línea para que herede el color
                        (currentColor); dentro de un <img> saldría negro. */}
                    <Link
                      href={withUtm(INSTAGRAM_COMPANY, {
                        campaign: "web",
                        content: "footer",
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={dict.footer.instagram_label}
                      data-track-placement="footer"
                      className="shrink-0 p-2 bg-white rounded-full hover:opacity-70 transition-opacity"
                    >
                      <svg
                        width="30"
                        height="30"
                        viewBox="0 0 36 36"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-[#FF0000]"
                        aria-hidden="true"
                      >
                        <path d="M5.33203 17.9994C5.33203 12.0288 5.33203 9.0421 7.1867 7.18743C9.04136 5.33276 12.0267 5.33276 17.9987 5.33276C23.9694 5.33276 26.956 5.33276 28.8107 7.18743C30.6654 9.0421 30.6654 12.0274 30.6654 17.9994C30.6654 23.9701 30.6654 26.9568 28.8107 28.8114C26.956 30.6661 23.9707 30.6661 17.9987 30.6661C12.028 30.6661 9.04136 30.6661 7.1867 28.8114C5.33203 26.9568 5.33203 23.9714 5.33203 17.9994Z" />
                        <circle cx="18" cy="18" r="5.33" />
                        <path d="M24.672 11.3328H24.66" strokeWidth="2.66667" />
                      </svg>
                    </Link>
                    {/* Blog */}
                    <Link
                      href={path("blog", lang)}
                      className="shrink-0 p-2 bg-white rounded-full hover:opacity-70 transition-opacity"
                    >
                      <Image
                        src="/blog.svg"
                        alt="Blog logo"
                        width={30}
                        height={30}
                        className="filter"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* PÁGINAS DE SERVICIO: solo existen en castellano. Misma fila que
                la de abajo; mb-3 es la separación que esa fila usa entre
                líneas (gap-y-3). */}
            {lang === "es" && (
              <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-3 md:gap-x-6 px-6 text-white text-sm sm:text-base md:text-xl lg:text-2xl font-light mb-3">
                {ENLACES_PIE.map(({ clave, texto }, i) => (
                  <Fragment key={clave}>
                    {i > 0 && <span className="w-px h-5 bg-white" aria-hidden="true" />}
                    <Link
                      href={path(clave, "es")}
                      className="hover:text-red-500 transition-colors duration-300"
                    >
                      {texto}
                    </Link>
                  </Fragment>
                ))}
              </div>
            )}

            {/* LINKS PRIVACY, COOKIES AND TERMS */}
            {/* Diagnóstico y Empleo bajan aquí desde el menú: conservan su
                URL y siguen accesibles, con el mismo estilo que los
                legales. Si no caben en una fila de móvil, flex-wrap los pasa
                a dos. */}
            <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-3 md:gap-x-6 px-6 text-white text-sm sm:text-base md:text-xl lg:text-2xl font-light">
              <Link
                href={path("empleo", lang)}
                className="hover:text-red-500 transition-colors duration-300"
              >
                {dict.nav.careers}
              </Link>
              <span className="w-px h-5 bg-white" aria-hidden="true" />
              <Link
                href={path("privacidad", lang)}
                className="hover:text-red-500 transition-colors duration-300"
              >
                {dict.footer.privacy}
              </Link>
              <span className="w-px h-5 bg-white" aria-hidden="true" />
              <Link
                href={path("terminos", lang)}
                className="hover:text-red-500 transition-colors duration-300"
              >
                {dict.footer.terms}
              </Link>
              <span className="w-px h-5 bg-white" aria-hidden="true" />
              <Link
                href={path("cookies", lang)}
                className="hover:text-red-500 transition-colors duration-300"
              >
                {dict.footer.cookies}
              </Link>
              <span className="w-px h-5 bg-white" aria-hidden="true" />
              <ConfigurarCookies
                texto={dict.footer.cookieSettings}
                className="hover:text-red-500 transition-colors duration-300 cursor-pointer"
              />
            </div>

            {/* KIT CONSULTING: publicidad obligatoria del programa */}
            <KitConsultingFooter dict={dict.footer.kit_consulting} />

            {/* COPYRIGHT */}
            <div className="py-8 text-center text-xs sm:text-sm md:text-base lg:text-lg text-white font-title font-light">
              © {new Date().getFullYear()} {dict.footer.copyright}
            </div>
          </footer>
        </div>
        <CookieBanner dict={dict} lang={lang} />

        {/* Vercel Analytics no usa cookies ni datos personales, así que no va
            detrás del banner; GTM y Clarity sí siguen esperando el
            consentimiento. AnalyticsEvents es el oyente único de clics.
            CapturaCampana guarda utm_* y gclid de la página de entrada, sea
            cual sea (sessionStorage, sin cookies), para que lleguen a
            /api/contact aunque se entre por la landing y se escriba desde
            Hablemos. */}
        <Analytics />
        <AnalyticsEvents />
        <CapturaCampana />
      </body>
    </html>
  );
}
