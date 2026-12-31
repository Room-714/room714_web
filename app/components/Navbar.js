"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { Menu, X, ChevronDown, House } from "lucide-react";
import PrimaryButton from "@/app/components/PrimaryButton";
import { path } from "@/app/lib/routes.mjs";
import { SERVICIOS } from "@/app/data/servicios";

export default function Navbar({
  dict,
  isDark = false,
  alternatePaths = null,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [serviciosOpen, setServiciosOpen] = useState(false);

  const params = useParams();
  const pathname = usePathname();
  const lang = params?.lang || "en";

  const getLanguagePath = (targetLang) => {
    // Si estamos en un post y tenemos las rutas alternativas, las usamos
    if (alternatePaths && alternatePaths[targetLang]) {
      return alternatePaths[targetLang];
    }

    // Si no, usamos la lógica por defecto de reemplazar el código de idioma
    if (!pathname) return `/${targetLang}`;
    return pathname.replace(`/${lang}`, `/${targetLang}`);
  };

  // Empleo baja al footer: conserva su URL y sigue accesible, pero deja de
  // competir por la atención. Y "Qué hacemos" desaparece: su página repetía
  // el tercer bloque de la portada, así que se eliminó.
  const navLinks = [
    // La portada va con casita. El texto se conserva porque lo necesitan el
    // lector de pantalla y las migas de pan del blog.
    { name: dict.nav.home, href: path("home", lang), Icono: House },
    { name: dict.nav.casos, href: path("casos", lang) },
    { name: dict.nav.nosotros, href: path("comoTrabajamos", lang) },
    { name: dict.nav.ideas, href: path("blog", lang) },
  ];

  // Las páginas de venta solo existen en castellano: en inglés no hay entrada.
  const servicios =
    lang === "es"
      ? SERVICIOS.map((s) => ({ name: s.nombre, href: path(s.clave, "es") }))
      : [];
  const enServicios = servicios.some((s) => s.href === pathname);

  // "Hablemos" va aparte: es el CTA, con el estilo de PrimaryButton.
  const cta = { name: dict.nav.hablemos, href: path("hablemos", lang) };

  const enlaceEscritorio = (link) => {
    const isActive = pathname === link.href;
    return (
      <Link
        key={link.name}
        href={link.href}
        aria-label={link.Icono ? link.name : undefined}
        title={link.Icono ? link.name : undefined}
        className={`t-menu tracking-tight transition-all duration-300 ${
          isActive ? "font-bold text-red-600" : "hover:text-red-500"
        }`}
      >
        {link.Icono ? (
          <link.Icono size={22} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          link.name
        )}
      </Link>
    );
  };

  const enlaceMovil = (link) => {
    const isActive = pathname === link.href;
    return (
      <Link
        key={link.name}
        href={link.href}
        onClick={() => setIsOpen(false)}
        className={`t-menu text-entradilla tracking-wider flex items-center gap-3 ${
          isActive ? "font-bold text-red-600" : ""
        }`}
      >
        {/* En el desplegable móvil la casita va con su texto al
            lado: ahí hay sitio y un icono suelto en una lista de
            palabras se lee peor. */}
        {link.Icono && (
          <link.Icono size={24} strokeWidth={2.5} aria-hidden="true" />
        )}
        {link.name}
      </Link>
    );
  };

  return (
    <header
      className={`relative z-50 flex justify-between items-center px-6 py-6 sm:px-8 sm:py-8 md:px-10 md:py-10 lg:px-16 lg:py-16 transition-all duration-300 ${
        isDark ? "bg-black text-white" : "bg-white text-black"
      }`}
    >
      {/* LOGO */}
      <Link
        href={`/${lang}`}
        className="w-28 h-8 md:w-40 md:h-12 lg:w-60 lg:h-16 relative transition-all duration-300"
      >
        <Image
          src={isDark ? "/logo-dark.svg" : "/logo.svg"}
          alt="room714 logo"
          fill
          className="object-contain object-left"
          priority
        />
      </Link>

      {/* MENÚ DESKTOP + SELECTOR IDIOMA */}
      <div className="hidden lg:flex items-center gap-4 lg:gap-6 xl:gap-10">
        <nav className="flex items-center gap-3 lg:gap-5 xl:gap-8">
          {navLinks.slice(0, 1).map(enlaceEscritorio)}
          {servicios.length > 0 && (
            <div
              className="t-menu relative"
              onKeyDown={(e) => e.key === "Escape" && setServiciosOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServiciosOpen(!serviciosOpen)}
                aria-expanded={serviciosOpen}
                aria-controls="menu-servicios"
                className={`flex items-center gap-1 tracking-tight transition-all duration-300 cursor-pointer ${
                  enServicios ? "font-bold text-red-600" : "hover:text-red-500"
                }`}
              >
                Servicios
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform duration-300 ${serviciosOpen ? "rotate-180" : ""}`}
                />
              </button>
              {serviciosOpen && (
                <div
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setServiciosOpen(false)}
                />
              )}
              {/* Siempre en el HTML, aunque esté cerrado: así Google ve los
                  tres enlaces en todas las páginas. */}
              <div
                id="menu-servicios"
                hidden={!serviciosOpen}
                className="absolute left-0 mt-4 w-max bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50"
              >
                <div className="flex flex-col py-1">
                  {servicios.map((s) => (
                    <Link
                      key={s.href}
                      href={s.href}
                      onClick={() => setServiciosOpen(false)}
                      data-track="cta_click"
                      data-track-placement="menu_servicios"
                      className={`px-4 py-3 transition-colors hover:bg-gray-50 ${
                        pathname === s.href
                          ? "font-bold text-red-600 bg-red-50/50"
                          : "text-gray-600 hover:text-black"
                      }`}
                    >
                      {s.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
          {navLinks.slice(1).map(enlaceEscritorio)}
        </nav>

        {/* CTA: el mismo PrimaryButton que ya usa el resto del sitio */}
        <PrimaryButton
          text={cta.name}
          href={cta.href}
          isRed={true}
          track="cta_click"
          trackPlacement="header"
        />

        {/* Selector de Idioma Desktop */}
        <div className="t-menu relative border-l pl-4 lg:pl-6 xl:pl-8 border-gray-500/30 uppercase">
          {/* Botón que controla el dropdown */}
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-2 hover:text-red-600 transition-colors py-1"
          >
            <span className="font-bold">{lang}</span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-300 ${langOpen ? "rotate-180" : ""}`}
            />
          </button>

          {/* Menú Desplegable */}
          {langOpen && (
            <>
              {/* Cierre al hacer clic fuera */}
              <div
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setLangOpen(false)}
              />

              <div className="absolute right-0 mt-4 w-32 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex flex-col py-1">
                  {["en", "es"].map((l) => (
                    <Link
                      key={l}
                      href={getLanguagePath(l)}
                      onClick={() => setLangOpen(false)}
                      className={`t-legal px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                        lang === l
                          ? "font-bold text-red-600 bg-red-50/50"
                          : "text-gray-600 hover:text-black"
                      }`}
                    >
                      {l === "en" ? "ENGLISH" : "ESPAÑOL"}
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MENÚ MÓVIL: Icono */}
      <button className="lg:hidden p-1" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={32} /> : <Menu size={32} strokeWidth={2.5} />}
      </button>

      {/* MENÚ MÓVIL: Desplegable */}
      {isOpen && (
        <div
          className={`absolute top-full left-0 w-full border-b flex flex-col p-6 gap-6 lg:hidden animate-in slide-in-from-top duration-300 z-50 ${
            isDark ? "bg-black border-gray-800" : "bg-white border-gray-200"
          }`}
        >
          {navLinks.slice(0, 1).map(enlaceMovil)}
          {servicios.length > 0 && (
            <div className="flex flex-col gap-4">
              <p className={`t-menu text-entradilla tracking-wider ${enServicios ? "font-bold text-red-600" : ""}`}>
                Servicios
              </p>
              {servicios.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={() => setIsOpen(false)}
                  data-track="cta_click"
                  data-track-placement="menu_servicios_movil"
                  className={`t-menu pl-4 border-l-2 border-red-500 ${
                    pathname === s.href ? "font-bold text-red-600" : ""
                  }`}
                >
                  {s.name}
                </Link>
              ))}
            </div>
          )}
          {navLinks.slice(1).map(enlaceMovil)}

          {/* CTA también en móvil, donde el header no tiene sitio */}
          <div onClick={() => setIsOpen(false)}>
            <PrimaryButton
              text={cta.name}
              href={cta.href}
              isRed={true}
              track="cta_click"
              trackPlacement="header_movil"
            />
          </div>

          {/* Selector de Idioma Móvil */}
          <div className="t-pequeno font-bold flex items-center gap-6 pt-4 border-t border-gray-500/20 uppercase tracking-widest">
            <Link
              href={getLanguagePath("en")}
              onClick={() => setIsOpen(false)}
              className={lang === "en" ? "text-red-600" : ""}
            >
              EN
            </Link>
            <Link
              href={getLanguagePath("es")}
              onClick={() => setIsOpen(false)}
              className={lang === "es" ? "text-red-600" : ""}
            >
              ES
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
