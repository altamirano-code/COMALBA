"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { Hammer, Home, PaintRoller } from "lucide-react";
import { MarcaDivision } from "@/components/divisiones/MarcaDivision";
import { WhatsAppIcon } from "@/components/WhatsAppButton";
import { whatsappUrl, type Division } from "@/lib/site";

/* Valores del "Simulador Alianzas" (Excel, hoja ALIANZAS) */
const TASA_ANUAL = 0.04; // Tasa anual fija
const PLAZO_ANIOS = 10; // Plazo fijo: no se modifica
const APERTURA = 0.02; // Comisión por apertura
const FACTOR_MENSUALIDAD = 10_101.78 / 1_000_000; // =G7*10101.78/1000000
const FACTOR_ADELANTADA = 7_179.56 / 1_000_000; // =G7*7179.56/1000000
const PRECIO_MIN = 200_000;
const PRECIO_MAX = 5_000_000;

const PROPOSITOS = [
  { id: "Compra", verbo: "comprar", texto: "Casa, departamento o terreno", precio: "Precio del inmueble", Icono: Home },
  { id: "Construye", verbo: "construir", texto: "En tu propio terreno", precio: "Costo de la construcción", Icono: Hammer },
  { id: "Remodela", verbo: "remodelar", texto: "Amplía o renueva tu inmueble", precio: "Costo de la remodelación", Icono: PaintRoller },
];

const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });
const limitar = (n: number) => Math.min(PRECIO_MAX, Math.max(PRECIO_MIN, n));

const porcentaje = (n: number) => `${(n * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })}%`;

