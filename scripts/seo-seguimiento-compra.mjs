// Revisión mensual: apariciones, posición y clics en Google de las búsquedas
// de compra (app/lib/seo/seguimiento.js), solo en páginas en español que no
// son del blog, comparadas con el mes anterior. SOLO LECTURA en Search
// Console; guarda el resultado en seo/datos/ (no se sube a git).
//
// Uso (desde my-app/), a partir del día 4, cuando el mes ya está completo:
//   node --env-file=.env.local scripts/seo-seguimiento-compra.mjs                 (último mes completo)
//   node --env-file=.env.local scripts/seo-seguimiento-compra.mjs --mes=2027-01

import fs from "node:fs";
import path from "node:path";
import { getAccessToken } from "../app/lib/seo/googleAuth.js";
import { consulta, mesAnterior, resumir } from "../app/lib/seo/seguimiento.js";

const PROPIEDAD = encodeURIComponent("sc-domain:room714.com");
const mes =
  process.argv.find((a) => a.startsWith("--mes="))?.split("=")[1] ?? mesAnterior(new Date().toISOString().slice(0, 7));

const token = await getAccessToken("https://www.googleapis.com/auth/webmasters.readonly");
async function datosDe(m) {
  const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${PROPIEDAD}/searchAnalytics/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(consulta(m)),
  });
  if (!res.ok) throw new Error(`Search Console ${res.status}: ${await res.text()}`);
  return resumir((await res.json()).rows ?? []);
}

const previo = mesAnterior(mes);
const [actual, anterior] = await Promise.all([datosDe(mes), datosDe(previo)]);

const pos = (p) => (p === null ? "—" : p.toFixed(1));
const cambio = (a, b) => `${a} (${b})`;
console.log(`${mes} (entre paréntesis, ${previo}) · páginas en español, sin el blog\n`);
console.log(`${"búsqueda".padEnd(38)}${"apariciones".padStart(14)}${"posición".padStart(16)}${"clics".padStart(10)}  página que sale`);
actual.forEach((f, i) => {
  const a = anterior[i];
  console.log(
    f.busqueda.padEnd(38) +
      cambio(f.apariciones, a.apariciones).padStart(14) +
      cambio(pos(f.posicion), pos(a.posicion)).padStart(16) +
      cambio(f.clics, a.clics).padStart(10) +
      `  ${f.paginaQueSale ?? "—"}${f.otraPagina ? `  ⚠ debería ser ${f.pagina}` : ""}`,
  );
});
const suma = (filas, k) => filas.reduce((s, f) => s + f[k], 0);
console.log(
  `\nTotal: ${cambio(suma(actual, "apariciones"), suma(anterior, "apariciones"))} apariciones, ${cambio(suma(actual, "clics"), suma(anterior, "clics"))} clics`,
);

const carpeta = path.join(process.cwd(), "seo", "datos");
fs.mkdirSync(carpeta, { recursive: true });
const csv = [
  "mes,busqueda,apariciones,posicion,clics,pagina_que_sale,pagina_asignada",
  ...actual.map((f) =>
    [mes, f.busqueda, f.apariciones, f.posicion?.toFixed(1) ?? "", f.clics, f.paginaQueSale ?? "", f.pagina].join(","),
  ),
].join("\n");
const salida = path.join(carpeta, `seguimiento-${mes}.csv`);
fs.writeFileSync(salida, `${csv}\n`);
console.log(`Guardado en ${salida}`);
