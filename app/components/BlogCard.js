import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LABELS } from "@/app/data/BlogCategories";

export default function BlogCard({ post, lang = "en", dict }) {
  const currentSlug = post.slug;
  const title = post.title;

  // 1. Extraemos el valor directamente para evitar confusiones de scope
  const dbCategory = post.category; // Ej: "UX"

  // 2. Buscamos la traducción
  // Intentamos: JSON -> Diccionario Estático -> ID en mayúsculas
  const categoryLabel =
    dict?.categories?.[dbCategory] ||
    CATEGORY_LABELS[dbCategory]?.[lang] ||
    dbCategory;

  return (
    <Link href={`/${lang}/blog/${currentSlug}`} className="group h-full">
      <div className="bg-white rounded-[50px] p-5 shadow-sm hover:shadow-xl transition-all duration-500 h-full flex flex-col">
        {/* Contenedor de Imagen */}
        <div className="relative h-72 w-full rounded-[35px] overflow-hidden mb-6">
          <Image
            src={post.image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </div>

        {/* Contenido */}
        <div className="px-2 pb-4 grow">
          <span className="t-pequeno text-red-500">
            {categoryLabel}
          </span>
          <h3 className="t-h4 text-black mt-2 group-hover:text-gray-700 transition-colors">
            {title}
          </h3>

          <p className="t-legal text-gray-400 mt-4">
            {new Date(post.date).toLocaleDateString(
              lang === "es" ? "es-ES" : "en-US",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
              },
            )}
          </p>
        </div>
      </div>
    </Link>
  );
}