export function CalculadoraFinanciamiento({ division }: { division: Division }) {
  const [proposito, setProposito] = useState(PROPOSITOS[0]);
  const [precio, setPrecio] = useState(1_500_000);
  const [editando, setEditando] = useState<string | null>(null); // texto mientras se escribe el precio
  const idPrecio = useId();

  // Misma lógica que el Excel: capital = valor / 3, financiado = valor - capital,
  // mensualidades = valor × factor por millón.
  const capital = precio / 3;
  const financiado = precio - capital;
  const pago = precio * FACTOR_MENSUALIDAD;
  const pagoAdelantado = precio * FACTOR_ADELANTADA;

  const mensaje = `Hola, quiero información de financiamiento para ${proposito.verbo}: ${proposito.precio.toLowerCase()} de ${pesos.format(precio)}, capital requerido de ${pesos.format(capital)}, monto a financiar de ${pesos.format(financiado)} a ${PLAZO_ANIOS} años (mensualidad estimada de ${pesos.format(pago)} o ${pesos.format(pagoAdelantado)} adelantada).`;

  return (
    <>
      {/* Portada: la casa a todo lo ancho. El texto va sobre un velo azul a la izquierda y la fachada queda limpia a la derecha.
          En celular la foto es una franja arriba que se funde con el azul. */}
      <section className="relative isolate bg-marino-950 px-6 pb-24 pt-[calc(4.5rem+66vw)] text-white sm:px-10 sm:pb-28 sm:pt-[calc(5.25rem+52vw)] lg:pb-[13rem] lg:pt-[calc(5.25rem+4rem)]">
        <div aria-hidden="true" className="absolute inset-x-0 top-[4.5rem] -z-10 h-[76vw] sm:top-[5.25rem] sm:h-[60vw] lg:inset-0 lg:h-auto">
          <Image src="/images/financiamiento-portada.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[62%_50%] lg:object-[70%_40%]" />
          <span className="absolute inset-0 bg-[linear-gradient(0deg,var(--color-marino-950)_0%,rgb(11_19_34/0.3)_45%,rgb(11_19_34/0)_100%)] lg:bg-[linear-gradient(90deg,rgb(11_19_34/0.94)_0%,rgb(11_19_34/0.82)_30%,rgb(11_19_34/0.25)_58%,rgb(11_19_34/0)_75%),linear-gradient(0deg,rgb(11_19_34/0.55)_0%,transparent_30%)]" />
        </div>

        <div className="mx-auto max-w-7xl">
          <MarcaDivision division={division} />
          <h1 className="fade-up mt-5 max-w-[11.5em] text-balance font-display text-4xl font-semibold leading-[1.04] sm:mt-7 sm:text-6xl lg:text-[4.5rem]">
            Compra, construye o remodela con un financiamiento a tu alcance.
          </h1>
          <p className="mt-4 max-w-md text-cuerpo-lg text-white/85 sm:mt-6">
            Calcula tu capital requerido y tu mensualidad aproximada. Un asesor revisa tu caso y te explica los requisitos para integrar tu expediente.
          </p>

          <dl className="mt-6 grid max-w-xl grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.2fr)] border-t border-white/15 sm:mt-9">
            {[
              { valor: "10", unidad: "años", etiqueta: "de plazo" },
              { valor: "4%", unidad: "anual", etiqueta: "tasa preferencial" },
              { valor: "Flexible", unidad: "", etiqueta: "comprobación de ingresos" },
            ].map((d, i) => (
              <div key={d.etiqueta} className={`flex flex-col pt-4 sm:pt-5 ${i > 0 ? "border-l border-white/15 pl-3 sm:pl-7" : "pr-3"}`}>
                <dt className="order-2 mt-1 text-xs leading-5 text-white/70 sm:text-sm">{d.etiqueta}</dt>
                <dd className="whitespace-nowrap font-hero text-2xl font-semibold sm:text-4xl">
                  {d.valor} {d.unidad && <span className="text-sm font-medium text-white/70 sm:text-lg">{d.unidad}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Calculadora a lo ancho, montada sobre la base de la foto: a la izquierda lo que eliges, a la derecha lo que pagas */}
      {/* El fondo blanco empieza donde termina la foto; la parte de arriba es transparente para que la tarjeta se monte sobre ella */}
      <section className="relative z-10 -mt-16 bg-[linear-gradient(transparent_4rem,var(--color-white)_4rem)] px-6 pb-4 sm:-mt-20 sm:bg-[linear-gradient(transparent_5rem,var(--color-white)_5rem)] sm:px-10 sm:pb-8 lg:-mt-[9.5rem] lg:bg-[linear-gradient(transparent_9.5rem,var(--color-white)_9.5rem)]">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl text-white shadow-2xl shadow-marino-950/40 lg:grid-cols-2">
          <div className="flex flex-col bg-marino-900 p-5 sm:p-8 lg:p-9">
              <div role="radiogroup" aria-label="¿Para qué es el financiamiento?" className="grid grid-cols-3 gap-2">
                {PROPOSITOS.map((p) => {
                  const activo = proposito.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={activo}
                      onClick={() => setProposito(p)}
                      className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-1.5 py-3 text-center transition sm:items-start sm:p-4 sm:text-left ${
                        activo ? "border-arena-300 bg-arena-300 text-marino-950" : "border-white/15 text-white hover:border-white/40"
                      }`}
                    >
                      <p.Icono size={22} strokeWidth={1.6} />
                      <span className="text-sm font-bold sm:text-base">{p.id}</span>
                      <span className={`hidden text-xs leading-4 sm:block ${activo ? "text-marino-900/75" : "text-white/55"}`}>{p.texto}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 sm:mt-7">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor={idPrecio} className="text-sm font-semibold text-white/80">{proposito.precio}</label>
                  {/* El precio se puede escribir o mover con la barra */}
                  <span className="flex items-baseline border-b border-white/25 font-hero text-2xl font-semibold transition focus-within:border-arena-300">
                    <span aria-hidden="true">$</span>
                    <input
                      id={idPrecio}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={editando ?? numero.format(precio)}
                      onFocus={(e) => {
                        setEditando(String(precio));
                        e.target.select();
                      }}
                      onChange={(e) => {
                        const digitos = e.target.value.replace(/\D/g, "").slice(0, 9);
                        setEditando(digitos);
                        if (digitos) setPrecio(Math.min(PRECIO_MAX, Number(digitos)));
                      }}
                      onBlur={() => {
                        setPrecio((p) => limitar(p));
                        setEditando(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") e.currentTarget.blur();
                      }}
                      className="w-[9.5ch] bg-transparent text-right outline-none"
                    />
                  </span>
                </div>
                <input
                  type="range"
                  min={PRECIO_MIN}
                  max={PRECIO_MAX}
                  step={50_000}
                  value={limitar(precio)}
                  onChange={(e) => {
                    setPrecio(Number(e.target.value));
                    setEditando(null);
                  }}
                  aria-label={proposito.precio}
                  aria-valuetext={pesos.format(precio)}
                  className="rango mt-4 w-full"
                />
                <div className="mt-1 flex justify-between text-xs text-white/45">
                  <span>$200 mil</span>
                  <span>$5 millones</span>
                </div>
              </div>


            {/* Condiciones fijas del simulador */}
            <dl className="mt-6 grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl bg-white/[0.06] text-center lg:mt-auto">
              {[
                { etiqueta: "Plazo fijo", valor: `${PLAZO_ANIOS} años` },
                { etiqueta: "Tasa anual fija", valor: porcentaje(TASA_ANUAL) },
                { etiqueta: "Apertura", valor: porcentaje(APERTURA) },
              ].map((c) => (
                <div key={c.etiqueta} className="flex flex-col px-2 py-3.5 sm:py-4">
                  <dt className="order-2 mt-1 text-sm font-medium text-white/70">{c.etiqueta}</dt>
                  <dd className="font-hero text-xl font-semibold sm:text-2xl">{c.valor}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col bg-marino-950 p-5 sm:p-8 lg:p-9">
            <div aria-live="polite">
              <p className="text-sm text-white/70">Mensualidad estimada</p>
              <p className="mt-1 font-hero text-5xl font-semibold leading-none tracking-tight text-arena-200 sm:text-7xl lg:text-[5.25rem]">{pesos.format(pago)}</p>
              <p className="mt-3 text-sm text-white/70 sm:text-base">
                Mensualidad adelantada:{" "}
                <span className="font-hero text-lg font-semibold text-white">{pesos.format(pagoAdelantado)}</span>
              </p>

              {/* Desglose: capital requerido y monto a financiar */}
              <dl className="mt-6 grid grid-cols-2 divide-x divide-white/15 border-t border-white/15">
                <div className="pr-4 pt-4">
                  <dt className="text-sm text-white/70">Capital requerido (1/3)</dt>
                  <dd className="mt-1 font-hero text-2xl font-semibold tracking-tight sm:text-3xl">{pesos.format(capital)}</dd>
                </div>
                <div className="pl-4 pt-4 sm:pl-6">
                  <dt className="text-sm text-white/70">Monto a financiar</dt>
                  <dd className="mt-1 font-hero text-2xl font-semibold tracking-tight sm:text-3xl">{pesos.format(financiado)}</dd>
                </div>
              </dl>
            </div>

            <a
              href={whatsappUrl(mensaje, division.telefono)}
              target="_blank"
              rel="noreferrer"
              className="boton boton-dorado mt-6 w-full sm:mt-8"
            >
              <WhatsAppIcon className="size-[18px]" /> Enviar mi simulación a un asesor
            </a>
            <p className="mt-3 text-xs leading-5 text-white/50">
              Cálculo de referencia. El monto, la tasa y las condiciones finales dependen de la evaluación de tu caso.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
