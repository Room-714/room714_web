// La landing «IA en tu empresa» (/es/incorporar-ia-empresa) se retiró el
// 2026-12-22 y redirige con una 301 a /es/automatizacion-de-procesos-con-ia.
// Este script cambia el href de los enlaces que los posts tenían hacia ella
// para que apunten directamente a la página nueva, sin el salto de la 301.
//
// Solo cambia el href: ni el texto del enlace, ni el título, ni las metas, ni
// el resto del cuerpo. Idempotente. En diciembre de 2026 eran 4 posts en
// castellano (orquestación, delegación, business-first y peligro silencioso).
//
// Ejecutar DESPUÉS de desplegar la página nueva (si no, el enlace daría 404).
//
// Uso (desde my-app/):
//   node --env-file=.env.local scripts/seo-enlaces-ia-empresa-a-automatizacion.mjs           (simula, no escribe)
//   node --env-file=.env.local scripts/seo-enlaces-ia-empresa-a-automatizacion.mjs --apply   (escribe)
//
// Con --apply guarda antes una copia del contenido en scripts/backups/. Para
// deshacerlo:
//   node --env-file=.env.local scripts/seo-enlaces-ia-empresa-a-automatizacion.mjs --revertir=scripts/backups/<fichero>.json --apply
//
// Ojo: .env.local apunta a la BD de PRODUCCIÓN.

import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { cambiarHref } from "../app/lib/seo/cambiarHref.mjs";

const DE = "/es/incorporar-ia-empresa";
const A = "/es/automatizacion-de-procesos-con-ia";

const prisma = new PrismaClient();
const APLICAR = process.argv.includes("--apply");
const REVERTIR = process.argv.find((a) => a.startsWith("--revertir="))?.split("=")[1];
const BACKUPS = path.join(process.cwd(), "scripts", "backups");

async function revertir(fichero) {
  const copia = JSON.parse(fs.readFileSync(fichero, "utf8"));
  console.log(`Revertir ${copia.filas.length} traducciones desde ${fichero}${APLICAR ? "" : " (simulación)"}`);
  if (!APLICAR) return;
  await prisma.$transaction(
    copia.filas.map((f) =>
      prisma.postTranslation.update({ where: { slug: f.slug }, data: { content: f.content } }),
    ),
  );
  console.log("Revertido.");
}

async function aplicar() {
  // Todas las traducciones que lo mencionan, publicadas o no.
  const filas = await prisma.postTranslation.findMany({
    where: { content: { contains: "incorporar-ia-empresa" } },
    select: { id: true, slug: true, lang: true, content: true },
  });

  const cambios = [];
  for (const f of filas) {
    const { contenido, cambios: n } = cambiarHref(f.content, { de: DE, a: A });
    if (n === 0) {
      console.log(`AVISO ${f.lang}/${f.slug}: menciona la landing fuera de un href; revisar a mano`);
      continue;
    }
    cambios.push({ f, contenido });
    console.log(`${f.lang}/${f.slug}: ${n} enlace(s) → ${A}`);
  }

  if (!APLICAR) {
    console.log(`\nSimulación: ${cambios.length} traducciones. Relanza con --apply para escribir.`);
    return;
  }
  if (cambios.length === 0) {
    console.log("\nNada que escribir.");
    return;
  }
  fs.mkdirSync(BACKUPS, { recursive: true });
  const copia = path.join(BACKUPS, `seo-enlaces-ia-empresa-a-automatizacion-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(
    copia,
    JSON.stringify(
      { creado: new Date().toISOString(), filas: cambios.map(({ f }) => ({ slug: f.slug, content: f.content })) },
      null,
      1,
    ),
  );
  console.log(`\nCopia de seguridad: ${copia}`);
  // Por id: lo acabamos de leer. El slug es fijo, pero el id es la clave.
  await prisma.$transaction(
    cambios.map(({ f, contenido }) =>
      prisma.postTranslation.update({ where: { id: f.id }, data: { content: contenido } }),
    ),
  );
  console.log("Escrito.");
}

try {
  if (REVERTIR) await revertir(REVERTIR);
  else await aplicar();
} finally {
  await prisma.$disconnect();
}
