"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Send, Loader2 } from "lucide-react";
import PrimaryButton from "@/app/components/PrimaryButton";
import { trackEvent } from "@/app/lib/analytics";
import { leerCampana } from "@/app/lib/campana";

// El formulario de "Hablemos", sacado de ContactClient. Manda los parámetros
// de campaña (utm_*, gclid): quien llega por un anuncio y escribe desde
// Hablemos tiene que constar como lead de Google Ads.
export default function ContactForm({
  dict,
  // La situación la controla ContactClient, que la puede traer ya marcada
  // desde la URL (?situacion=).
  producto = null,
  onProducto,
  onEnviado,
}) {
  const params = useParams();
  const lang = params?.lang || "en";
  const t = dict.contact;
  const f = t.formulario;

  const [status, setStatus] = useState("idle");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    const formData = new FormData(e.target);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      company: formData.get("company"),
      message: formData.get("message"),
      // El API espera un array; aquí solo puede haber una situación.
      interests: producto ? [producto] : [],
      campana: leerCampana(),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setStatus("success");
        trackEvent("contact_form_submit", {
          lang,
          producto: producto ?? "sin indicar",
        });
        onEnviado?.();
      } else setStatus("error");
    } catch (error) {
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
      {/* 1. Qué producto es */}
      <div className="flex flex-col gap-4">
        <p
          id="hablemos-pastillas"
          className="font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase"
        >
          {f.q1}
        </p>
        <div
          role="group"
          aria-labelledby="hablemos-pastillas"
          className="flex flex-wrap gap-3"
        >
          {f.q1_opciones.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={producto === item}
              onClick={() => onProducto?.(item)}
              className={`px-6 py-1 border rounded-full text-xs sm:text-sm md:text-base lg:text-lg font-bold transition-all ${
                producto === item
                  ? "bg-white text-black border-white"
                  : "border-white hover:bg-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Qué no está funcionando */}
      <div className="flex flex-col gap-3">
        <label
          htmlFor="hablemos-message"
          className="font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase"
        >
          {f.q2}
        </label>
        <textarea
          id="hablemos-message"
          name="message"
          required
          rows={4}
          placeholder={f.q2_ayuda}
          className="w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-3xl px-6 py-4 outline-none placeholder:font-normal placeholder:text-gray-500"
        />
      </div>

      {/* 3. Quién eres y cómo te contactamos */}
      <div className="flex flex-col gap-3">
        <label
          htmlFor="hablemos-name"
          className="font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase"
        >
          {f.q3_nombre}
        </label>
        <input
          id="hablemos-name"
          name="name"
          required
          type="text"
          autoComplete="name"
          className="w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-full px-6 py-3 outline-none"
        />
      </div>
      <div className="flex flex-col gap-3">
        <label
          htmlFor="hablemos-company"
          className="font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase"
        >
          {f.q3_empresa}
        </label>
        <input
          id="hablemos-company"
          name="company"
          type="text"
          autoComplete="organization"
          className="w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-full px-6 py-3 outline-none"
        />
      </div>
      <div className="flex flex-col gap-3">
        <label
          htmlFor="hablemos-email"
          className="font-body font-bold text-sm sm:text-base md:text-lg lg:text-xl uppercase"
        >
          {f.q3_email}
        </label>
        <input
          id="hablemos-email"
          name="email"
          required
          type="email"
          autoComplete="email"
          className="w-full bg-[#E5E5E5] text-gray-700 font-bold rounded-full px-6 py-3 outline-none"
        />
      </div>

      <div className="flex justify-center lg:justify-end mt-4">
        <PrimaryButton
          text={status === "loading" ? t.buttons.sending : f.enviar}
          isRed={true}
          icon={status === "loading" ? Loader2 : Send}
          type="submit"
          className={
            status === "loading" ? "opacity-70 pointer-events-none" : ""
          }
        />
      </div>
    </form>
  );
}
