// Enlaces internos al post despublicado «Construir antes de validar…» (26/05/2026).
//
// Ese post se fusionó en «Cómo validar una idea de producto digital» (PR #116)
// y sus dos URLs redirigen con una 301. Los enlaces que otros posts tenían hacia
// él (los puso el enlazado interno automático) siguen funcionando, pero con un
// salto de más. Este script:
// - en los demás posts, los cambia para que apunten directamente al destino;
// - en el propio post de destino, quita el enlace y deja el texto (si no, se
//   enlazaría a sí mismo a través de la 301).
//
// Solo cambia el campo content de las traducciones afectadas. No toca título,
// slug, metadatos, fechas ni el post despublicado. Idempotente.
//
// Una conexión (connection_limit=1) y como mucho dos consultas: una lectura y,
// con --apply, una transacción con las escrituras.
//
// Uso (desde my-app/):
//   node --env-file=.env.local scripts/seo-enlaces-construir-antes-de-validar.mjs           (simula)
//   node --env-file=.env.local scripts/seo-enlaces-construir-antes-de-validar.mjs --apply   (escribe)
//
// Con --apply guarda antes el contenido actual en scripts/backups/. Para deshacerlo:
//   node --env-file=.env.local scripts/seo-enlaces-construir-antes-de-validar.mjs --revertir=scripts/backups/<fichero>.json --apply
//
// Ojo: .env.local apunta a la BD de PRODUCCIÓN. Las páginas de los posts son
// dinámicas: el cambio se ve al momento, sin desplegar.

import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { reescribirEnlaces } from "../app/lib/seo/reescribirEnlaces.mjs";
import { POSTS_REDIRIGIDOS } from "../app/lib/seo/postsRedirigidos.mjs";

const ORIGEN = {
  es: "construir-antes-de-validar-el-error-de-producto-que-destruye-startups",
  en: "build-before-validating-the-product-mistake-killing-startups",
};
// El destino sale de la 301, para que no puedan desincronizarse.
const DESTINO = Object.fromEntries(
  ["es", "en"].map((lang) => {
    const r = POSTS_REDIRIGIDOS.find((p) => p.lang === lang && p.de === ORIGEN[lang]);
    if (!r) throw new Error(`No hay 301 para ${lang}/${ORIGEN[lang]} en postsRedirigidos.mjs`);
    return [lang, r.a];
  }),
);

const url = new URL(process.env.DATABASE_URL);
url.searchParams.set("connection_limit", "1");
const prisma = new PrismaClient({ datasources: { db: { url: url.toString() } } });

const APLICAR = process.argv.includes("--apply");
const REVERTIR = process.argv.find((a) => a.startsWith("--revertir="))?.split("=")[1];
const BACKUPS = path.join(process.cwd(), "scripts", "backups");

async function revertir(fichero) {
  const copia = JSON.parse(fs.readFileSync(fichero, "utf8"));
  console.log(`Revertir ${copia.filas.length} traducciones desde ${fichero}${APLICAR ? "" : " (simulación)"}`);
  if (!APLICAR) return;
  await prisma.$transaction(
    copia.filas.map((f) => prisma.postTranslation.update({ where: { id: f.id }, data: { content: f.content } })),
  );
  console.log("Revertido.");
}

async function aplicar() {
  const filas = await prisma.postTranslation.findMany({
    where: { OR: [{ content: { contains: ORIGEN.es } }, { content: { contains: ORIGEN.en } }] },
    select: { id: true, postId: true, lang: true, slug: true, title: true, content: true },
    orderBy: [{ postId: "asc" }, { lang: "asc" }],
  });

  const idDestino = filas.find((f) => f.slug === DESTINO.es || f.slug === DESTINO.en)?.postId;
  const cambios = [];
  for (const f of filas) {
    // El post despublicado no se toca.
    if (f.slug === ORIGEN.es || f.slug === ORIGEN.en) continue;
    const esDestino = f.slug === DESTINO[f.lang] || (idDestino != null && f.postId === idDestino);
    const r = reescribirEnlaces(f.content, { origen: ORIGEN, destino: DESTINO, esDestino });
    if (!r.cambios.length) continue;
    cambios.push({ fila: f, nuevo: r.contenido, detalle: r.cambios });
  }

  console.log(`Destino ES: /es/blog/${DESTINO.es}\nDestino EN: /en/blog/${DESTINO.en}\n`);
  let total = 0;
  for (const c of cambios) {
    console.log(`Post ${c.fila.postId} · ${c.fila.lang} · ${c.fila.title} (/${c.fila.lang}/blog/${c.fila.slug})`);
    for (const d of c.detalle) {
      console.log(`  ${d.tipo === "quitado" ? "quitar enlace" : "→ destino   "} «${d.texto}»`);
      total += 1;
    }
  }
  console.log(`\n${total} enlaces en ${cambios.length} traducciones.`);

  if (!cambios.length) return console.log("Nada que cambiar.");
  if (!APLICAR) return console.log("Simulación: añade --apply para escribir.");

  fs.mkdirSync(BACKUPS, { recursive: true });
  const fichero = path.join(BACKUPS, `seo-enlaces-validacion-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(
    fichero,
    JSON.stringify({ creado: new Date().toISOString(), filas: cambios.map((c) => ({ id: c.fila.id, content: c.fila.content })) }, null, 2),
  );
  console.log(`Copia: ${fichero}`);

  await prisma.$transaction(
    cambios.map((c) => prisma.postTranslation.update({ where: { id: c.fila.id }, data: { content: c.nuevo } })),
  );
  console.log("Aplicado.");
}

try {
  if (REVERTIR) await revertir(REVERTIR);
  else await aplicar();
} finally {
  await prisma.$disconnect();
}
