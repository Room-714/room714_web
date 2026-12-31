// Aplica en posts YA PUBLICADOS los cambios preparados en
// seo/compra-2027.data.json: enlaces a las páginas de venta (Software a
// medida, ERP y CRM a medida, Automatización) y mejoras de los posts de coste
// y de medir la experiencia de cliente. Solo las traducciones en castellano.
//
// NO ejecutar con --apply sin una orden expresa de José.
//
// Uso (desde my-app/):
//   node --env-file=.env.local scripts/seo-aplicar-compra-2027.mjs           (simula, no escribe)
//   node --env-file=.env.local scripts/seo-aplicar-compra-2027.mjs --apply   (escribe)
//
// Otro fichero de cambios con el mismo formato, por ejemplo la versión
// reforzada de «cómo medir la experiencia de cliente» (sin aplicar):
//   node --env-file=.env.local scripts/seo-aplicar-compra-2027.mjs --datos=seo/experiencia-cliente-2027.data.json
//
// Con --apply guarda antes una copia en scripts/backups/. Para deshacerlo:
//   node --env-file=.env.local scripts/seo-aplicar-compra-2027.mjs --revertir=scripts/backups/<fichero>.json --apply
//
// Si algún texto ya no coincide (el post se ha editado), no escribe nada.
// Ojo: .env.local apunta a la BD de PRODUCCIÓN.

import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { aplicarCambios } from "../app/lib/seo/cambiosDePosts.mjs";
import { problemasDeTraducciones } from "../app/lib/seo/headTerms.js";

const prisma = new PrismaClient();
const APLICAR = process.argv.includes("--apply");
const REVERTIR = process.argv.find((a) => a.startsWith("--revertir="))?.split("=")[1];
const DATOS = process.argv.find((a) => a.startsWith("--datos="))?.split("=")[1] ?? "seo/compra-2027.data.json";
const BACKUPS = path.join(process.cwd(), "scripts", "backups");

async function revertir(fichero) {
  const { filas } = JSON.parse(fs.readFileSync(fichero, "utf8"));
  console.log(`Revertir ${filas.length} posts desde ${fichero}${APLICAR ? "" : " (simulación)"}`);
  if (!APLICAR) return;
  await prisma.$transaction(
    // Por slug: guardar un post en el panel recrea las traducciones y cambia los ids.
    filas.map(({ slug, ...data }) => prisma.postTranslation.update({ where: { slug }, data })),
  );
  console.log("Revertido.");
}

async function aplicar() {
  const { posts } = JSON.parse(fs.readFileSync(path.resolve(DATOS), "utf8"));
  const filas = await prisma.postTranslation.findMany({
    where: { lang: "es", slug: { in: posts.map((p) => p.slug) } },
    select: { id: true, slug: true, lang: true, title: true, content: true, metaTitle: true, metaDescription: true },
  });

  const cambios = [];
  let fallos = 0;
  for (const p of posts) {
    const f = filas.find((x) => x.slug === p.slug);
    const { data, errores } = f ? aplicarCambios(f, p) : { data: {}, errores: ["no existe en la BD"] };
    // Que el cambio no meta en el post más menciones de un término principal de las permitidas.
    if (f && data.content) {
      const antes = problemasDeTraducciones([f]).map((x) => x.detalle);
      const nuevos = problemasDeTraducciones([{ ...f, ...data }]).filter((x) => !antes.includes(x.detalle));
      errores.push(...nuevos.map((x) => x.detalle));
    }
    console.log(`\n${errores.length ? "✗" : "✓"} ${p.slug}`);
    for (const e of errores) console.log(`   ERROR: ${e}`);
    fallos += errores.length;
    if (errores.length) continue;
    if (!Object.keys(data).length) {
      console.log("   ya aplicado");
      continue;
    }
    for (const campo of ["title", "metaTitle", "metaDescription"])
      if (data[campo]) console.log(`   ${campo}:\n     - ${f[campo]}\n     + ${data[campo]}`);
    for (const t of p.textos) if (data.content) console.log(`   texto:\n     - ${t.buscar}\n     + ${t.poner.replace(/\n+/g, " ")}`);
    cambios.push({ f, data });
  }

  if (fallos) {
    console.log(`\n${fallos} error(es): no se escribe nada. Revisa ${DATOS}.`);
    process.exitCode = 1;
    return;
  }
  if (!APLICAR || cambios.length === 0) {
    console.log(`\n${cambios.length} posts por cambiar.${APLICAR ? "" : " Simulación: no se ha escrito nada."}`);
    return;
  }
  fs.mkdirSync(BACKUPS, { recursive: true });
  const copia = path.join(BACKUPS, `${path.basename(DATOS, ".data.json")}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  const previas = cambios.map(({ f, data }) => ({
    slug: f.slug,
    ...Object.fromEntries(Object.keys(data).map((k) => [k, f[k]])),
  }));
  fs.writeFileSync(copia, JSON.stringify({ creado: new Date().toISOString(), filas: previas }, null, 1));
  console.log(`\nCopia de seguridad: ${copia}`);
  await prisma.$transaction(cambios.map(({ f, data }) => prisma.postTranslation.update({ where: { id: f.id }, data })));
  console.log(`Escrito: ${cambios.length} posts.`);
}

try {
  if (REVERTIR) await revertir(REVERTIR);
  else await aplicar();
} finally {
  await prisma.$disconnect();
}
