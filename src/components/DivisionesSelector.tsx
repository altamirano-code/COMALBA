"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { ReactNode } from "react";
import { Landmark, Phone } from "lucide-react";
import { divisiones, formatearTelefono } from "@/lib/site";

/* Cada necesidad lleva a la división que la resuelve (algunas divisiones atienden más de una).
   "foto" es el fondo de la tarjeta y "posicion" su encuadre (por defecto 50% 40%); "alejada" muestra la foto completa arriba, sin recortar sus lados; IMMOR, Financiamiento y ALBANDRA usan fotos provisionales hasta tener unas propias (el camión, por ejemplo). */
const NECESIDADES = [
  { texto: "Buscas un inmueble en venta, o solo requieres asesoría", slug: "albavera", href: "/albavera", foto: "/images/residencia.jpg", detalle: "Busca entre las propiedades en venta o pide opciones a un asesor." },
  { texto: "Distintas opciones en arrendamiento (desde un departamento, hasta una nave industrial)", slug: "civ-rentas", href: "/civ-rentas#anual", foto: "/images/depa2.jpg", detalle: "Rentas anuales para comercio, industria y vivienda." },
  { texto: "Rentar una casa para vacacionar", slug: "civ-rentas", href: "/civ-rentas#vacacional", foto: "/images/depa3.jpg", posicion: "65% 30%", detalle: "Casas y departamentos por noche, fin de semana o temporada." },
  { texto: "¿El banco no te presta?, ¿te gustaría comprar cualquier inmueble con financiamiento?", slug: "financiamiento", href: "/financiamiento", foto: "/images/depa4.jpg", detalle: "Hasta 10 años de plazo, tasa preferencial de 4% anual." },
  { texto: "Una cocina integral o un clóset a la medida", slug: "aqmen", href: "/aqmen", foto: "/images/AQMEN2.jpg", detalle: "Elige la distribución en un plano y agenda tu visita de medición." },
  { texto: "¿Necesitas mudarte, o solo trasladar artículos a otro lado?", slug: "immor", href: "/immor", foto: "/images/IMMOR2.jpg", alejada: true, detalle: "Cotiza tu mudanza o flete en tres pasos." },
  { texto: "Mantenimiento y proyección", slug: "asesoria-proyectos", href: "/asesoria-proyectos", foto: "/images/IMMOR3.jpg", detalle: "Asesoría jurídica, gestoría, mantenimiento y proyectos." },
];

/* Placa pequeña del logo, en la fila de la etiqueta. Financiamiento no tiene logo: se muestra su ícono. */
function PlacaLogo({ division }: { division: (typeof divisiones)[number] }) {
  return (
    <span className="grid h-[52px] w-[80px] shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-[5px]">
      {division.logo ? (
        // El logo llena el área interior de la placa sin salirse, respetando su proporción
        <span className="relative block size-full">
          <Image src={division.logo} alt={division.nombre} fill sizes="80px" className="object-contain" />
        </span>
      ) : (
        <Landmark aria-label={division.nombre} className="size-6 text-marino-900" strokeWidth={1.6} />
      )}
    </span>
  );
}

