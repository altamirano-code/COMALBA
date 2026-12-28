"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Armchair, Boxes, Building2, ChevronLeft, ChevronRight, Home, Package, Phone, Route, Sofa, Truck } from "lucide-react";
import { MarcaDivision } from "@/components/divisiones/MarcaDivision";
import { WhatsAppIcon } from "@/components/WhatsAppButton";
import { formatearTelefono, whatsappUrl, type Division } from "@/lib/site";
import { registrarLead } from "@/lib/solicitudes";

const SERVICIOS = [
  { id: "Mudanza local", texto: "Dentro de Cuernavaca y zona metropolitana", Icono: Truck },
  { id: "Mudanza foránea", texto: "A otra ciudad o estado", Icono: Route },
  { id: "Flete", texto: "Pocas piezas o mercancía", Icono: Package },
  { id: "Embalaje", texto: "Emplayamos y cargamos por ti", Icono: Boxes },
];

/* Franja "Cómo trabajamos": qué pasa después de cotizar */
const PROCESO = [
  { titulo: "Cotizas aquí", texto: "Eliges el servicio, cuánto vamos a mover y la ruta." },
  { titulo: "Te respondemos por WhatsApp", texto: "Con precio y disponibilidad para la fecha que buscas." },
  { titulo: "Embalamos y cargamos", texto: "Si lo pides, emplayamos y protegemos tus muebles antes de subirlos." },
  { titulo: "Llegamos a tu destino", texto: "Salimos desde Cuernavaca y descargamos en tu nuevo lugar." },
];

const TAMANOS = [
  { id: "Algunas piezas", texto: "Un mueble o electrodoméstico", Icono: Armchair },
  { id: "Departamento 1–2 recámaras", texto: "Mudanza chica o mediana", Icono: Sofa },
  { id: "Casa de 3 o más recámaras", texto: "Mudanza completa", Icono: Home },
  { id: "Oficina o local", texto: "Mobiliario y archivo", Icono: Building2 },
];

