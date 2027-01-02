"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { aprobarReel, rechazarReel, reintentarReel } from "./actions";

const BOTON = "w-full min-h-12 px-4 py-3 rounded-2xl font-bold transition-colors disabled:opacity-50";
const PRINCIPAL = `${BOTON} bg-black text-white hover:bg-red-500`;
const SECUNDARIO = `${BOTON} border-2 border-black hover:bg-black hover:text-white`;

export default function AccionesReel({ id, estado, conVideo }) {
  const router = useRouter();
  const [ocupado, startTransition] = useTransition();
  const [rechazando, setRechazando] = useState(false);
  const [nota, setNota] = useState("");
  const [error, setError] = useState(null);

  const lanzar = (accion) =>
    startTransition(async () => {
      setError(null);
      try {
        const r = await accion();
        if (r.success) setRechazando(false);
        else setError(r.error);
      } catch {
        setError("Se ha perdido la conexión. Recarga para ver el estado actual.");
      }
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="p-4 rounded-2xl border-2 border-red-500 text-sm">
          {error}
        </p>
      )}

      {estado === "PARA_REVISAR" && !rechazando && (
        <>
          <button type="button" disabled={ocupado} onClick={() => lanzar(() => aprobarReel(id))} className={PRINCIPAL}>
            {ocupado ? "Enviando…" : "Aprobar"}
          </button>
          <button type="button" disabled={ocupado} onClick={() => setRechazando(true)} className={SECUNDARIO}>
            Rechazar
          </button>
        </>
      )}

      {estado === "PARA_REVISAR" && rechazando && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lanzar(() => rechazarReel(id, nota));
          }}
          className="flex flex-col gap-3"
        >
          <label className="text-sm font-bold">
            ¿Qué hay que cambiar?
            {/* text-base: con menos de 16 px, el iPhone hace zoom al escribir. */}
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              required
              maxLength={1000}
              rows={4}
              className="mt-2 w-full border-2 border-black rounded-2xl p-3 text-base font-normal outline-none focus:border-red-500"
            />
          </label>
          <button type="submit" disabled={ocupado || !nota.trim()} className={PRINCIPAL}>
            {ocupado ? "Enviando…" : "Rechazar y rehacer"}
          </button>
          <button type="button" disabled={ocupado} onClick={() => setRechazando(false)} className={SECUNDARIO}>
            Cancelar
          </button>
        </form>
      )}

      {estado === "FALLIDO" && (
        <button type="button" disabled={ocupado} onClick={() => lanzar(() => reintentarReel(id))} className={PRINCIPAL}>
          {ocupado ? "Enviando…" : conVideo ? "Volver a revisarlo" : "Reintentar"}
        </button>
      )}
    </div>
  );
}
