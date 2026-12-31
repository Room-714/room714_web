import { trackEvent } from "./analytics";

const paginasMedidas = new Set();

/**
 * Mide la reproducción del vídeo de presentación, una sola vez por página
 * aunque se salga y se vuelva a entrar navegando dentro de la web.
 */
export function medirVideoPlay() {
  const pagina = window.location.pathname;
  if (paginasMedidas.has(pagina)) return;
  paginasMedidas.add(pagina);
  trackEvent("video_play", { video: "room714-entrevista", pagina });
}