/* Tarjeta de la opción elegida: foto completa arriba y el texto abajo, sobre un degradado */
function Panel({ i, className = "" }: { i: number; className?: string }) {
  const necesidad = NECESIDADES[i];
  const division = divisiones.find((d) => d.slug === necesidad.slug)!;

  return (
    <div className={`relative isolate flex-col justify-end overflow-hidden rounded-[22px] bg-marino-900 p-6 text-white sm:p-10 lg:rounded-[28px] lg:p-[40px] ${className}`}>
      {/* Fondo: la foto de cada opción se funde con la anterior */}
      {NECESIDADES.map((n, idx) => (
        <div
          key={n.texto}
          className={`absolute -z-20 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
            // "alejada": la foto entera ocupa el ancho de arriba y se desvanece hacia el fondo azul
            n.alejada ? "inset-x-0 top-0 aspect-[4/3] [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]" : "inset-0"
          } ${idx === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
        >
          <Image
            src={n.foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
            style={{ objectPosition: n.posicion ?? "50% 40%" }}
          />
        </div>
      ))}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--color-marino-950)_0%,rgb(11_19_34/0.9)_60%,rgb(11_19_34/0.2)_88%,transparent_100%)] lg:bg-[linear-gradient(to_top,var(--color-marino-950)_0%,rgb(11_19_34/0.9)_50%,rgb(11_19_34/0.25)_80%,transparent_100%)]" />

      {/* El texto entra con un fundido corto al cambiar de opción */}
      <div key={i} className="motion-safe:animate-[fade-up_0.5s_cubic-bezier(0.2,0.7,0.2,1)_both]">
        <div className="flex items-center gap-3.5">
          <PlacaLogo division={division} />
          <p className="text-[0.9375rem] font-semibold text-arena-300 lg:text-[1.125rem]">{division.etiqueta}</p>
        </div>
        <h3 className="mt-4 min-w-0 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.01em] [overflow-wrap:break-word] sm:text-[2.5rem] lg:mt-[18px] lg:text-[3rem]">
          {division.nombre}
        </h3>
        <p className="mt-3 max-w-md text-base leading-relaxed text-white/85 sm:text-lg lg:mt-[14px] lg:text-[1.3125rem]">{necesidad.detalle}</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-[30px]">
          <Link href={necesidad.href} className="boton boton-dorado min-h-[52px] px-6 text-base lg:text-[1.125rem]">
            Ir a {division.nombre}
          </Link>
          {division.telefono && (
            <a href={`tel:+52${division.telefono}`} className="boton boton-contorno min-h-[52px] px-6 text-base lg:text-[1.125rem]">
              <Phone size={18} strokeWidth={1.8} aria-hidden="true" /> {formatearTelefono(division.telefono)}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* Escritorio: lista a la izquierda y panel a la derecha, sin desplazarse dentro de la sección. Celular: el panel se abre bajo la opción elegida.
   La opción cambia solo al hacer clic/tocar o con las flechas del teclado (no al pasar el mouse). */
export function DivisionesSelector({ encabezado }: { encabezado?: ReactNode }) {
  const [i, setI] = useState(0);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const elegidaPorUsuario = useRef(false);

  // En celular, al cerrarse el panel de arriba la lista se recorre: mantener visible la opción elegida
  useEffect(() => {
    if (!elegidaPorUsuario.current || !window.matchMedia("(max-width: 1023px)").matches) return;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    botones.current[i]?.scrollIntoView({ block: "nearest", behavior: reducir ? "auto" : "smooth" });
  }, [i]);

  const elegir = (idx: number, enfocar = false) => {
    elegidaPorUsuario.current = true;
    setI(idx);
    if (enfocar) botones.current[idx]?.focus();
  };

  // Teclado de un grupo de opciones: flechas para moverse, Inicio/Fin para los extremos
  const alPresionarTecla = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const total = NECESIDADES.length;
    const destino =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (idx + 1) % total
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (idx - 1 + total) % total
      : e.key === "Home" ? 0
      : e.key === "End" ? total - 1
      : null;
    if (destino === null) return;
    e.preventDefault();
    elegir(destino, true);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-[56px]">
      <div>
        {encabezado}

        <div role="radiogroup" aria-label="¿Qué necesitas?" className="mt-8 border-t-2 border-marino-900 sm:mt-10">
          {NECESIDADES.map((n, idx) => {
            const activo = idx === i;
            return (
              <div key={n.texto} className="border-b border-marino-950/10 last:border-b-0">
                <button
                  ref={(el) => { botones.current[idx] = el; }}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  tabIndex={activo ? 0 : -1}
                  onClick={() => elegir(idx)}
                  onKeyDown={(e) => alPresionarTecla(e, idx)}
                  className={`my-1 flex w-full scroll-mt-28 items-baseline gap-3.5 rounded-2xl px-3.5 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dorado-600 sm:gap-[22px] sm:px-5 sm:py-4 ${
                    activo ? "bg-marfil text-marino-900" : "cursor-pointer text-marino-900/70 hover:bg-marfil/50 hover:text-marino-900"
                  }`}
                >
                  <span aria-hidden="true" className={`w-[26px] shrink-0 font-display text-base font-medium tabular-nums lg:text-[1.25rem] ${activo ? "text-dorado-600" : "text-piedra"}`}>
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg font-medium leading-snug sm:text-[1.375rem]">{n.texto}</span>
                </button>
                {activo && <Panel i={idx} className="mb-4 flex min-h-[32rem] sm:mb-5 lg:hidden" />}
              </div>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="hidden lg:block">
        <Panel i={i} className="flex h-full" />
      </div>
    </div>
  );
}
