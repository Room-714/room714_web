import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getRecentPosts } from "@/app/lib/ai/topicRotation";
import { getCrossSourceTrending } from "@/app/lib/sources/aggregator";
import { generatePostFromIdea } from "@/app/lib/ai/generator";
import {
  fetchAndStoreCoverImage,
  fallbackQueryForCategory,
} from "@/app/lib/sources/unsplash";
import { isAuthorizedAdmin } from "@/app/lib/auth";
import { slugify } from "@/app/lib/slug";

export const maxDuration = 300;

async function ensureUniqueSlug(slug, excludePostId) {
  let candidate = slug;
  let i = 2;
  while (true) {
    const existing = await prisma.postTranslation.findUnique({
      where: { slug: candidate },
    });
    if (!existing || existing.postId === excludePostId) return candidate;
    candidate = `${slug}-${i}`;
    i += 1;
    if (i > 50) throw new Error(`No se pudo generar slug único para ${slug}`);
  }
}

export async function POST(request) {
  if (!(await isAuthorizedAdmin(request))) {
    return new Response("No autorizado", { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const postId = Number(body.postId);
  const chosenIdea = body.chosenIdea;

  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: "postId inválido" }, { status: 400 });
  }
  if (!chosenIdea?.title || !chosenIdea?.hook) {
    return NextResponse.json(
      { error: "chosenIdea inválido (faltan title o hook)" },
      { status: 400 },
    );
  }

  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { translations: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post no encontrado" }, { status: 404 });
    }

    const [trending, recentPosts] = await Promise.all([
      getCrossSourceTrending(post.category),
      getRecentPosts(10),
    ]);

    const draft = await generatePostFromIdea({
      category: post.category,
      chosenIdea,
      trending,
      recentPosts,
      slugsPropios: {
        es: post.translations.find((t) => t.lang === "es")?.slug,
        en: post.translations.find((t) => t.lang === "en")?.slug,
      },
    });

    const datePrefix = new Date().toISOString().split("T")[0];
    const cover = await fetchAndStoreCoverImage(draft.image_query, datePrefix, {
      fallbackQuery: fallbackQueryForCategory(post.category),
    });

    // Si el post ya está publicado, conservamos su slug para no romper la URL
    // (enlaces compartidos, indexación en Google, LinkedIn). Solo los
    // borradores generan un slug nuevo a partir del título regenerado.
    const existingEs = post.translations.find((t) => t.lang === "es");
    const existingEn = post.translations.find((t) => t.lang === "en");

    const slugEs =
      post.published && existingEs?.slug
        ? existingEs.slug
        : await ensureUniqueSlug(
            slugify(draft.slug_es || draft.title_es),
            postId,
          );
    const slugEn =
      post.published && existingEn?.slug
        ? existingEn.slug
        : await ensureUniqueSlug(
            slugify(draft.slug_en || draft.title_en),
            postId,
          );

    // Si sigue incumpliendo los términos principales tras regenerar
    // (generator.js), un post que aún no se ve queda como borrador. Uno que ya
    // está en el blog no se despublica: los avisos vuelven en `seo`.
    const enVivo = post.published && new Date(post.date) <= new Date();
    const aBorrador = Boolean(draft.seo?.borrador) && !enVivo;

    const updated = await prisma.post.update({
      where: { id: postId },
      data: {
        image: cover.url,
        ...(aBorrador ? { published: false } : {}),
        translations: {
          deleteMany: {},
          create: [
            {
              lang: "es",
              slug: slugEs,
              title: draft.title_es,
              tags: draft.tags_es,
              content: draft.content_es,
              metaDescription: draft.meta_description_es,

              metaTitle: draft.meta_title_es,
              linkedinPost: draft.linkedin_post_es,
              linkedinHashtags: draft.linkedin_hashtags_es,
            },
            {
              lang: "en",
              slug: slugEn,
              title: draft.title_en,
              tags: draft.tags_en,
              content: draft.content_en,
              metaDescription: draft.meta_description_en,

              metaTitle: draft.meta_title_en,
              linkedinPost: draft.linkedin_post_en,
              linkedinHashtags: draft.linkedin_hashtags_en,
            },
          ],
        },
      },
      include: { translations: true },
    });

    const translationEs = updated.translations.find((t) => t.lang === "es");

    return NextResponse.json({
      postId: updated.id,
      category: updated.category,
      title_es: translationEs.title,
      slug_es: translationEs.slug,
      image: cover.url,
      imageAttribution: cover.attribution,
      usage: draft.usage,
      // Cluster, búsqueda objetivo y avisos de las reglas de posicionamiento
      // (seo/posicionamiento.md), para la revisión manual.
      seo: draft.seo,
      published: updated.published,
    });
  } catch (error) {
    console.error("Error en regenerate-from-idea:", error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }
}
