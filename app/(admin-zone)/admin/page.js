"use client";
import { useState, useEffect, useCallback } from "react";
import RichTextEditor from "./components/Editor";
import { savePost, getPostsList, deletePost, cambiarPublicado } from "./actions";
import { configLinkedInPanel, marcarLinkedIn } from "./linkedinActions";
import Image from "next/image";
import Link from "next/link";
import ImageUploader from "./components/ImageUploader";
import MetaFields from "./components/MetaFields";
import { signOut } from "next-auth/react";
import { CATEGORY_IDS, CATEGORY_LABELS } from "@/app/data/BlogCategories";
import PublishWorkflowModal from "./components/PublishWorkflowModal";
import RegenerateModal from "./components/RegenerateModal";
import LinkedInPanel from "./components/LinkedInPanel";
import { CLUSTERS, clusterOfContent } from "@/app/lib/seo/clusters";
import { describirProblemas, problemasDeTraducciones } from "@/app/lib/seo/headTerms";
import { pedirGeneracion } from "./generacionIa";
import { ETIQUETA_REEL } from "@/app/lib/reels/estados";

// Marca de LinkedIn en el listado. SOLO_WEB no lleva marca: es lo normal.
const MARCA_LINKEDIN = {
  PENDIENTE: { texto: "LinkedIn: pendiente de aprobar", clase: "border-amber-400 text-amber-800 bg-amber-50" },
  APROBADO: { texto: "LinkedIn: aprobado", clase: "border-sky-400 text-sky-800 bg-sky-50" },
  PUBLICADO: { texto: "LinkedIn ✓", clase: "border-green-500 text-green-800 bg-green-50" },
};

// Etiqueta corta del cluster en el listado. El cluster no tiene columna: se
// deduce del enlace a la página del cluster en el cuerpo del post.
const ETIQUETA_CLUSTER = {
  C1: "Ideación",
  C2: "Diseño y CX",
  C3: "Desarrollo",
  IA: "IA",
};

