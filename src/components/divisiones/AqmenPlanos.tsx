"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MarcaDivision } from "@/components/divisiones/MarcaDivision";
import { WhatsAppIcon } from "@/components/WhatsAppButton";
import { whatsappUrl, type Division } from "@/lib/site";

/* Cada distribución es un plano visto desde arriba: [x, y, ancho, alto] de los muebles */
type Mueble = [number, number, number, number];
type Distribucion = { id: string; nombre: string; texto: string; muebles: Mueble[] };

const LINEAS: Record<"cocinas" | "closets", { nombre: string; singular: string; distribuciones: Distribucion[] }> = {
  cocinas: {
    nombre: "Cocinas integrales",
    singular: "cocina",
    distribuciones: [
      { id: "lineal", nombre: "Lineal", texto: "Todo en una pared. Ideal para departamentos y espacios angostos.", muebles: [[10, 10, 100, 18]] },
      { id: "l", nombre: "En L", texto: "Aprovecha una esquina y deja libre el centro para una mesa.", muebles: [[10, 10, 100, 18], [10, 28, 18, 52]] },
      {
        id: "barra",
        nombre: "Con barra desayunador",
        texto: "Una barra con bancos para desayunar, servir y convivir.",
        muebles: [[10, 10, 100, 18], [30, 50, 60, 12]],
      },
    ],
  },
  closets: {
    nombre: "Clósets y vestidores",
    singular: "clóset",
    distribuciones: [
      { id: "empotrado", nombre: "Empotrado", texto: "Un frente de puertas a muro, sin perder espacio en la recámara.", muebles: [[10, 10, 100, 14]] },
      { id: "vestidor-l", nombre: "Vestidor en L", texto: "Colgado largo y entrepaños en dos muros.", muebles: [[10, 10, 100, 14], [10, 24, 14, 56]] },
      { id: "vestidor-u", nombre: "Vestidor en U", texto: "Un cuarto completo para ropa, calzado y accesorios.", muebles: [[10, 10, 100, 14], [10, 24, 14, 56], [96, 24, 14, 56]] },
    ],
  },
};

function Plano({ muebles, grande = false }: { muebles: Mueble[]; grande?: boolean }) {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" className="h-full w-full">
      {grande && (
        <pattern id="reticula" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth=".4" />
        </pattern>
      )}
      {grande && <rect x="6" y="6" width="108" height="88" fill="url(#reticula)" />}
      {/* Muros con el hueco de la puerta abajo */}
      <path d="M44 94H6V6H114V94H76" fill="none" stroke="currentColor" strokeWidth={grande ? 2.4 : 3.5} strokeLinecap="square" />
      {grande && <path d="M76 94A32 32 0 0 0 44 62" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth=".6" strokeDasharray="2 2" />}
      {muebles.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="1" className="fill-dorado-500/85 transition-all duration-500" stroke="currentColor" strokeWidth={grande ? 0.6 : 1} />
      ))}
    </svg>
  );
}

