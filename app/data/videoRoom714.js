// El vídeo de presentación de Room 714 (entrevista animada, en YouTube como
// vídeo oculto) y los textos de su bloque, el mismo en las cinco páginas que
// lo llevan: la home, Cómo trabajamos y las tres páginas de campaña.
//
// Solo en castellano: por eso van aquí y no en los diccionarios. No se editan
// desde el admin. Clientes siempre anónimos y ninguna cifra de resultados.

const YOUTUBE_ID = "Sg59gY5pROo";

export const VIDEO_ROOM714 = {
  titulo: "Room 714 en tres minutos",
  texto:
    "Sara nos visita en la habitación 714 y nos pregunta qué hacemos, cómo empezamos a trabajar con una empresa y por qué ayuda contar con alguien de fuera.",
  boton: "Reproducir vídeo: Room 714, de la idea a la acción (2 min 52 s)",
  tituloIframe: "Room 714: de la idea a la acción · Estudio de producto digital",
  // Solo en las páginas de campaña, que son las que tienen formulario.
  enlaceRevision: "Pide tu revisión gratuita",

  portada: "/video/room714-entrevista-poster.jpg",
  embedUrl: `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}`,
  uploadDate: "2026-12-31",
  duration: "PT2M52S",
};
