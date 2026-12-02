import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

let locales = ["en", "es"];

// Ver la redirección de idioma, abajo.
export const MARCAS_DE_REACT = new Set(["/$", "/&", "/%24", "/%26"]);

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get("host") || "";

  // 1. REDIRECCIÓN DE DOMINIO (.es -> .com) CON STATUS 301
  // Forzamos el 301 para que Google valide el cambio de dirección
  if (hostname.includes("room714.es")) {
    // Directo a /es y no a /en: es el dominio español, y mandarlo al inglés
    // contradecía el idioma por defecto de abajo. Se elige el idioma aquí para
    // evitar el segundo salto.
    const destination = `https://www.room714.com/es${pathname}${request.nextUrl.search}`;
    return NextResponse.redirect(destination, { status: 301 });
  }

  // 2. PROTECCIÓN DE ADMIN
  if (pathname.startsWith("/admin")) {
    const session = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!session) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set(
        "callbackUrl",
        `${pathname}${request.nextUrl.search}`,
      );
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 3. EXCLUIR RUTAS DE AUTENTICACIÓN
  if (pathname.startsWith("/auth")) {
    return NextResponse.next();
  }

  // 4. LÓGICA DE IDIOMAS (Para el tráfico que ya está en el .com)
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  if (pathnameHasLocale) return NextResponse.next();

  // Detectar idioma preferido del navegador
  const acceptLanguage = request.headers.get("accept-language") || "";
  const preferred = acceptLanguage
    .split(",")
    .map((part) => {
      const [lang, q] = part.trim().split(";q=");
      return { lang: lang.split("-")[0].toLowerCase(), q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q)
    .find((item) => locales.includes(item.lang));

  // Español por defecto: el mercado es España, así que quien llega sin una
  // preferencia clara en el navegador debe ver el sitio en español.
  const locale = preferred?.lang || "es";
  const url = request.nextUrl.clone();
  // "/$" y "/&" no son páginas: son las marcas de comentario con que React
  // cierra los bloques en streaming (<!--/$-->), que están como cadenas en su
  // bundle y Googlebot rastrea como si fueran enlaces (404 en Search Console,
  // noviembre de 2026). Van a la portada como "/", en un solo salto: una 301 a
  // "/" encadenaría esta misma redirección de idioma.
  url.pathname = MARCAS_DE_REACT.has(pathname) ? `/${locale}` : `/${locale}${pathname}`;

  return NextResponse.redirect(url, { status: 301 });
}

export default proxy;

// Los .pdf y .docx (public/descargas) van sin prefijo de idioma: sin la
// exclusión, /descargas/x.pdf se redirigía a /es/descargas/x.pdf, que es 404.
export const config = {
  matcher: [
    "/((?!api|llms\\.txt|robots\\.txt|sitemap\\.xml|_next/static|_next/image|favicon.ico|.*\\.svg$|.*\\.png$|.*\\.jpg$|.*\\.mp4$|.*\\.webm$|.*\\.ogg$|.*\\.pdf$|.*\\.docx$).*)",
  ],
};
