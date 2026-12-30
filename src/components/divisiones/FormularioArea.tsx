"use client";

import { useState, type FormEvent } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { whatsappUrl, type Division } from "@/lib/site";
import { registrarLead } from "@/lib/solicitudes";

/* =========================================================
   FORMULARIO DE SOLICITUD POR ÁREA
   Todas las áreas piden nombre, teléfono, correo, presupuesto
   y un comentario corto. Cada área agrega sus propios campos.
   Al enviar se guarda el lead (panel → Solicitudes) y se abre
   WhatsApp con el número de la división.
   ========================================================= */

type Campo =
  | { tipo: "opciones"; nombre: string; etiqueta: string; opciones: string[] }
  | { tipo: "texto"; nombre: string; etiqueta: string; placeholder: string }
  | { tipo: "fecha"; nombre: string; etiqueta: string };

type ConfigArea = {
  asunto: string; // Se usa en el mensaje: "Hola, quiero ___"
  presupuesto: { etiqueta: string; placeholder: string };
  campos: Campo[];
};

const TIPOS_INMUEBLE = ["Casa", "Departamento", "Terreno", "Comercial", "Industrial"];

const AREAS: Record<string, ConfigArea> = {
  albavera: {
    asunto: "comprar una propiedad",
    presupuesto: { etiqueta: "Presupuesto de compra", placeholder: "Ej. $2,500,000" },
    campos: [
      { tipo: "opciones", nombre: "Tipo de inmueble", etiqueta: "Tipo de inmueble", opciones: TIPOS_INMUEBLE },
      { tipo: "texto", nombre: "Zona de interés", etiqueta: "Zona de interés", placeholder: "Colonia o municipio" },
    ],
  },
  "civ-rentas": {
    asunto: "rentar una propiedad",
    presupuesto: { etiqueta: "Presupuesto de renta", placeholder: "Ej. $12,000 al mes" },
    campos: [
      { tipo: "opciones", nombre: "Tipo de renta", etiqueta: "Tipo de renta", opciones: ["Renta anual", "Renta vacacional"] },
      { tipo: "opciones", nombre: "Tipo de inmueble", etiqueta: "Tipo de inmueble", opciones: TIPOS_INMUEBLE },
      { tipo: "texto", nombre: "Zona de interés", etiqueta: "Zona de interés", placeholder: "Colonia o municipio" },
    ],
  },
  immor: {
    asunto: "cotizar una mudanza",
    presupuesto: { etiqueta: "Presupuesto aproximado", placeholder: "Ej. $8,000" },
    campos: [
      { tipo: "texto", nombre: "Origen", etiqueta: "¿Desde dónde?", placeholder: "Colonia y municipio" },
      { tipo: "texto", nombre: "Destino", etiqueta: "¿Hacia dónde?", placeholder: "Colonia y municipio" },
      { tipo: "fecha", nombre: "Fecha deseada", etiqueta: "Fecha deseada" },
    ],
  },
  "asesoria-proyectos": {
    asunto: "solicitar un servicio de construcción o asesoría",
    presupuesto: { etiqueta: "Presupuesto de la obra", placeholder: "Ej. $300,000" },
    campos: [
      {
        tipo: "opciones",
        nombre: "Servicio",
        etiqueta: "Servicio",
        opciones: ["Construcción", "Remodelación", "Mantenimiento", "Proyecto y planos", "Asesoría jurídica o gestoría"],
      },
      { tipo: "texto", nombre: "Ubicación de la obra", etiqueta: "Ubicación de la obra", placeholder: "Colonia o municipio" },
    ],
  },
  aqmen: {
    asunto: "cotizar un proyecto de AQMEN",
    presupuesto: { etiqueta: "Presupuesto aproximado", placeholder: "Ej. $80,000" },
    campos: [
      { tipo: "opciones", nombre: "Proyecto", etiqueta: "Proyecto", opciones: ["Cocina integral", "Clóset", "Cocina y clóset"] },
      { tipo: "texto", nombre: "Ubicación", etiqueta: "Ubicación", placeholder: "Colonia o municipio" },
    ],
  },
  financiamiento: {
    asunto: "información sobre financiamiento",
    presupuesto: { etiqueta: "Monto que necesitas", placeholder: "Ej. $1,500,000" },
    campos: [
      { tipo: "opciones", nombre: "Destino del crédito", etiqueta: "¿Para qué es?", opciones: ["Comprar", "Construir", "Remodelar"] },
      {
        tipo: "opciones",
        nombre: "Comprobación de ingresos",
        etiqueta: "¿Cómo compruebas ingresos?",
        opciones: ["Recibos de nómina", "Estados de cuenta", "Declaración de impuestos", "Aún no lo sé"],
      },
    ],
  },
};