/* Configurador: el cliente elige la distribución en un plano y la manda tal cual a un asesor */
export function AqmenPlanos({ division }: { division: Division }) {
  const [linea, setLinea] = useState<"cocinas" | "closets">("cocinas");
  const [id, setId] = useState("l");
  const [metros, setMetros] = useState(4);

  const datos = LINEAS[linea];
  const elegida = datos.distribuciones.find((d) => d.id === id) ?? datos.distribuciones[0];

  const cambiarLinea = (l: "cocinas" | "closets") => {
    setLinea(l);
    setId(LINEAS[l].distribuciones[l === "cocinas" ? 1 : 0].id);
    setMetros(l === "cocinas" ? 4 : 3);
  };

  const mensaje = `Hola AQMEN, me interesa ${datos.singular === "cocina" ? "una cocina" : "un clóset"} con distribución ${elegida.nombre.toLowerCase()} de aproximadamente ${metros} metros lineales. ¿Pueden visitarme para medir?`;

  return (
    <section className="bg-marfil pb-12 sm:pb-16 lg:pb-24">
      {/* Portada: la cocina a todo lo ancho y el texto en un panel azul translúcido.
          En celular la foto va en una franja arriba y el panel se monta sobre su orilla inferior. */}
      <div className="relative isolate bg-marino-950 px-6 pb-36 pt-[calc(4.5rem+52vw)] text-white sm:px-10 sm:pb-44 sm:pt-[calc(5.25rem+52vw)] lg:pb-48 lg:pt-[calc(5.25rem+5rem)]">
        <div className="absolute inset-x-0 top-[4.5rem] -z-20 h-[62vw] sm:top-[5.25rem] lg:inset-0 lg:h-auto">
          <Image
            src="/images/aqmen-portada.jpg"
            alt="Cocina con isla de granito, repisas flotantes y alacenas en grafito"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_60%] lg:object-[50%_65%]"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 top-[calc(4.5rem+48vw)] -z-10 border-t border-white/15 bg-marino-950/75 backdrop-blur-md sm:top-[calc(5.25rem+48vw)] lg:inset-y-0 lg:left-0 lg:right-auto lg:w-[calc(50%-2rem)] lg:border-r lg:border-t-0"
        />
        <div className="mx-auto max-w-7xl">
          <div className="max-w-[34rem] lg:max-w-[38rem]">
            <MarcaDivision division={division} className="h-16 w-36 sm:h-20 sm:w-44" />
            <h1 className="fade-up mt-5 text-balance font-display text-4xl font-semibold leading-[1.1] sm:mt-8 sm:text-6xl lg:text-[4rem]">
              Cocinas y clósets hechos a la medida de tu casa.
            </h1>
            <p className="mt-4 max-w-[32rem] text-cuerpo-lg text-white/85 sm:mt-6 lg:text-[1.375rem] lg:leading-relaxed">
              Elige la forma de tu espacio en el plano. Con eso preparamos la visita de medición y tu propuesta de diseño.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
              <a href="#distribucion" className="boton boton-dorado min-h-[52px] px-6 text-base">
                Diseñar mi distribución
              </a>
              <a href="#proyectos" className="boton boton-contorno min-h-[52px] px-6 text-base">
                Ver proyectos
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 -mt-24 px-4 sm:-mt-28 sm:px-10 lg:-mt-32">
      <div className="mx-auto max-w-7xl">
        <div id="distribucion" className="grid scroll-mt-28 grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-[0_30px_60px_-30px_rgb(11_19_34/0.45)] ring-1 ring-marino-950/10 lg:grid-cols-[1.15fr_1fr]">
          {/* Plano grande */}
          <div className="relative border-b border-marino-950/10 p-4 text-marino-900 sm:p-10 lg:border-b-0 lg:border-r">
            <h2 className="font-display text-xl font-semibold sm:text-2xl">Diseña tu distribución</h2>
            <p className="mt-1 text-[0.9375rem] text-piedra">Elige la forma y los metros; lo afinamos en la visita.</p>
            <div className="mx-auto mt-4 aspect-[6/5] max-w-[15rem] sm:mt-6 sm:max-w-xl">
              <Plano muebles={elegida.muebles} grande />
            </div>
            <p className="mt-3 text-center text-sm text-piedra sm:mt-4">
              Vista en planta. {datos.singular === "cocina" ? "Cocina" : "Clóset"} {elegida.nombre.toLowerCase()}, aprox. {metros} m lineales.
            </p>
          </div>

          {/* Opciones */}
          <div className="p-4 sm:p-10">
            <div role="radiogroup" aria-label="Línea de producto" className="grid grid-cols-2 rounded-full bg-marfil p-1 text-sm font-bold">
              {(["cocinas", "closets"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={linea === l}
                  onClick={() => cambiarLinea(l)}
                  className={`rounded-full px-4 py-2.5 transition ${linea === l ? "bg-marino-900 text-white" : "text-marino-900 hover:bg-white"}`}
                >
                  {LINEAS[l].nombre}
                </button>
              ))}
            </div>

            <fieldset className="mt-5 sm:mt-8">
              <legend className="text-sm font-semibold text-marino-900">Distribución</legend>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {datos.distribuciones.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={elegida.id === d.id}
                    onClick={() => setId(d.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center text-xs leading-tight sm:gap-2 sm:p-2.5 font-bold transition ${
                      elegida.id === d.id ? "border-marino-900 bg-marino-900 text-white" : "border-marino-950/15 text-marino-900 hover:border-marino-900"
                    }`}
                  >
                    <span className="block aspect-[6/5] w-full">
                      <Plano muebles={d.muebles} />
                    </span>
                    {d.nombre}
                  </button>
                ))}
              </div>
              <p className="mt-3 min-h-12 text-[0.9375rem] sm:mt-4 leading-6 text-piedra">{elegida.texto}</p>
            </fieldset>

            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-marino-950/15 p-4">
              <span>
                <span className="block text-sm font-semibold text-marino-900">Metros lineales aproximados</span>
                <span className="block text-xs text-piedra">Lo confirmamos en la visita</span>
              </span>
              <span className="flex items-center gap-3">
                <button type="button" aria-label="Quitar un metro" disabled={metros <= 1} onClick={() => setMetros((m) => m - 1)} className="grid size-10 place-items-center rounded-full border border-marino-950/20 text-marino-900 transition hover:border-marino-900 disabled:opacity-30">
                  <Minus size={16} />
                </button>
                <output aria-live="polite" className="w-8 text-center font-hero text-2xl font-semibold text-marino-900">{metros}</output>
                <button type="button" aria-label="Agregar un metro" disabled={metros >= 15} onClick={() => setMetros((m) => m + 1)} className="grid size-10 place-items-center rounded-full border border-marino-950/20 text-marino-900 transition hover:border-marino-900 disabled:opacity-30">
                  <Plus size={16} />
                </button>
              </span>
            </div>

            <a
              href={whatsappUrl(mensaje, division.telefono)}
              target="_blank"
              rel="noreferrer"
              className="boton boton-principal mt-5 w-full sm:mt-8"
            >
              <WhatsAppIcon className="size-[18px]" /> Agendar visita de medición
            </a>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