// Fecha de hoy en hora local (toISOString usa hora universal y en la noche ya marca el día siguiente)
const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/* Cotizador en tres pasos: qué, cuánto y de dónde a dónde. Termina en WhatsApp con todo listo. */
export function CotizadorMudanza({ division }: { division: Division }) {
  const [paso, setPaso] = useState(0);
  const [servicio, setServicio] = useState("");
  const [tamano, setTamano] = useState("");
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [fecha, setFecha] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");

  const pasos = ["Servicio", "Volumen", "Ruta y fecha"];
  const listoRuta = origen.trim() && destino.trim() && nombre.trim() && telefono.trim();

  /* Guarda el lead (panel → Solicitudes) y abre WhatsApp con la cotización */
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!listoRuta) return;
    const msg = `Hola IMMOR, soy ${nombre.trim()} y quiero cotizar: ${servicio.toLowerCase()} (${tamano.toLowerCase()}) de ${origen.trim()} a ${destino.trim()}${fecha ? ` para el ${fecha}` : ""}.`;
    // WhatsApp se abre antes de esperar a la base: si no, el navegador bloquea la ventana
    window.open(whatsappUrl(msg, division.telefono), "_blank", "noopener");
    registrarLead({
      formulario: "mudanza",
      area: division.slug,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      correo: "",
      datos: [
        { etiqueta: "Servicio", valor: servicio },
        { etiqueta: "Volumen", valor: tamano },
        { etiqueta: "Origen", valor: origen.trim() },
        { etiqueta: "Destino", valor: destino.trim() },
        { etiqueta: "Fecha tentativa", valor: fecha },
      ],
    });
  };

  const opcion = (activo: boolean) =>
    `flex items-center gap-3 rounded-2xl border p-3 text-left transition sm:gap-4 sm:p-5 lg:min-h-[6.5rem] lg:p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dorado-500 ${
      activo ? "border-marino-900 bg-marino-900 text-white" : "border-marino-950/15 bg-white text-marino-900 hover:border-marino-900"
    }`;

  return (
    <>
    <section className="relative isolate overflow-hidden bg-marino-950 px-6 pb-12 pt-[calc(4.5rem+58vw)] text-white sm:px-10 sm:pb-16 sm:pt-[calc(5.25rem+50vw)] lg:flex lg:min-h-[min(100svh,64rem)] lg:items-center lg:pb-20 lg:pt-[calc(5.25rem+4rem)]">
      {/* Fondo: la sala de la tarjeta de IMMOR. En celular va como franja arriba y se funde con el azul;
          en escritorio cubre toda la portada con un velo azul del lado del texto. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-[4.5rem] -z-10 h-[64vw] sm:top-[5.25rem] sm:h-[56vw] lg:inset-0 lg:h-auto">
        <Image src="/images/IMMOR2.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[40%_60%] lg:object-[40%_40%]" />
        <span className="absolute inset-0 bg-[linear-gradient(0deg,var(--color-marino-950)_0%,rgb(11_19_34/0.25)_55%,rgb(11_19_34/0.15)_100%)] lg:bg-[linear-gradient(90deg,rgb(11_19_34/0.95)_0%,rgb(11_19_34/0.85)_30%,rgb(11_19_34/0.2)_55%,rgb(11_19_34/0.3)_100%),linear-gradient(0deg,rgb(11_19_34/0.85)_0%,transparent_30%)]" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl gap-8 sm:gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16">
        <div>
          <MarcaDivision division={division} className="h-[4.5rem] w-28 sm:h-28 sm:w-44" />
          <h1 className="fade-up mt-5 text-balance sm:mt-8 font-display text-4xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            Cotiza tu mudanza en tres pasos.
          </h1>
          <p className="mt-4 max-w-md text-cuerpo-lg text-white/85 sm:mt-6">
            Salimos desde Cuernavaca, Morelos. Dinos qué llevamos y a dónde, y te respondemos con precio y disponibilidad por WhatsApp.
          </p>
          {/* Para quien prefiere hablar antes de llenar el cotizador */}
          {division.telefono && (
            <div className="mt-8 flex max-w-md flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6 sm:mt-10">
              <span className="text-sm text-white/70">¿Prefieres hablar con alguien?</span>
              <a
                href={`tel:+52${division.telefono}`}
                className="inline-flex items-center gap-2 font-semibold text-white transition hover:text-arena-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dorado-500"
              >
                <Phone size={17} className="text-arena-300" /> {formatearTelefono(division.telefono)}
              </a>
            </div>
          )}
        </div>

        <form onSubmit={enviar} className="flex flex-col rounded-3xl bg-marfil p-4 text-marino-900 shadow-2xl shadow-black/40 sm:p-8 lg:p-10">
          {/* Progreso: es un proceso de verdad, por eso va numerado */}
          <ol className="grid grid-cols-3 gap-2">
            {pasos.map((p, i) => {
              const alcanzable = i === 0 || (i === 1 && servicio) || (i === 2 && servicio && tamano);
              return (
                <li key={p}>
                  <button
                    type="button"
                    disabled={!alcanzable}
                    onClick={() => setPaso(i)}
                    aria-current={paso === i ? "step" : undefined}
                    className="w-full text-left disabled:cursor-not-allowed"
                  >
                    <span className={`block h-1 rounded-full transition-colors ${i <= paso ? "bg-dorado-500" : "bg-marino-950/10"}`} />
                    <span className={`mt-2 block text-xs font-bold ${paso === i ? "text-marino-900" : "text-piedra"}`}>
                      {i + 1}. {p}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Alto fijo para que el formulario no cambie de tamaño entre pasos; el paso se centra en ese espacio */}
          <div className="mt-5 flex min-h-[16rem] flex-1 flex-col justify-center sm:mt-6 sm:min-h-[17.5rem] lg:mt-8 lg:min-h-[20rem]">
            {paso === 0 && (
              <fieldset>
                <legend className="font-display text-2xl font-semibold sm:text-3xl">¿Qué necesitas?</legend>
                <div className="mt-3 grid gap-2 sm:mt-5 sm:grid-cols-2 sm:gap-3">
                  {SERVICIOS.map(({ id, texto, Icono }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={servicio === id}
                      onClick={() => {
                        setServicio(id);
                        setPaso(1);
                      }}
                      className={opcion(servicio === id)}
                    >
                      <Icono size={26} strokeWidth={1.5} className="shrink-0" />
                      <span>
                        <span className="block font-bold">{id}</span>
                        <span className={`mt-0.5 block text-[0.8125rem] leading-snug sm:text-sm ${servicio === id ? "text-white/75" : "text-piedra"}`}>{texto}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {paso === 1 && (
              <fieldset>
                <legend className="font-display text-2xl font-semibold sm:text-3xl">¿Cuánto vamos a mover?</legend>
                <div className="mt-3 grid gap-2 sm:mt-5 sm:grid-cols-2 sm:gap-3">
                  {TAMANOS.map(({ id, texto, Icono }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={tamano === id}
                      onClick={() => {
                        setTamano(id);
                        setPaso(2);
                      }}
                      className={opcion(tamano === id)}
                    >
                      <Icono size={26} strokeWidth={1.5} className="shrink-0" />
                      <span>
                        <span className="block font-bold">{id}</span>
                        <span className={`mt-0.5 block text-[0.8125rem] leading-snug sm:text-sm ${tamano === id ? "text-white/75" : "text-piedra"}`}>{texto}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {paso === 2 && (
              <fieldset>
                <legend className="font-display text-2xl font-semibold sm:text-3xl">¿De dónde a dónde?</legend>
                <div className="relative mt-3 rounded-lg sm:mt-5 border border-marino-950/15 bg-white">
                  {/* Línea de ruta entre origen y destino */}
                  <span aria-hidden="true" className="absolute bottom-[2.6rem] left-[1.55rem] top-[2.6rem] w-0 border-l-2 border-dashed border-dorado-500" />
                  <label className="flex items-center gap-4 p-4">
                    <span aria-hidden="true" className="relative size-3 shrink-0 rounded-full border-2 border-marino-900 bg-white" />
                    <span className="flex-1">
                      <span className="block text-xs font-semibold text-piedra">Origen</span>
                      <input required value={origen} onChange={(e) => setOrigen(e.target.value)} placeholder="Colonia y ciudad" className="w-full bg-transparent text-[0.9375rem] font-semibold outline-none placeholder:font-normal placeholder:text-piedra/70" />
                    </span>
                  </label>
                  <label className="flex items-center gap-4 border-t border-marino-950/10 p-4">
                    <span aria-hidden="true" className="relative size-3 shrink-0 rounded-full bg-marino-900" />
                    <span className="flex-1">
                      <span className="block text-xs font-semibold text-piedra">Destino</span>
                      <input required value={destino} onChange={(e) => setDestino(e.target.value)} placeholder="Colonia y ciudad" className="w-full bg-transparent text-[0.9375rem] font-semibold outline-none placeholder:font-normal placeholder:text-piedra/70" />
                    </span>
                  </label>
                </div>
                <label className="mt-4 block rounded-lg border border-marino-950/15 bg-white p-4">
                  <span className="block text-xs font-semibold text-piedra">Fecha tentativa (opcional)</span>
                  <input type="date" min={hoy()} value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full bg-transparent text-[0.9375rem] font-semibold outline-none" />
                </label>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block rounded-lg border border-marino-950/15 bg-white p-4">
                    <span className="block text-xs font-semibold text-piedra">Tu nombre</span>
                    <input required maxLength={120} autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre completo" className="w-full bg-transparent text-[0.9375rem] font-semibold outline-none placeholder:font-normal placeholder:text-piedra/70" />
                  </label>
                  <label className="block rounded-lg border border-marino-950/15 bg-white p-4">
                    <span className="block text-xs font-semibold text-piedra">Tu teléfono</span>
                    <input required type="tel" inputMode="tel" autoComplete="tel" maxLength={40} pattern="[0-9+ ()-]{10,}" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="777 123 4567" className="w-full bg-transparent text-[0.9375rem] font-semibold outline-none placeholder:font-normal placeholder:text-piedra/70" />
                  </label>
                </div>

                <p className="mt-5 text-sm text-piedra">
                  <span className="font-semibold text-marino-900">{servicio}</span>, {tamano.toLowerCase()}.{" "}
                  <button type="button" onClick={() => setPaso(0)} className="font-semibold text-dorado-600 underline underline-offset-4">
                    Cambiar
                  </button>
                </p>
              </fieldset>
            )}
          </div>

          {paso === 2 ? (
            <button type="submit" disabled={!listoRuta} className="boton boton-principal mt-5 w-full shrink-0 sm:mt-8">
              <WhatsAppIcon className="size-[18px]" /> Recibir mi cotización
            </button>
          ) : (
            /* Sin opción elegida no se muestra un botón apagado: se dice qué hacer. Al elegir aparece "Continuar". */
            <div className="mt-5 flex min-h-12 shrink-0 items-center gap-3 sm:mt-8">
              {paso > 0 && (
                <button type="button" onClick={() => setPaso((p) => p - 1)} className="boton boton-secundario flex-1">
                  <ChevronLeft size={17} /> Anterior
                </button>
              )}
              {(paso === 0 ? servicio : tamano) ? (
                <button type="button" onClick={() => setPaso((p) => p + 1)} className="boton boton-principal flex-1">
                  Continuar <ChevronRight size={17} />
                </button>
              ) : (
                <p className="flex-1 text-center text-sm font-semibold text-piedra">
                  {paso === 0 ? "Toca una opción para empezar." : "Toca una opción para seguir."}
                </p>
              )}
            </div>
          )}
        </form>
      </div>
    </section>

    {/* Cómo trabajamos: separa el cotizador del formulario de contacto y cuenta qué sigue después de cotizar */}
    <section aria-labelledby="proceso-immor" className="bg-white px-6 py-12 text-marino-900 sm:px-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <h2 id="proceso-immor" className="font-display text-3xl font-semibold sm:text-4xl">
          Cómo trabajamos
        </h2>
        <ol className="mt-6 grid grid-cols-2 border-t-2 border-marino-900 sm:mt-8 lg:grid-cols-4">
          {PROCESO.map(({ titulo, texto }, i) => (
            <li
              key={titulo}
              className={`border-b border-marino-950/10 py-5 pr-3 sm:py-6 lg:border-b-0 lg:pr-6 ${i % 2 === 1 ? "border-l pl-3 sm:pl-6" : ""} ${
                i > 0 ? "lg:border-l lg:pl-6" : ""
              }`}
            >
              <span aria-hidden="true" className="font-display text-3xl font-semibold text-dorado-600 sm:text-4xl">
                {i + 1}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold leading-snug sm:mt-3 sm:text-[1.375rem]">{titulo}</h3>
              <p className="mt-1.5 text-sm text-piedra sm:text-[0.9375rem]">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
    </>
  );
}