const MAX_COMENTARIO = 100;

/* Dos tonos: oscuro (el cierre azul de casi todas las divisiones) y claro (tarjeta blanca sobre marfil) */
const TONOS = {
  oscuro: {
    caja: "border-white/15 bg-marino-950/40 shadow-black/20",
    campo:
      "border-white/15 bg-white/[0.07] text-white placeholder:text-white/40 focus:border-arena-300 focus:bg-white/[0.11] focus:ring-arena-300/15 [color-scheme:dark]",
    flecha: "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22white%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')]",
    etiqueta: "text-white/85",
    tenue: "text-white/45",
    aviso: "text-white/70",
    pie: "text-white/50",
    check: "accent-arena-300",
    boton: "boton-dorado",
  },
  claro: {
    caja: "border-marino-950/10 bg-white shadow-marino-950/10",
    campo:
      "border-marino-950/15 bg-marfil/60 text-marino-900 placeholder:text-piedra/70 focus:border-dorado-500 focus:bg-white focus:ring-dorado-500/15",
    flecha: "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23101b2d%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')]",
    etiqueta: "text-marino-900",
    tenue: "text-piedra",
    aviso: "text-piedra",
    pie: "text-piedra",
    check: "accent-marino-900",
    boton: "boton-principal",
  },
};