export default function AdminPage() {
  const [posts, setPosts] = useState([]);
  const [visibleLimit, setVisibleLimit] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [lastSavedPost, setLastSavedPost] = useState(null);
  const [showRegenerate, setShowRegenerate] = useState(false);
  const [mobileView, setMobileView] = useState("list");
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  // Flujo de aprobación de LinkedIn (LINKEDIN_APPROVAL_FLOW). Apagado por
  // defecto: LinkedIn se publica solo y el panel no enseña nada de LinkedIn.
  const [flujoLinkedIn, setFlujoLinkedIn] = useState(false);
  // Aviso de "Generar post IA" cuando no se genera: duplicado, sin cluster o
  // error ({ error: mensaje }).
  const [avisoGeneracion, setAvisoGeneracion] = useState(null);
  // Tema opcional para "Generar post IA". Vacío: lo elige el generador.
  const [temaIa, setTemaIa] = useState("");
  // Paso de confirmación de "Generar post IA", dentro de la página.
  const [confirmandoGeneracion, setConfirmandoGeneracion] = useState(false);

  const [formData, setFormData] = useState({
    id: null,
    date: new Date().toISOString().slice(0, 16),
    published: false,
    category_id: CATEGORY_IDS[0],
    image: "",
    title_es: "",
    tags_es: "",
    content_es: "",
    title_en: "",
    tags_en: "",
    content_en: "",
    metaTitle_es: "",
    metaDescription_es: "",
    metaTitle_en: "",
    metaDescription_en: "",
  });

  const loadPosts = useCallback(async () => {
    try {
      const res = await getPostsList();
      if (res?.success) {
        // El setState ocurre dentro de una promesa (async),
        // lo cual es seguro para React.
        setPosts(res.posts || []);
      }
    } catch (error) {
      console.error("Error al cargar posts:", error);
    }
  }, []); // Importante: Array vacío para que la función sea estable

  useEffect(() => {
    configLinkedInPanel().then((r) => setFlujoLinkedIn(r?.flujoAprobacion === true));
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      await loadPosts();
    };

    fetchData();

    return () => {
      isMounted = false; // Limpieza para evitar fugas de memoria
    };
  }, [loadPosts]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEdit = (post) => {
    const es = post.translations?.find((t) => t.lang === "es") || {};
    const en = post.translations?.find((t) => t.lang === "en") || {};
    setMobileView("editor");
    setFormData({
      id: post.id,
      date: post.date
        ? new Date(post.date).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
      category_id: post.category,
      published: post.published || false,
      image: post.image || "",
      title_es: es.title || "",
      tags_es: es.tags?.join(", ") || "",
      content_es: es.content || "",
      title_en: en.title || "",
      tags_en: en.tags?.join(", ") || "",
      content_en: en.content || "",
      metaTitle_es: es.metaTitle || "",
      metaDescription_es: es.metaDescription || "",
      metaTitle_en: en.metaTitle || "",
      metaDescription_en: en.metaDescription || "",
    });
  };

  // Un post está "en vivo" si ya existe, está publicado y su fecha ya pasó.
  const isLivePost = (post) =>
    Boolean(post.id) && post.published && new Date(post.date) <= new Date();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await savePost(formData);
    if (result.success) {
      if (isLivePost(formData)) {
        // Corrección de un post ya en vivo: guardamos en el sitio sin pasar
        // por el modal de publicación (que reescribiría la fecha original).
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 3000);
        loadPosts();
      } else {
        setLastSavedPost(result.post);
        setShowModal(true);
        loadPosts();
      }
    }
    setIsSubmitting(false);
  };

  const handleRegenerated = async () => {
    setShowRegenerate(false);
    const currentId = formData.id;
    await loadPosts();
    if (currentId) {
      // Recargar el post desde el listado actualizado para refrescar el formulario
      const refreshed = await getPostsList();
      if (refreshed?.success) {
        const updated = refreshed.posts.find((p) => p.id === currentId);
        if (updated) handleEdit(updated);
      }
    }
  };

  // Interruptor «Publicado»: se guarda al momento y solo cambia ese campo.
  // Despublicar no pasa por el modal de publicación (que reescribiría la fecha).
  const handleTogglePublicado = async () => {
    if (!formData.id) return;
    const nuevo = !formData.published;
    if (
      !nuevo &&
      !window.confirm(
        `¿Despublicar este post?

"${formData.title_es}"

Desaparecerá del blog, del sitemap, de los relacionados y de los enlaces internos automáticos. Su URL dará 404 salvo que tenga una redirección.`,
      )
    )
      return;
    setIsSubmitting(true);
    const result = await cambiarPublicado(formData.id, nuevo);
    if (result?.success) {
      setFormData((p) => ({ ...p, published: result.post.published }));
      await loadPosts();
    } else {
      alert("Error al cambiar el estado de publicación");
    }
    setIsSubmitting(false);
  };

  const handleReject = async () => {
    if (!formData.id) return;
    const confirmed = window.confirm(
      `¿Rechazar y borrar este post?\n\n"${formData.title_es}"\n\nEsta acción no se puede deshacer.`,
    );
    if (!confirmed) return;
    setIsSubmitting(true);
    const result = await deletePost(formData.id);
    if (result?.success) {
      resetForm();
      await loadPosts();
    } else {
      alert("Error al rechazar el post");
    }
    setIsSubmitting(false);
  };

  const handleFinalAction = async (options) => {
    const { shouldPublish, linkedIn, linkedInInicial, scheduleDate } = options;

    const updateData = {
      ...formData,
      id: lastSavedPost.id,
      published: shouldPublish,
      date: scheduleDate,
    };

    const finalResult = await savePost(updateData);

    // La casilla del modal solo marca o desmarca: nunca aprueba. Lo marcado
    // queda «Pendiente de aprobar para LinkedIn» hasta aprobarlo en el panel.
    if (flujoLinkedIn && finalResult?.success && linkedIn !== linkedInInicial) {
      await marcarLinkedIn(lastSavedPost.id, linkedIn);
    }

    setShowModal(false);
    if (!formData.id) resetForm();
    loadPosts();
  };

  // `tema`: el del campo (vacío = lo elige el generador). `evitar`: temas ya
  // descartados con "Elegir otro ángulo". Las dos cosas pasan por la misma
  // comprobación de duplicados y de cluster en el servidor.
  const generarPostIa = async ({ tema = "", evitar = [] } = {}) => {
    setAvisoGeneracion(null);
    setIsGenerating(true);
    try {
      // Con límite de espera y sin alert(): un alert nativo bloquea la
      // página y deja "Generando…" puesto hasta que alguien lo cierra.
      const r = await pedirGeneracion({ tema, evitar });
      if (r.tipo === "aviso") {
        setAvisoGeneracion(r.data);
        return;
      }
      if (r.tipo === "error") {
        setAvisoGeneracion({ error: r.mensaje });
        // Si el servidor pudo terminar, el post nuevo aparece en la lista.
        if (r.puedeHaberseCreado) await loadPosts();
        return;
      }
      const refreshed = await getPostsList();
      if (refreshed?.success) {
        setPosts(refreshed.posts || []);
        const newPost = refreshed.posts.find((p) => p.id === r.data.postId);
        if (newPost) handleEdit(newPost);
      }
      setTemaIa("");
    } catch (error) {
      setAvisoGeneracion({
        error: `El post se generó, pero no se pudo abrir en el editor: ${error.message}. Recarga la página.`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Sin window.confirm(): un diálogo nativo bloquea la página mientras está
  // abierto. La confirmación es un aviso más, en el mismo recuadro.
  const handleGenerateAi = () => {
    if (isGenerating) return;
    setAvisoGeneracion(null);
    setConfirmandoGeneracion(true);
  };

  const confirmarGeneracion = () => {
    setConfirmandoGeneracion(false);
    generarPostIa({ tema: temaIa.trim() });
  };

  // "Ampliar el existente": abre el post parecido en el editor. No genera nada.
  const ampliarExistente = () => {
    const existente = posts.find(
      (p) => p.id === avisoGeneracion?.duplicado?.existente?.id,
    );
    setAvisoGeneracion(null);
    if (existente) handleEdit(existente);
  };

  // "Elegir otro ángulo": vuelve a generar descartando el tema rechazado. Se
  // vacía el campo Tema: si no, se volvería a pedir el mismo tema.
  const elegirOtroAngulo = () => {
    const evitar = [
      ...(avisoGeneracion?.evitar || []),
      avisoGeneracion?.duplicado?.tema ?? avisoGeneracion?.tema,
    ].filter(Boolean);
    setTemaIa("");
    generarPostIa({ evitar });
  };

  const resetForm = () =>
    setFormData({
      id: null,
      date: new Date().toISOString().slice(0, 16),
      published: false,
      category_id: CATEGORY_IDS[0],
      image: "",
      title_es: "",
      tags_es: "",
      content_es: "",
      title_en: "",
      tags_en: "",
      content_en: "",
      metaTitle_es: "",
      metaDescription_es: "",
      metaTitle_en: "",
      metaDescription_en: "",
    });

  const editingLivePost = isLivePost(formData);

  const currentPosts = posts.slice(0, visibleLimit);
  const hasMore = posts.length > visibleLimit;

  const now = new Date();

  // Aviso de términos principales del post abierto, con lo que hay escrito en
  // el formulario (el slug, el guardado). Solo si aún no está en vivo.
  const slugsAbierto = posts.find((p) => p.id === formData.id)?.translations ?? [];
  const avisoTerminosEditor =
    formData.id && !isLivePost(formData)
      ? problemasDeTraducciones(
          ["es", "en"].map((lang) => ({
            lang,
            slug: slugsAbierto.find((t) => t.lang === lang)?.slug,
            title: formData[`title_${lang}`],
            metaTitle: formData[`metaTitle_${lang}`],
            content: formData[`content_${lang}`],
          })),
        )
      : [];

  // Filtramos por estado y fecha
  const scheduledPosts = posts.filter(
    (p) => p.published && new Date(p.date) > now,
  );
  const draftPosts = posts.filter((p) => !p.published);
  const livePosts = posts.filter((p) => p.published && new Date(p.date) <= now);

  const renderPostButton = (post, extraClasses = "") => {
    const isFuture = new Date(post.date) > new Date();
    const publishTime = post.source === "AUTO" ? "07:30" : "17:00";
    const cluster = clusterOfContent(
      post.translations?.find((t) => t.lang === "es")?.content,
      "es",
    );
    // Aviso de términos principales (app/lib/seo/headTerms.js), calculado al
    // vuelo como el cluster. Solo en lo que aún no se ve: los posts ya
    // publicados no se tocan.
    const problemasTerminos = isLivePost(post) ? [] : problemasDeTraducciones(post.translations);
    return (
      <div key={post.id} className="mb-1">
      <button
        onClick={() => handleEdit(post)}
        className={`w-full text-left p-4 rounded-2xl transition-all ${
          formData.id === post.id
            ? "bg-gray-200 text-black"
            : "hover:bg-gray-100"
        } ${extraClasses}`}
      >
        <p
          className={`text-xs font-mono mb-1 ${formData.id === post.id ? "text-gray-700" : "text-gray-500"}`}
        >
          {new Date(post.date).toLocaleDateString()}
          {isFuture && post.published && ` • ${publishTime}`}
          {cluster && (
            <span
              title={CLUSTERS[cluster]?.name.es}
              className="ml-2 inline-block px-1.5 rounded border border-gray-300 text-[10px] font-sans font-bold uppercase text-gray-600"
            >
              {cluster} · {ETIQUETA_CLUSTER[cluster]}
            </span>
          )}
        </p>
        <p className="font-bold text-sm truncate">
          {post.translations?.find((t) => t.lang === "es")?.title ||
            "Sin título"}
        </p>
        {problemasTerminos.length > 0 && (
          <span
            title={describirProblemas(problemasTerminos).join("\n")}
            className="mt-1 mr-1 inline-block px-1.5 rounded border text-[10px] font-bold border-red-400 text-red-800 bg-red-50"
          >
            ⚠ Compite con una página comercial
          </span>
        )}
        {flujoLinkedIn && MARCA_LINKEDIN[post.linkedinEstado] && (
          <span
            className={`mt-1 inline-block px-1.5 rounded border text-[10px] font-bold ${MARCA_LINKEDIN[post.linkedinEstado].clase}`}
          >
            {MARCA_LINKEDIN[post.linkedinEstado].texto}
          </span>
        )}
      </button>
      {/* Fuera del botón: un enlace no puede ir dentro de otro control. */}
      {post.reel && (
        <Link
          href={`/admin/reels/${post.reel.id}`}
          className={`mx-4 mb-2 inline-flex items-center min-h-11 lg:min-h-8 px-3 rounded-xl border text-xs font-bold hover:underline ${ETIQUETA_REEL[post.reel.estado].clase}`}
        >
          Reel: {ETIQUETA_REEL[post.reel.estado].texto} →
        </Link>
      )}
      </div>
    );
  };

  return (
    // CONTENEDOR PRINCIPAL: Altura fija de pantalla y sin scroll
    <main className="h-screen w-full max-w-400 mx-auto  bg-gray-100 overflow-hidden text-black font-sans flex flex-col p-4 md:p-8">
      {showModal && lastSavedPost && (
        <PublishWorkflowModal
          post={lastSavedPost}
          onClose={() => setShowModal(false)}
          onConfirm={handleFinalAction}
          mostrarLinkedIn={flujoLinkedIn}
        />
      )}

      {showRegenerate && formData.id && (
        <RegenerateModal
          postId={formData.id}
          onClose={() => setShowRegenerate(false)}
          onRegenerated={handleRegenerated}
        />
      )}

      {/* SELECTOR DE VISTA EN MÓVIL */}
      <div className="lg:hidden flex-none mb-4 flex gap-2 bg-white p-1 rounded-2xl border border-gray-200">
        <button
          onClick={() => setMobileView("list")}
          className={`flex-1 py-2 text-xs font-black uppercase rounded-xl transition-colors ${
            mobileView === "list"
              ? "bg-black text-white"
              : "text-gray-500 hover:bg-gray-100"
          }`}
        >
          Posts
          {draftPosts.length > 0 && (
            <span className="ml-2 inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[10px] rounded-full bg-red-500 text-white">
              {draftPosts.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setMobileView("editor")}
          className={`flex-1 py-2 text-xs font-black uppercase rounded-xl transition-colors ${
            mobileView === "editor"
              ? "bg-black text-white"
              : "text-gray-500 hover:bg-gray-100"
          }`}
        >
          Editor
        </button>
      </div>

      <div className="w-full flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-4 gap-8 overflow-hidden">
        {/* COLUMNA IZQUIERDA: MENÚ FIJO */}
        <div
          className={`lg:col-span-1 lg:flex flex-col h-full overflow-hidden ${
            mobileView === "list" ? "flex" : "hidden"
          }`}
        >
          {/* LOGO AREA */}
          <div className="flex-none pl-2">
            <Image
              src="/logo.svg"
              alt="Room714 Logo"
              width={120}
              height={40}
              className="object-contain h-auto w-[50%]"
              priority
            />
          </div>
          <div className="font-hand text-xl text-red-500 text-right">
            Admin Zone
          </div>
          <div className="flex flex-col gap-4 flex-none my-4">
            <button
              onClick={() => {
                resetForm();
                setMobileView("editor");
              }}
              className="bg-black text-white px-2 py-4 rounded-2xl hover:bg-red-500 font-bold transition-colors uppercase"
            >
              + nuevo post
            </button>
            <label className="block">
              <span className="sr-only">Tema del post IA (opcional)</span>
              <input
                name="temaIa"
                value={temaIa}
                onChange={(e) => setTemaIa(e.target.value)}
                disabled={isGenerating}
                maxLength={200}
                placeholder="Tema (opcional): vacío, lo elige el generador"
                className="w-full bg-white border-2 border-black rounded-2xl px-4 py-3 text-sm outline-none focus:border-red-500 disabled:opacity-50"
              />
            </label>
            <button
              onClick={handleGenerateAi}
              disabled={isGenerating}
              className="bg-white border-2 border-black text-black px-2 py-4 rounded-2xl hover:bg-black hover:text-white font-bold transition-colors uppercase disabled:opacity-50 disabled:cursor-wait"
            >
              {isGenerating ? "Generando…" : "Generar post IA"}
            </button>
            {confirmandoGeneracion && !isGenerating && (
              <div
                role="alertdialog"
                aria-labelledby="confirmar-ia-titulo"
                aria-describedby="confirmar-ia-detalle"
                className="bg-white border-2 border-black rounded-2xl p-4 text-sm"
              >
                <p id="confirmar-ia-titulo" className="font-bold mb-1">
                  {temaIa.trim()
                    ? `¿Generar un post con IA sobre «${temaIa.trim()}»?`
                    : "¿Generar un post con IA? El tema lo elegirá el generador."}
                </p>
                <p id="confirmar-ia-detalle" className="text-gray-600 text-xs mb-3">
                  Antes de escribirlo se comprueba que no duplique un post
                  existente y que encaje en un cluster. Tarda hasta 5 minutos y
                  consume tokens. Se creará como publicado en la web en la
                  próxima franja de 07:30 (Madrid) y aparecerá en «Próximamente»
                  para que lo valides.
                  {flujoLinkedIn
                    ? " A LinkedIn no sale: quedará pendiente de tu aprobación."
                    : " LinkedIn lo publica solo, si es el elegido de la semana."}
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={confirmarGeneracion}
                    className="bg-black text-white px-2 py-2 rounded-xl hover:bg-red-500 font-bold transition-colors"
                  >
                    Generar
                  </button>
                  <button
                    onClick={() => setConfirmandoGeneracion(false)}
                    className="border-2 border-black px-2 py-2 rounded-xl hover:bg-black hover:text-white font-bold transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
            {avisoGeneracion && (
              <div
                role="alert"
                className="bg-white border-2 border-red-500 rounded-2xl p-4 text-sm"
              >
                {avisoGeneracion.error ? (
                  <>
                    <p className="font-bold mb-1">La generación ha fallado</p>
                    <p className="text-gray-600 text-xs">
                      {avisoGeneracion.error}
                    </p>
                  </>
                ) : avisoGeneracion.duplicado ? (
                  <>
                    <p className="font-bold mb-1">
                      No se ha generado: ya hay un post muy parecido
                    </p>
                    <p className="text-gray-600 mb-2">
                      Tema propuesto: «{avisoGeneracion.duplicado.tema}»
                    </p>
                    <p className="mb-1">
                      {avisoGeneracion.duplicado.existente.url ? (
                        <a
                          href={avisoGeneracion.duplicado.existente.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold underline"
                        >
                          {avisoGeneracion.duplicado.existente.title}
                        </a>
                      ) : (
                        <span className="font-bold">
                          {avisoGeneracion.duplicado.existente.title}
                        </span>
                      )}{" "}
                      <span className="text-gray-500">
                        (
                        {avisoGeneracion.duplicado.existente.estado}
                        )
                      </span>
                    </p>
                    <p className="text-gray-500 text-xs mb-3">
                      {avisoGeneracion.duplicado.motivo}
                    </p>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={ampliarExistente}
                        className="bg-black text-white px-2 py-2 rounded-xl hover:bg-red-500 font-bold transition-colors"
                      >
                        Ampliar el existente
                      </button>
                      <button
                        onClick={elegirOtroAngulo}
                        disabled={isGenerating}
                        className="border-2 border-black px-2 py-2 rounded-xl hover:bg-black hover:text-white font-bold transition-colors disabled:opacity-50"
                      >
                        Elegir otro ángulo
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-bold mb-1">
                      No se ha generado: el tema no encaja en ningún cluster
                    </p>
                    <p className="text-gray-600 text-xs mb-3">
                      {avisoGeneracion.reason}
                    </p>
                    <button
                      onClick={elegirOtroAngulo}
                      disabled={isGenerating}
                      className="w-full border-2 border-black px-2 py-2 rounded-xl hover:bg-black hover:text-white font-bold transition-colors disabled:opacity-50"
                    >
                      Elegir otro ángulo
                    </button>
                  </>
                )}
                <button
                  onClick={() => setAvisoGeneracion(null)}
                  className="mt-2 w-full text-xs text-gray-500 underline"
                >
                  Cerrar
                </button>
              </div>
            )}
            <Link
              href="/admin/candidates"
              className="bg-white border-2 border-black text-black px-2 py-4 rounded-2xl hover:bg-black hover:text-white font-bold transition-colors uppercase text-center"
            >
              CVs recibidos
            </Link>
            <h3 className="font-black pl-4 mt-4 text-xl">Publicaciones</h3>
          </div>

          {/* Listado con scroll interno independiente */}
          <div className="flex-1 min-h-0 bg-white shadow-sm border border-gray-200 rounded-2xl overflow-hidden flex flex-col">
            <div className="overflow-y-auto flex-1 p-2">
              {/* --- GRUPO 1: PROGRAMADOS --- */}
              {currentPosts.filter(
                (p) => p.published && new Date(p.date) > new Date(),
              ).length > 0 && (
                <div className="mb-6">
                  <p className="text-xs font-black text-red-700 pl-2 mb-2 flex items-center">
                    <span className="w-1.5 h-1.5 bg-red-700 rounded-full mr-2 animate-pulse" />
                    Próximamente
                  </p>
                  {currentPosts
                    .filter((p) => p.published && new Date(p.date) > new Date())
                    .map((post) =>
                      renderPostButton(post, "border-l-4 border-red-700"),
                    )}
                </div>
              )}

              {/* --- GRUPO 2: BORRADORES --- */}
              {currentPosts.filter((p) => !p.published).length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-black text-gray-600 pl-2 mb-2">
                    Borradores
                  </p>
                  {currentPosts
                    .filter((p) => !p.published)
                    .map((post) =>
                      renderPostButton(
                        post,
                        "border-l-4 border-gray-300 opacity-70",
                      ),
                    )}
                </div>
              )}

              {/* --- GRUPO 3: PUBLICADOS (HISTORIAL) --- */}
              <div>
                <p className="text-sm font-black text-green-700 pl-2 mb-2">
                  Publicados
                </p>
                {currentPosts
                  .filter((p) => p.published && new Date(p.date) <= new Date())
                  .map((post) =>
                    renderPostButton(post, "border-l-4 border-green-700"),
                  )}
              </div>
            </div>

            {hasMore && (
              <button
                onClick={() => setVisibleLimit((v) => v + 5)}
                className="p-3 text-[10px] font-black uppercase border-t hover:bg-gray-50"
              >
                Cargar más +
              </button>
            )}
          </div>

          <div className="flex-none mt-4">
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full py-3 text-[10px] font-bold uppercase border-2 border-black rounded-xl hover:bg-black hover:text-white transition-all"
            >
              Salir ✕
            </button>
          </div>
        </div>

        {/* COLUMNA DERECHA: FORMULARIO CON SCROLL */}
        <div
          className={`lg:col-span-3 lg:block h-full overflow-y-auto pr-0 lg:pr-2 custom-scrollbar ${
            mobileView === "editor" ? "block" : "hidden"
          }`}
        >
          <div className="bg-white p-4 md:p-8 rounded-3xl shadow-xl border border-gray-200 mb-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {avisoTerminosEditor.length > 0 && (
                <div role="alert" className="bg-red-50 border border-red-300 text-red-900 px-6 py-4 rounded-2xl text-sm">
                  <p className="font-bold">
                    Este post compite con una página comercial por un término principal. Corrígelo antes de publicarlo:
                  </p>
                  <ul className="list-disc pl-5 mt-2">
                    {describirProblemas(avisoTerminosEditor).map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
              )}
              {formData.id && (
                <div className="flex items-center justify-between bg-gray-50 px-6 py-4 rounded-2xl border border-gray-200">
                  <div>
                    <span className="text-lg font-black text-gray-400">Publicado</span>
                    <p className="text-xs text-gray-500">
                      {formData.published
                        ? "Visible en el blog (si su fecha ya ha pasado)."
                        : "Oculto: fuera del blog, del sitemap y de los enlaces internos."}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(formData.published)}
                    aria-label="Publicado"
                    onClick={handleTogglePublicado}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
                      formData.published ? "bg-green-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${
                        formData.published ? "translate-x-7" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              )}

              {/* Sección Categoría e Imagen */}
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Categorías verticales */}
                <div className="space-y-4">
                  <label className="text-lg pl-4 font-black text-gray-400">
                    Categoría
                  </label>
                  <div className="flex flex-col mt-4 gap-2">
                    {" "}
                    {/* Cambiado a flex-col */}
                    {CATEGORY_IDS.map((id) => (
                      <label key={id} className="cursor-pointer w-full">
                        <input
                          type="radio"
                          name="category_id"
                          value={id}
                          checked={formData.category_id === id}
                          onChange={handleChange}
                          className="peer sr-only"
                        />
                        <div className="px-4 py-3 rounded-xl border-2 border-gray-200 bg-white text-sm font-bold transition-all peer-checked:bg-black peer-checked:text-white peer-checked:border-black hover:border-gray-400 text-center md:text-left">
                          {CATEGORY_LABELS[id]?.es || id}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Imagen con tamaño cuadrado reservado */}
                <div className="space-y-4">
                  <label className="text-lg pl-4 font-black text-gray-400">
                    Imagen
                  </label>
                  {/* Contenedor con aspect-ratio fijo */}
                  <div className="w-full aspect-square bg-gray-100 mt-4 rounded-2xl border-2 border-dashed border-gray-200 overflow-hidden relative">
                    <ImageUploader
                      currentImage={formData.image}
                      onUploadSuccess={(url) =>
                        setFormData((p) => ({ ...p, image: url }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Editor de Texto */}
              <div className="space-y-12">
                {/* Castellano */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 opacity-30">
                    <span className="w-full h-px bg-black"></span>
                    <span className="text-sm font-bold">ES</span>
                  </div>
                  <input
                    name="title_es"
                    placeholder="Título en español"
                    className="w-full text-3xl font-bold outline-none placeholder:text-gray-200"
                    value={formData.title_es}
                    onChange={handleChange}
                  />
                  <MetaFields lang="es" formData={formData} onChange={handleChange} />
                  <RichTextEditor
                    content={formData.content_es}
                    onChange={(html) =>
                      setFormData((p) => ({ ...p, content_es: html }))
                    }
                  />
                </div>

                {/* Inglés */}
                <div className="space-y-4 pt-8 border-t border-dashed">
                  <div className="flex items-center gap-2 opacity-30">
                    <span className="w-full h-px bg-black"></span>
                    <span className="text-sm font-bold">EN</span>
                  </div>
                  <input
                    name="title_en"
                    placeholder="English title"
                    className="w-full text-3xl font-bold outline-none placeholder:text-gray-200"
                    value={formData.title_en}
                    onChange={handleChange}
                  />
                  <MetaFields lang="en" formData={formData} onChange={handleChange} />
                  <RichTextEditor
                    content={formData.content_en}
                    onChange={(html) =>
                      setFormData((p) => ({ ...p, content_en: html }))
                    }
                  />
                </div>
              </div>

              {flujoLinkedIn && formData.id && (
                <LinkedInPanel
                  key={formData.id}
                  postId={formData.id}
                  onCambio={loadPosts}
                />
              )}

              {savedNotice && (
                <div className="flex justify-center">
                  <span className="inline-flex items-center gap-2 bg-green-100 text-green-800 font-black text-sm px-4 py-2 rounded-full border border-green-300">
                    Guardado ✓
                  </span>
                </div>
              )}

              <div className="flex flex-col md:flex-row gap-3">
                {formData.id && (
                  <>
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={isSubmitting}
                      className="md:w-1/4 bg-white border-2 border-red-500 text-red-500 font-black py-8 rounded-2xl hover:bg-red-500 hover:text-white transition-all uppercase tracking-[0.2em] disabled:opacity-50"
                    >
                      Rechazar (borrar)
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRegenerate(true)}
                      disabled={isSubmitting}
                      className="md:w-1/4 bg-white border-2 border-sky-500 text-sky-500 font-black py-8 rounded-2xl hover:bg-sky-500 hover:text-white transition-all uppercase tracking-[0.2em] disabled:opacity-50"
                    >
                      Regenerar
                    </button>
                  </>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex-1 text-white font-black py-8 rounded-2xl transition-all uppercase tracking-[0.2em] shadow-2xl disabled:bg-gray-400 ${
                    editingLivePost
                      ? "bg-green-700 hover:bg-green-800"
                      : "bg-black hover:bg-blue-600"
                  }`}
                >
                  {isSubmitting
                    ? "Procesando..."
                    : editingLivePost
                      ? "Guardar cambios"
                      : "Finalizar Publicación"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
