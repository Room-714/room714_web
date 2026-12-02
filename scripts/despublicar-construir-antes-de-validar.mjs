// Despublica el post del 26/05/2026 «Construir Antes de Validar…» (ES y EN son
// el mismo Post). Su contenido se fusionó en «Cómo validar una idea de producto
// digital» (PR #116) y sus dos URLs tienen una 301 en
// app/lib/seo/postsRedirigidos.mjs, que no depende de este campo: la
// redirección sigue funcionando con el post despublicado.
//
// Solo cambia Post.published a false. No toca fecha, slugs, contenido ni
// published_sent. Idempotente. Lo mismo se puede hacer con el interruptor
// «Publicado» del editor del panel, una vez desplegado.
//
// Una conexión y como mucho dos consultas: una lectura y, con --apply, una
// escritura.
//
// Uso (desde my-app/):
//   node --env-file=.env.local scripts/despublicar-construir-antes-de-validar.mjs           (simula)
//   node --env-file=.env.local scripts/despublicar-construir-antes-de-validar.mjs --apply   (escribe)
//   ... --apply --revertir   (lo vuelve a publicar)
//
// Ojo: .env.local apunta a la BD de PRODUCCIÓN.

import { PrismaClient } from "@prisma/client";

const SLUG_ES = "construir-antes-de-validar-el-error-de-producto-que-destruye-startups";
const SLUG_EN = "build-before-validating-the-product-mistake-killing-startups";

const url = new URL(process.env.DATABASE_URL);
url.searchParams.set("connection_limit", "1");
const prisma = new PrismaClient({ datasources: { db: { url: url.toString() } } });

const APLICAR = process.argv.includes("--apply");
const VALOR = process.argv.includes("--revertir");

try {
  const t = await prisma.postTranslation.findFirst({
    where: { slug: SLUG_ES, lang: "es" },
    select: {
      post: {
        select: {
          id: true,
          date: true,
          published: true,
          translations: { select: { lang: true, slug: true, title: true } },
        },
      },
    },
  });
  if (!t) throw new Error(`No existe la traducción ES con slug ${SLUG_ES}`);
  const { post } = t;
  const en = post.translations.find((x) => x.lang === "en");
  if (en?.slug !== SLUG_EN) {
    throw new Error(`La traducción EN no es la esperada: ${en?.slug ?? "(ninguna)"}`);
  }

  console.log(`Post ${post.id} · ${post.date.toISOString().slice(0, 10)}`);
  for (const x of post.translations) console.log(`  ${x.lang}: ${x.title} (/${x.lang}/blog/${x.slug})`);
  console.log(`published: ${post.published} → ${VALOR}`);

  if (post.published === VALOR) {
    console.log("Nada que cambiar.");
  } else if (!APLICAR) {
    console.log("Simulación: añade --apply para escribir.");
  } else {
    await prisma.post.update({ where: { id: post.id }, data: { published: VALOR } });
    console.log("Aplicado.");
  }
} finally {
  await prisma.$disconnect();
}
