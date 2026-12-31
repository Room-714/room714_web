import PrimaryButton from "@/app/components/PrimaryButton";
import { servicio } from "@/app/data/servicios";
import { TARJETA } from "@/app/lib/layout";
import { path } from "@/app/lib/routes.mjs";

/**
 * Cierre de los artículos en castellano: ofrece la revisión gratuita y lleva a
 * la página de venta más afín (paginaAfin, app/lib/enlacesDeVenta.js).
 */
export default function CierreArticulo({ clave }) {
  const s = servicio(clave);
  return (
    <aside className={`${TARJETA} mt-12 p-6 lg:p-10 text-black`}>
      <h2 className="t-h2 mb-4">¿Lo vemos en tu empresa?</h2>
      <p className="t-destacado text-red-500 mb-4">Revisión gratuita de 45 minutos</p>
      <p className="t-texto text-gray-900 mb-8">{s.cierre}</p>
      <PrimaryButton
        text={s.nombre}
        isRed={true}
        href={path(clave, "es")}
        track="cta_click"
        trackPlacement={`blog_cierre_${clave}`}
      />
    </aside>
  );
}
