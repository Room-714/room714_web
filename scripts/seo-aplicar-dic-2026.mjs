// Aplica los metadatos de la revisión SEO de noviembre de 2026 (tarea 1 de
// docs/seo-diciembre-2026.md). Los datos están en seo/dic-2026.data.json.
//
// Solo cambia metaTitle (el <title> sin " | Room 714") y metaDescription de
// las traducciones de la lista. No toca title (el H1), slug, contenido ni la
// otra traducción del post. Idempotente: una segunda pasada no cambia nada.
//
// Antes de escribir comprueba lo mismo que el generador: metaTitle ≤ 49
// (+ " | Room 714" = 60), metaDescription ≤ 155, ninguna búsqueda reservada a
// una página y que ningún otro post use ya el mismo metaTitle o la misma
// metaDescription. Si algo falla, no escribe nada.
//
// Una conexión (connection_limit=1) y como mucho dos consultas: una lectura y,
// con --apply, una transacción con las escrituras.
//
// Uso (desde my-app/):
//   node --env-file=.env.local scripts/seo-aplicar-dic-2026.mjs           (simula y enseña antes/después)
//   node --env-file=.env.local scripts/seo-aplicar-dic-2026.mjs --apply   (escribe)
//
// Con --apply guarda antes los valores actuales en scripts/backups/. Para deshacerlo:
//   node --env-file=.env.local scripts/seo-aplicar-dic-2026.mjs --revertir=scripts/backups/<fichero>.json --apply
//
// Ojo: .env.local apunta a la BD de PRODUCCIÓN. La página del post es
// dinámica: el cambio se ve al momento, sin desplegar.

import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { RESERVED_QUERIES } from "../app/lib/seo/clusters.js";

// Los mismos límites que META_TITLE_MAX y META_DESCRIPTION_MAX de
// app/lib/ai/generator.js, que no se puede cargar desde Node sin Next. Lo
// vigila app/lib/seo/seoDic2026.test.js.
const META_TITLE_MAX = 49;
const META_DESCRIPTION_MAX = 155;

const url = new URL(process.env.DATABASE_URL);
url.searchParams.set("connection_limit", "1");
const prisma = new PrismaClient({ datasources: { db: { url: url.toString() } } });

const APLICAR = process.argv.includes("--apply");
const REVERTIR = process.argv.find((a) => a.startsWith("--revertir="))?.split("=")[1];
const DATOS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "seo", "dic-2026.data.json"), "utf8"));
const BACKUPS = path.join(process.cwd(), "scripts", "backups");
const largo = (s) => [...String(s ?? "")].length;

async function revertir(fichero) {
  const copia = JSON.parse(fs.readFileSync(fichero, "utf8"));
  console.log(`Revertir ${copia.filas.length} traducciones desde ${fichero}${APLICAR ? "" : " (simulación)"}`);
  if (!APLICAR) return;
  await prisma.$transaction(
    copia.filas.map((f) =>
      prisma.postTranslation.update({
        where: { slug: f.slug },
        data: { metaTitle: f.metaTitle, metaDescription: f.metaDescription },
      }),
    ),
  );
  console.log("Revertido.");
}

async function aplicar() {
  const cambios = DATOS.metadatos;
  const errores = [];

  for (const c of cambios) {
    if (largo(c.metaTitle) > META_TITLE_MAX) errores.push(`${c.slug}: metaTitle de ${largo(c.metaTitle)} > ${META_TITLE_MAX}`);
    if (largo(c.metaDescription) > META_DESCRIPTION_MAX) {
      errores.push(`${c.slug}: metaDescription de ${largo(c.metaDescription)} > ${META_DESCRIPTION_MAX}`);
    }
    for (const q of RESERVED_QUERIES[c.lang] || []) {
      if (c.metaTitle.toLowerCase().includes(q)) errores.push(`${c.slug}: el metaTitle contiene la búsqueda reservada "${q}"`);
    }
  }

  // Una sola lectura: las traducciones a cambiar y cualquier otra que ya use
  // alguno de los textos nuevos.
  const filas = await prisma.postTranslation.findMany({
    where: {
      OR: [
        { slug: { in: cambios.map((c) => c.slug) } },
        { metaTitle: { in: cambios.map((c) => c.metaTitle) } },
        { metaDescription: { in: cambios.map((c) => c.metaDescription) } },
      ],
    },
    select: { slug: true, lang: true, title: true, metaTitle: true, metaDescription: true, postId: true },
  });
  const porSlug = new Map(filas.map((f) => [f.slug, f]));

  const tabla = [];
  const escrituras = [];
  for (const c of cambios) {
    const f = porSlug.get(c.slug);
    if (!f || f.lang !== c.lang) {
      errores.push(`${c.lang} ${c.slug}: no se encuentra`);
      continue;
    }
    for (const otra of filas) {
      if (otra.slug === c.slug) continue;
      if (otra.metaTitle === c.metaTitle) errores.push(`${c.slug}: el metaTitle ya lo usa ${otra.slug}`);
      if (otra.metaDescription === c.metaDescription) errores.push(`${c.slug}: la metaDescription ya la usa ${otra.slug}`);
    }
    tabla.push({
      url: `/${c.lang}/blog/${c.slug}`,
      h1: f.title,
      antes: { title: `${f.metaTitle ?? f.title} | Room 714`, description: f.metaDescription },
      despues: { title: `${c.metaTitle} | Room 714`, description: c.metaDescription },
    });
    if (f.metaTitle !== c.metaTitle || f.metaDescription !== c.metaDescription) escrituras.push({ c, f });
  }

  for (const t of tabla) {
    console.log(`\n${t.url}\n  H1 (no cambia): ${t.h1}`);
    console.log(`  title  antes (${largo(t.antes.title)}): ${t.antes.title}`);
    console.log(`  title  después (${largo(t.despues.title)}): ${t.despues.title}`);
    console.log(`  meta   antes (${largo(t.antes.description)}): ${t.antes.description ?? "(vacía: se usan los primeros 160 caracteres del cuerpo)"}`);
    console.log(`  meta   después (${largo(t.despues.description)}): ${t.despues.description}`);
  }
  errores.forEach((e) => console.log("✗", e));
  console.log(`\n${escrituras.length} traducciones a cambiar · ${errores.length} errores${APLICAR ? "" : " (simulación: no se escribe nada)"}`);
  if (errores.length) {
    process.exitCode = 1;
    return;
  }
  if (!APLICAR || escrituras.length === 0) return;

  fs.mkdirSync(BACKUPS, { recursive: true });
  const copia = path.join(BACKUPS, `seo-dic-2026-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(
    copia,
    JSON.stringify(
      { filas: escrituras.map(({ f }) => ({ slug: f.slug, metaTitle: f.metaTitle, metaDescription: f.metaDescription })) },
      null,
      2,
    ),
  );
  console.log(`Copia: ${path.relative(process.cwd(), copia)}`);
  await prisma.$transaction(
    escrituras.map(({ c }) =>
      prisma.postTranslation.update({
        where: { slug: c.slug },
        data: { metaTitle: c.metaTitle, metaDescription: c.metaDescription },
      }),
    ),
  );
  console.log("Aplicado.");
}

try {
  if (REVERTIR) await revertir(REVERTIR);
  else await aplicar();
} finally {
  await prisma.$disconnect();
}
