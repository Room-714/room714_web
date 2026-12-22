import { NextResponse } from "next/server";
import { Resend } from "resend";
import { guardarLead, normalizarCampana } from "@/app/lib/leads/guardar";
import { BUZON_CONTACTO, REMITENTE, escaparHtml } from "@/app/lib/leads/email";
import { ORIGENES } from "@/app/lib/leads/origenes";
import {
  CALCULADORA,
  formatearEuros,
  normalizarCalculadora,
} from "@/app/lib/calculadoraErp";

// Solo los orígenes de hoy: los de la campaña «IA en tu empresa»
// (ORIGENES_HISTORICOS) ya no se aceptan en altas nuevas.
const ORIGENES_VALIDOS = new Set(Object.values(ORIGENES));

// Las páginas con formulario de revisión: lo que añaden al asunto del email
// interno y cómo se llama su campo libre.
const PAGINAS_REVISION = {
  [ORIGENES.erpCrm]: { asunto: "ERP y CRM a medida", campo: "herramienta", etiqueta: "Herramienta principal", calculadora: true },
  [ORIGENES.software]: { asunto: "Software a medida", campo: "herramienta", etiqueta: "Herramienta principal", calculadora: true },
  [ORIGENES.automatizacion]: { asunto: "Automatización con IA", campo: "proceso", etiqueta: "Proceso a automatizar", calculadora: false },
};

const textoCorto = (v, max = 200) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

/** Filas del email para las páginas con formulario de revisión. */
function filasRevision(pagina, respuestas, e) {
  const filas = [`<p><strong>${pagina.etiqueta}:</strong> ${e(respuestas[pagina.campo] || "—")}</p>`];
  if (!pagina.calculadora) return filas.join("");
  const { calculadora } = respuestas;
  if (!calculadora) {
    filas.push("<p><strong>Calculadora:</strong> no la ha usado</p>");
    return filas.join("");
  }
  const { entrada, resultado, supuestos } = calculadora;
  const ajustados = Object.entries(supuestos)
    .filter(([k, v]) => CALCULADORA.supuestos[k].valor !== v)
    .map(([k, v]) => `${CALCULADORA.supuestos[k].etiqueta}: ${v}`);
  filas.push(
    `<p><strong>Calculadora:</strong> ${e(
      `${entrada.personas} personas · ${CALCULADORA.herramientas[entrada.herramientas].etiqueta} · trabajo manual ${CALCULADORA.manual[entrada.manual].etiqueta.toLowerCase()}`,
    )}<br>` +
      `Total ${resultado.anios} años: ${e(formatearEuros(resultado.total))} ` +
      `(licencias ${e(formatearEuros(resultado.licencias))}, partner ${e(formatearEuros(resultado.personalizaciones))}, manual ${e(formatearEuros(resultado.manual))})<br>` +
      `Ahorro mostrado (hasta 80 %): ${e(formatearEuros(resultado.ahorro))}<br>` +
      `Supuestos ajustados: ${e(ajustados.length ? ajustados.join(" · ") : "ninguno")}</p>`,
  );
  return filas.join("");
}

// Logs: una línea al ir bien y otra al fallar, SIN datos personales (ni
// nombre, ni email, ni mensaje): solo el origen y si viene de campaña.
export async function POST(req) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error("[contact] error", { motivo: "RESEND_API_KEY no configurada" });
    return NextResponse.json(
      { error: "Email service misconfigured" },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);

  try {
    const body = await req.json();
    const { name, email, company, message, interests, employees, campana } = body;
    // El origen solo puede ser uno de los conocidos; cualquier otra cosa es
    // el formulario de siempre.
    const origen = ORIGENES_VALIDOS.has(body.origen) ? body.origen : ORIGENES.hablemos;
    const c = normalizarCampana(campana);
    // Páginas de revisión: el campo libre y, si la página tiene calculadora
    // y se usó, el cálculo, que el servidor recalcula en lugar de fiarse del
    // navegador.
    const pagina = PAGINAS_REVISION[origen] ?? null;
    const respuestas = pagina
      ? {
          [pagina.campo]: textoCorto(body[pagina.campo]),
          ...(pagina.calculadora
            ? { calculadora: normalizarCalculadora(body.calculadora) }
            : {}),
        }
      : null;

    // Formateamos los intereses para evitar errores si el array está vacío
    const formattedInterests =
      Array.isArray(interests) && interests.length > 0
        ? interests.join(", ")
        : "No interests selected";

    // Se guarda antes de enviar: si el email falla, el contacto queda.
    // guardarLead nunca lanza.
    await guardarLead({
      origen,
      email,
      nombre: name,
      empresa: company,
      mensaje: message,
      situacion: Array.isArray(interests) ? interests.join(", ") : null,
      empleados: employees,
      respuestas: respuestas ?? undefined,
      campana: c,
    });

    const e = escaparHtml;
    const filaCampana = Object.keys(c).length
      ? `<p><strong>Campaign:</strong> ${e(Object.entries(c).map(([k, v]) => `${k}=${v}`).join(" · "))}</p>`
      : "";

    const { data, error } = await resend.emails.send({
      from: REMITENTE,
      to: [BUZON_CONTACTO],
      // replyTo (no reply_to: el SDK de Resend descarta la forma con guion
      // bajo) permite que al darle a "Responder" le escribas al cliente.
      replyTo: email,
      subject: pagina
        ? `New Project Inquiry from ${name} · ${pagina.asunto}`
        : `New Project Inquiry from ${name}`,
      html: `
        <div style="font-family: sans-serif; color: #333; max-width: 600px;">
          <h2 style="border-bottom: 1px solid #eee; padding-bottom: 10px;">New Contact Form Submission</h2>
          <p><strong>Source:</strong> ${e(origen)}</p>
          <p><strong>Name:</strong> ${e(name)}</p>
          <p><strong>Email:</strong> ${e(email)}</p>
          <p><strong>Company:</strong> ${e(company || "—")}</p>
          ${pagina ? `<p><strong>Employees:</strong> ${e(employees || "—")}</p>` : `<p><strong>Situation:</strong> ${e(formattedInterests)}</p>`}
          ${pagina ? filasRevision(pagina, respuestas, e) : ""}
          ${filaCampana}
          <p style="margin-top: 20px;"><strong>Message:</strong></p>
          <!-- pre-wrap respeta los saltos de línea del mensaje: el texto va
               pegado a las etiquetas para que no herede la sangría de aquí. -->
          <div style="background: #f9f9f9; padding: 20px; border-radius: 12px; border: 1px solid #eee; line-height: 1.6; white-space: pre-wrap;">${e(String(message ?? "").trim())}</div>
          <footer style="margin-top: 30px; font-size: 12px; color: #999;">
            This email was sent from the Room 714 contact form.
          </footer>
        </div>
      `,
    });

    if (error) {
      console.error("[contact] error", {
        motivo: "Resend",
        origen,
        name: error?.name ?? null,
        statusCode: error?.statusCode ?? null,
      });
      return NextResponse.json({ error }, { status: 500 });
    }

    console.log("[contact] ok", {
      origen,
      tieneGclid: Boolean(c?.gclid),
      utm_source: c?.utm_source ?? null,
    });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("[contact] error", { motivo: "excepción", name: error?.name ?? null });
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
