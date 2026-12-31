// Paso mensual: convierte los términos de búsqueda reales de Google Ads en
// propuestas de temas para la cola de compra (app/lib/seo/compra.js).
// SOLO LECTURA: lee el informe descargado y los títulos del blog, no escribe
// en ningún sitio. Los pasos completos, en seo/revision-mensual.md.
//
// Uso (desde my-app/), con el informe guardado en seo/datos/ (no se sube a git):
//   node --env-file=.env.local scripts/seo-temas-desde-ads.mjs seo/datos/terminos-2027-01.csv

import fs from "node:fs";
import { PrismaClient } from "@prisma/client";
import { BUSQUEDAS_DE_COMPRA } from "../app/lib/seo/compra.js";
import { BUSQUEDAS_OBJETIVO } from "../app/lib/seo/busquedasObjetivo.js";
import { decodificarInforme, leerInformeAds, proponerTemas } from "../app/lib/seo/terminosAds.js";

const MAX = 20;
const fichero = process.argv[2];
if (!fichero) {
  console.error("Falta el informe: node --env-file=.env.local scripts/seo-temas-desde-ads.mjs <informe.csv>");
  process.exit(1);
}

const terminos = leerInformeAds(decodificarInforme(fs.readFileSync(fichero)));
const prisma = new PrismaClient();
let posts;
try {
  posts = await prisma.postTranslation.findMany({ where: { lang: "es" }, select: { title: true, metaTitle: true, slug: true } });
} finally {
  await prisma.$disconnect();
}

const { propuestas, descartadas } = proponerTemas(terminos, {
  publicados: posts.map((p) => ({ title_es: p.title, metaTitle_es: p.metaTitle, slug_es: p.slug })),
  cola: [...BUSQUEDAS_DE_COMPRA.map((b) => b.busqueda), ...Object.values(BUSQUEDAS_OBJETIVO).flat()],
});

const fila = (t) => `${String(t.conversiones).padStart(5)} ${String(t.clics).padStart(6)} ${String(t.impresiones).padStart(6)}  `;
console.log(`${terminos.length} términos leídos\n\nPROPUESTAS (las ${MAX} primeras)\n conv  clics  impr.  término → página`);
for (const p of propuestas.slice(0, MAX)) console.log(`${fila(p)}${p.termino} → ${p.pagina}`);
if (!propuestas.length) console.log("  (ninguna)");

console.log("\nDESCARTADAS (las 20 con más peso)");
for (const d of descartadas.slice(0, 20)) console.log(`${fila(d)}${d.termino} — ${d.motivo}`);