export function FormularioArea({ division, tono = "oscuro" }: { division: Division; tono?: keyof typeof TONOS }) {
  const t = TONOS[tono];
  const campo = `mt-1.5 w-full min-w-0 rounded-lg border px-3 py-2.5 text-[0.9375rem] sm:mt-2 sm:px-4 sm:py-3 outline-none transition focus:ring-4 ${t.campo}`;
  const flecha = `appearance-none ${t.flecha} bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9 sm:bg-[right_1rem_center] sm:pr-10`;
  const etiqueta = `block text-[0.8125rem] font-semibold ${t.etiqueta}`;
  const [comentario, setComentario] = useState("");
  const [enviado, setEnviado] = useState(false);
  const config = AREAS[division.slug];
  if (!config) return null;

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const v = (k: string) => String(datos.get(k) ?? "").trim();
    if (v("sitio_web")) return setEnviado(true); // Campo trampa: solo un robot lo llena

    const mensaje = [
      `Hola, quiero ${config.asunto} con *${division.nombre}*.`,
      "",
      `• Nombre: ${v("nombre")}`,
      `• Teléfono: ${v("telefono")}`,
      `• Correo: ${v("correo")}`,
      ...config.campos.map((c) => (v(c.nombre) ? `• ${c.nombre}: ${v(c.nombre)}` : "")),
      v("presupuesto") ? `• ${config.presupuesto.etiqueta}: ${v("presupuesto")}` : "",
      comentario.trim() ? `• Comentario: ${comentario.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    // WhatsApp se abre antes de esperar a la base: si no, el navegador bloquea la ventana
    window.open(whatsappUrl(mensaje, division.telefono), "_blank", "noopener");
    setEnviado(true);
    registrarLead({
      formulario: "area",
      area: division.slug,
      nombre: v("nombre"),
      telefono: v("telefono"),
      correo: v("correo"),
      mensaje: comentario.trim(),
      datos: [
        ...config.campos.map((c) => ({ etiqueta: c.nombre, valor: v(c.nombre) })),
        { etiqueta: config.presupuesto.etiqueta, valor: v("presupuesto") },
      ],
    });
  }

  return (
    <form onSubmit={enviar} className={`relative rounded-xl border p-4 shadow-2xl sm:p-8 ${t.caja}`}>
      <label aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        Sitio web
        <input name="sitio_web" tabIndex={-1} autoComplete="off" />
      </label>
      {/* Dos columnas también en celular; ahí items-end alinea los campos aunque una etiqueta ocupe dos renglones */}
      <div className="grid grid-cols-2 items-end gap-3 sm:items-stretch sm:gap-5">
        <label className={`${etiqueta} min-w-0`}>
          Nombre completo *
          <input name="nombre" required autoComplete="name" className={campo} placeholder="Tu nombre" />
        </label>
        <label className={`${etiqueta} min-w-0`}>
          Teléfono *
          <input name="telefono" required type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+ ()-]{10,}" className={campo} placeholder="777 123 4567" />
        </label>
        <label className={`${etiqueta} col-span-2`}>
          Correo electrónico *
          <input name="correo" required type="email" autoComplete="email" className={campo} placeholder="tucorreo@ejemplo.com" />
        </label>

        {config.campos.map((c) => (
          <label key={c.nombre} className={`${etiqueta} min-w-0`}>
            {c.etiqueta}
            {c.tipo === "opciones" ? (
              <select name={c.nombre} defaultValue="" className={`${campo} ${flecha}`}>
                <option value="" className="text-tinta">Selecciona…</option>
                {c.opciones.map((o) => (
                  <option key={o} className="text-tinta">{o}</option>
                ))}
              </select>
            ) : c.tipo === "fecha" ? (
              <input name={c.nombre} type="date" className={campo} />
            ) : (
              <input name={c.nombre} className={campo} placeholder={c.placeholder} />
            )}
          </label>
        ))}

        <label className={`${etiqueta} min-w-0 ${config.campos.length % 2 === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
          {config.presupuesto.etiqueta}
          <input name="presupuesto" inputMode="numeric" className={campo} placeholder={config.presupuesto.placeholder} />
        </label>
      </div>

      <label className={`${etiqueta} mt-3 sm:mt-5`}>
        <span className="flex justify-between gap-3">
          <span>
            Comentario <span className={`font-normal ${t.tenue}`}>(opcional)</span>
          </span>
          <span className={`font-normal ${t.tenue}`} aria-live="polite">
            {comentario.length}/{MAX_COMENTARIO}
          </span>
        </span>
        <textarea
          name="comentario"
          rows={2}
          maxLength={MAX_COMENTARIO}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          className={`${campo} resize-none`}
          placeholder="Algo más que debamos saber"
        />
      </label>

      <label className={`mt-3 flex items-start gap-3 text-[0.8125rem] leading-5 sm:mt-5 ${t.aviso}`}>
        <input type="checkbox" required className={`mt-0.5 size-4 shrink-0 ${t.check}`} />
        Acepto que Grupo Comalba me contacte para dar seguimiento a mi solicitud.
      </label>

      <button
        type="submit"
        className={`boton ${t.boton} mt-4 w-full sm:mt-6`}
      >
        <Send size={17} /> Enviar solicitud
      </button>

      <p className={`mt-3 flex items-center justify-center gap-2 text-center text-xs sm:mt-4 ${t.pie}`} aria-live="polite">
        <ShieldCheck size={14} />
        {enviado ? "¡Listo! Recibimos tu solicitud y se abrió WhatsApp." : "También se abrirá WhatsApp. Tus datos solo se usan para contactarte."}
      </p>
    </form>
  );
}
