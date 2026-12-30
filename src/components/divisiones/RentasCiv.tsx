"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { MarcaDivision } from "@/components/divisiones/MarcaDivision";
import { ListadoPublicaciones } from "@/components/ListadoPublicaciones";
import { SeccionCatalogo } from "@/components/SeccionCatalogo";
import { WhatsAppIcon } from "@/components/WhatsAppButton";
import { whatsappUrl, type Division } from "@/lib/site";

type Modo = "anual" | "vacacional";

const SEGMENTOS = [
  {
    id: "Comercio",
    espacios: ["Local comercial", "Oficina", "Consultorio", "Terreno"],
    texto: "Espacios a pie de calle o en plaza para abrir o mudar tu negocio.",
  },
  {
    id: "Industria",
    espacios: ["Bodega", "Nave industrial", "Terreno para patio de maniobras"],
    texto: "Almacenamiento y operación con acceso para carga y descarga.",
  },
  {
    id: "Vivienda",
    espacios: ["Casa", "Departamento"],
    texto: "Un hogar para vivir todo el año, con contrato y reglas claras.",
  },
];

/* Fechas como "AAAA-MM-DD" en hora local: se comparan como texto y no se corren de día por la zona horaria */
const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const aTexto = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const deTexto = (t: string) => {
  const [a, m, d] = t.split("-").map(Number);
  return new Date(a, m - 1, d);
};
const hoy = () => aTexto(new Date());
const noches = (a: string, b: string) => {
  if (!a || !b) return 0;
  const n = Math.round((deTexto(b).getTime() - deTexto(a).getTime()) / 86_400_000);
  return n > 0 ? n : 0;
};
/* "Vie 13 nov" */
const fechaCorta = (t: string) => {
  const d = deTexto(t);
  return `${DIAS_CORTOS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
};

/* Dos formas de rentar con CIV: por año (comercio, industria, vivienda) o por temporada (vivienda) */
export function RentasCiv({ division }: { division: Division }) {
  const [modo, setModo] = useState<Modo>("anual");

  // Permite llegar directo a una modalidad desde el inicio: /civ-rentas#vacacional
  useEffect(() => {
    if (window.location.hash === "#vacacional") setModo("vacacional");
  }, []);

  const cambiar = (m: Modo) => {
    setModo(m);
    history.replaceState(null, "", m === "vacacional" ? "#vacacional" : "#anual");
  };

  return (
    <>
      {/* Portada a pantalla completa: las dos modalidades de orilla a orilla, unidas por una línea dorada.
          La elegida va primero y ocupa casi dos tercios; el título cruza por encima de ella. */}
      <section className="relative bg-marino-950 pt-[4.5rem] text-white sm:pt-[5.25rem]">
        <div className="pointer-events-none absolute inset-x-0 top-[4.5rem] z-10 sm:top-[5.25rem]">
          <div className="mx-auto max-w-7xl px-6 pt-8 sm:px-10 sm:pt-12 lg:pt-14">
            <MarcaDivision division={division} className="h-16 w-24 sm:h-20 sm:w-28" />
            <h1 className="fade-up mt-5 max-w-[46rem] text-balance font-display text-[2.75rem] font-semibold leading-[1] tracking-[-0.02em] sm:mt-7 sm:text-7xl lg:text-[5.25rem]">
              Renta por año o por temporada.
            </h1>
            <p className="mt-4 max-w-[30rem] text-cuerpo-lg text-white/85 sm:mt-5 lg:text-[1.375rem] lg:leading-relaxed">
              Elige cómo quieres rentar y un asesor de CIV te acompaña hasta la firma o la llegada.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de renta"
          className="grid grid-rows-[minmax(40rem,auto)_9.5rem] sm:grid-rows-[minmax(44rem,auto)_11rem] lg:h-[calc(100svh-5.25rem)] lg:min-h-[40rem] lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:grid-rows-1"
        >
          {(
            [
              { id: "anual", titulo: "Rentas anuales", detalle: "Comercio, industria y vivienda, con contrato de 12 meses o más.", imagen: "/images/depa2.jpg", posicion: "50% 45%" },
              { id: "vacacional", titulo: "Rentas vacacionales", detalle: "Casas y departamentos por noche o semana.", imagen: "/images/depa3.jpg", posicion: "65% 30%" },
            ] as const
          )
            .slice()
            .sort((x) => (x.id === modo ? -1 : 1))
            .map(({ id, titulo, detalle, imagen, posicion }) => {
              const activo = modo === id;
              return (
                <button
                  key={id}
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={activo}
                  aria-controls={`panel-${id}`}
                  onClick={() => cambiar(id)}
                  className={`group relative isolate flex overflow-hidden text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-arena-200 ${
                    activo
                      ? "flex-col justify-end gap-4 px-6 pb-7 sm:px-10 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:pb-12 lg:pl-[calc(max(0px,(100vw-80rem)/2)+2.5rem)] lg:pr-12"
                      : "items-end justify-between gap-4 px-6 pb-5 shadow-[inset_0_2px_0_var(--color-dorado-400)] sm:px-10 sm:pb-7 lg:flex-col lg:items-start lg:justify-end lg:pb-12 lg:pl-10 lg:pr-[calc(max(0px,(100vw-80rem)/2)+2.5rem)] lg:shadow-[inset_2px_0_0_var(--color-dorado-400)]"
                  }`}
                >
                  <Image
                    src={imagen}
                    alt=""
                    fill
                    priority={activo}
                    sizes={activo ? "(min-width: 1024px) 64vw, 100vw" : "(min-width: 1024px) 36vw, 100vw"}
                    className={`-z-20 object-cover ${activo ? "" : "transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"}`}
                    style={{ objectPosition: posicion }}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 ${
                      activo
                        ? "bg-[linear-gradient(180deg,rgb(11_19_34/0.85)_0%,rgb(11_19_34/0.6)_45%,rgb(11_19_34/0.35)_62%,rgb(11_19_34/0.92)_100%)] lg:bg-[linear-gradient(90deg,rgb(11_19_34/0.88)_0%,rgb(11_19_34/0.6)_45%,rgb(11_19_34/0.1)_80%),linear-gradient(0deg,rgb(11_19_34/0.9)_0%,transparent_35%)]"
                        : "bg-marino-950/60 transition-colors duration-300 group-hover:bg-marino-950/45"
                    }`}
                  />
                  <span className="min-w-0">
                    <span className={`block font-display font-semibold leading-tight ${activo ? "text-3xl sm:text-[2.5rem]" : "text-xl sm:text-3xl"}`}>{titulo}</span>
                    <span className={`mt-1.5 text-[0.9375rem] text-white/85 sm:text-base ${activo ? "block" : "hidden lg:block"}`}>{detalle}</span>
                  </span>
                  {activo ? (
                    <span className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-full bg-dorado-500 lg:self-auto px-[18px] py-2.5 text-sm font-bold text-marino-950">
                      <Check size={16} strokeWidth={2.6} /> Estás viendo
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 whitespace-nowrap rounded-full border-[1.5px] border-white/60 px-5 py-2.5 text-sm font-bold transition-colors group-hover:bg-white group-hover:text-marino-900">
                      Ver {id === "anual" ? "anuales" : "vacacionales"}
                    </span>
                  )}
                </button>
              );
            })}
        </div>
      </section>

      <div className="bg-marfil">
        <div role="tabpanel" id={`panel-${modo}`} aria-labelledby={`tab-${modo}`} className="mx-auto max-w-7xl px-6 py-14 sm:px-10 sm:py-20 lg:py-24">
          {modo === "anual" ? <PanelAnual division={division} /> : <PanelVacacional division={division} />}
        </div>
      </div>

      {/* Catálogo en su propia sección: no es continuación del buscador */}
      {modo === "anual" ? (
        <SeccionCatalogo
          id="catalogo"
          etiqueta="Catálogo CIV"
          titulo="Rentas anuales disponibles"
          texto="Casas, departamentos, locales y bodegas listos para rentar por año en Morelos."
        >
          <ListadoPublicaciones seccion="civ-rentas" operacion="Renta anual" />
        </SeccionCatalogo>
      ) : (
        <SeccionCatalogo
          id="catalogo"
          etiqueta="Catálogo CIV"
          titulo="Rentas vacacionales disponibles"
          texto="Casas y departamentos para escaparte por noche o por semana."
        >
          <ListadoPublicaciones seccion="civ-rentas" operacion="Renta vacacional" />
        </SeccionCatalogo>
      )}
    </>
  );
}

function PanelAnual({ division }: { division: Division }) {
  const [segmento, setSegmento] = useState(SEGMENTOS[2].id);
  const [espacio, setEspacio] = useState("");
  const [zona, setZona] = useState("");
  const [presupuesto, setPresupuesto] = useState("");
  const actual = SEGMENTOS.find((s) => s.id === segmento)!;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const partes = [
      `Hola, busco una renta anual de ${segmento.toLowerCase()}`,
      espacio && `(${espacio.toLowerCase()})`,
      zona && `en ${zona}`,
      presupuesto && `con presupuesto de ${presupuesto} al mes`,
    ].filter(Boolean);
    window.open(whatsappUrl(`${partes.join(" ")}.`, division.telefono), "_blank", "noopener");
  };

  return (
    <div className="grid items-start gap-10 sm:gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <h2 className="max-w-[30rem] font-display text-3xl font-semibold leading-tight text-marino-900 sm:text-[2.75rem]">¿Para qué necesitas el espacio?</h2>
        {/* Celular: los tres usos en un selector de una fila; debajo, los espacios y la descripción del elegido */}
        <div className="sm:hidden">
          <div className="mt-5 grid grid-cols-3 rounded-full bg-white p-1 ring-1 ring-marino-950/10">
            {SEGMENTOS.map(({ id }) => {
              const activo = segmento === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => {
                    setSegmento(id);
                    setEspacio("");
                  }}
                  className={`h-11 rounded-full text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marino-900 ${
                    activo ? "bg-marino-900 text-white" : "text-marino-900"
                  }`}
                >
                  {id}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-4 border-l-[3px] border-dorado-500 py-0.5 pl-4">
            <p className="text-sm font-bold text-marino-700">{actual.espacios.join(", ")}</p>
            <p className="mt-2 text-cuerpo text-piedra">{actual.texto}</p>
          </div>
        </div>

        {/* Tableta y computadora. Índice de usos: los tres se leen completos; el elegido lleva su número en dorado y una línea dorada */}
        <div className="mt-6 hidden border-t-2 border-marino-900 sm:mt-9 sm:block">
          {SEGMENTOS.map(({ id, espacios, texto }, i) => {
            const activo = segmento === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={activo}
                onClick={() => {
                  setSegmento(id);
                  setEspacio("");
                }}
                className={`group grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-3 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marino-900 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,15rem)] sm:gap-x-5 sm:py-7 ${
                  activo ? "border-b-[3px] border-dorado-500" : "border-b border-marino-950/10 hover:border-marino-950/30"
                }`}
              >
                <span className={`font-display text-base font-semibold ${activo ? "text-dorado-600" : "text-piedra"}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-3xl font-semibold leading-none text-marino-900 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none sm:text-[2.5rem]">{id}</span>
                <span className="col-start-2 mt-2 text-sm font-bold text-marino-700 sm:col-start-3 sm:row-start-1 sm:mt-0 sm:text-right">{espacios.join(", ")}</span>
                <span className="col-start-2 mt-2 text-cuerpo text-piedra sm:col-[2/4] sm:mt-3">{texto}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={enviar} className="h-fit rounded-3xl bg-white p-4 ring-1 ring-marino-950/10 sm:p-9">
        <p className="font-display text-xl font-semibold text-marino-900 sm:text-3xl">Renta anual de {segmento.toLowerCase()}</p>
        <p className="mt-1.5 text-sm leading-6 text-piedra sm:mt-2">Contratos por 12 meses o más, con revisión jurídica de cada documento.</p>

        <fieldset className="mt-4 sm:mt-7">
          <legend className="text-sm font-semibold text-marino-900">Tipo de espacio</legend>
          <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
            {actual.espacios.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={espacio === e}
                onClick={() => setEspacio(espacio === e ? "" : e)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition sm:px-4 sm:py-2 ${
                  espacio === e ? "border-marino-900 bg-marino-900 text-white" : "border-marino-950/15 text-marino-900 hover:border-marino-900"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid gap-3 sm:mt-6 sm:gap-5">
        <label className="block text-sm font-semibold text-marino-900">
          Zona
          <input value={zona} onChange={(e) => setZona(e.target.value)} placeholder="Ej. Cuernavaca, Jiutepec" className="mt-1.5 w-full rounded-lg border border-marino-950/15 bg-marfil px-3.5 py-2.5 sm:mt-2 sm:px-4 sm:py-3 font-normal outline-none focus:border-marino-900" />
        </label>
        <label className="block text-sm font-semibold text-marino-900">
          Presupuesto mensual
          <select value={presupuesto} onChange={(e) => setPresupuesto(e.target.value)} className="mt-1.5 w-full rounded-lg border border-marino-950/15 bg-marfil px-3.5 py-2.5 sm:mt-2 sm:px-4 sm:py-3 font-normal outline-none focus:border-marino-900">
            <option value="">Prefiero comentarlo con el asesor</option>
            <option>hasta $10,000</option>
            <option>$10,000 a $25,000</option>
            <option>$25,000 a $50,000</option>
            <option>más de $50,000</option>
          </select>
        </label>
        </div>

        <button type="submit" className="boton boton-principal mt-5 w-full sm:mt-8">
          <WhatsAppIcon className="size-[18px]" /> Enviar mi búsqueda
        </button>
      </form>

    </div>
  );
}

function PanelVacacional({ division }: { division: Division }) {
  const [llegada, setLlegada] = useState("");
  const [salida, setSalida] = useState("");
  const [huespedes, setHuespedes] = useState(2);
  const [alojamiento, setAlojamiento] = useState("Casa con alberca");
  const [sobre, setSobre] = useState(""); // día bajo el puntero, para previsualizar la estancia
  const [mes, setMes] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const n = noches(llegada, salida);
  const hoyTexto = hoy();

  // Primer clic: llegada. Segundo clic posterior: salida. Un clic antes de la llegada la reemplaza.
  const elegir = (dia: string) => {
    if (!llegada || salida || dia <= llegada) {
      setLlegada(dia);
      setSalida("");
    } else {
      setSalida(dia);
    }
  };

  // Celdas del mes empezando en lunes; null para los huecos antes del día 1
  const celdas: (string | null)[] = [];
  const inicio = (mes.getDay() + 6) % 7;
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  for (let i = 0; i < inicio; i++) celdas.push(null);
  for (let d = 1; d <= diasMes; d++) celdas.push(aTexto(new Date(mes.getFullYear(), mes.getMonth(), d)));
  const esMesActual = aTexto(mes).slice(0, 7) === hoyTexto.slice(0, 7);
  const finRango = salida || (llegada && sobre > llegada ? sobre : "");

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const fechas = llegada && salida ? ` del ${fechaCorta(llegada).toLowerCase()} al ${fechaCorta(salida).toLowerCase()} (${n} ${n === 1 ? "noche" : "noches"})` : "";
    window.open(
      whatsappUrl(`Hola, busco renta vacacional: ${alojamiento.toLowerCase()} para ${huespedes} ${huespedes === 1 ? "persona" : "personas"}${fechas}. ¿Qué opciones tienen?`, division.telefono),
      "_blank",
      "noopener",
    );
  };

  return (
    <div className="grid items-start gap-10 sm:gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <h2 className="max-w-[32rem] font-display text-3xl font-semibold leading-tight text-marino-900 sm:text-[2.75rem]">Tu descanso en Morelos, listo al llegar.</h2>
        <p className="mt-4 max-w-md text-cuerpo-lg text-piedra sm:mt-5">
          Casas y departamentos para fines de semana, puentes o temporadas largas. Dinos tus fechas y te confirmamos disponibilidad.
        </p>
        {/* Dos vistas escalonadas. Son renders: el recorte oculta el texto que traen abajo */}
        <figure className="mt-8 sm:mt-10">
          <div className="grid grid-cols-2 items-start gap-3 sm:gap-4">
            {[
              { src: "/images/CIV.jpg", alt: "Sala de estar con doble altura y escalera flotante" },
              { src: "/images/CIV2.jpg", alt: "Patio interior con pasto junto a la sala" },
            ].map((f, i) => (
              <div key={f.src} className={`relative aspect-[10/11] overflow-hidden rounded-2xl sm:rounded-3xl ${i === 1 ? "mt-10 sm:mt-16" : ""}`}>
                <Image src={f.src} alt={f.alt} fill sizes="(min-width: 1024px) 26vw, 50vw" className="object-cover object-top" />
              </div>
            ))}
          </div>
        </figure>
      </div>

      <form onSubmit={enviar} className="rounded-3xl bg-white p-5 ring-1 ring-marino-950/10 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-xl font-semibold text-marino-900 sm:text-2xl">Consulta disponibilidad</p>
          <p className="hidden shrink-0 text-sm font-semibold text-piedra sm:block">
            {huespedes} {huespedes === 1 ? "huésped" : "huéspedes"}
          </p>
        </div>

        {/* Resumen de la estancia */}
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 rounded-2xl sm:gap-3 bg-marino-900 px-4 py-3.5 text-white sm:px-5 sm:py-4">
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-white/65">Llegada</span>
            <span className={`mt-0.5 block truncate font-display font-semibold ${llegada ? "text-base sm:text-xl" : "text-sm text-white/55 sm:text-base"}`}>{llegada ? fechaCorta(llegada) : "Elige fecha"}</span>
          </span>
          <span aria-live="polite" className="flex flex-col items-center whitespace-nowrap pb-1 text-sm font-bold text-arena-300 sm:text-base">
            {n > 0 ? `${n} ${n === 1 ? "noche" : "noches"}` : "—"}
            <span aria-hidden="true" className="mt-1 flex w-12 items-center justify-between sm:w-14">
              <span className="size-1.5 rounded-full bg-arena-300" />
              <span className="h-px flex-1 bg-arena-300/60" />
              <span className="size-1.5 rounded-full bg-arena-300" />
            </span>
          </span>
          <span className="min-w-0 text-right">
            <span className="block text-xs font-semibold text-white/65">Salida</span>
            <span className={`mt-0.5 block truncate font-display font-semibold ${salida ? "text-base sm:text-xl" : "text-sm text-white/55 sm:text-base"}`}>{salida ? fechaCorta(salida) : "Elige fecha"}</span>
          </span>
        </div>

        {/* Calendario */}
        <div className="mt-5 border-t border-marino-950/10 pt-5">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-semibold capitalize text-marino-900">
              {MESES[mes.getMonth()]} {mes.getFullYear()}
            </p>
            <span className="flex gap-2">
              <button type="button" aria-label="Mes anterior" disabled={esMesActual} onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} className="grid size-9 place-items-center rounded-full bg-marfil text-marino-900 transition-colors hover:bg-marino-950/10 disabled:opacity-35 disabled:hover:bg-marfil">
                <ChevronLeft size={18} />
              </button>
              <button type="button" aria-label="Mes siguiente" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} className="grid size-9 place-items-center rounded-full bg-marfil text-marino-900 transition-colors hover:bg-marino-950/10">
                <ChevronRight size={18} />
              </button>
            </span>
          </div>

          <div className="mt-3 grid grid-cols-7 text-center text-xs font-semibold text-piedra" aria-hidden="true">
            {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => (
              <span key={d} className="py-1.5">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7" onMouseLeave={() => setSobre("")}>
            {celdas.map((dia, i) => {
              if (!dia) return <span key={`h${i}`} />;
              const pasado = dia < hoyTexto;
              const extremo = dia === llegada || dia === salida;
              const dentro = !!(llegada && finRango && dia >= llegada && dia <= finRango && llegada !== finRango);
              const esInicio = dia === llegada;
              const esFin = dia === finRango;
              const d = deTexto(dia);
              return (
                <span key={dia} className="relative flex h-11 items-center justify-center">
                  {dentro && (
                    <span aria-hidden="true" className={`absolute inset-y-1 bg-marino-900/10 ${esInicio ? "left-1/2 right-0" : esFin ? "left-0 right-1/2" : "inset-x-0"}`} />
                  )}
                  <button
                    type="button"
                    disabled={pasado}
                    aria-pressed={extremo}
                    aria-label={`${DIAS_CORTOS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`}
                    onClick={() => elegir(dia)}
                    onMouseEnter={() => setSobre(dia)}
                    className={`relative grid size-10 place-items-center rounded-full text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-marino-900 ${
                      extremo
                        ? "bg-marino-900 text-white"
                        : pasado
                          ? "text-marino-950/25"
                          : dentro
                            ? "text-marino-900 hover:bg-marino-900/15"
                            : `text-marino-900 hover:bg-marfil ${dia === hoyTexto ? "ring-1 ring-inset ring-dorado-500" : ""}`
                    }`}
                  >
                    {d.getDate()}
                  </button>
                </span>
              );
            })}
          </div>
          <p className="mt-2 min-h-5 text-sm text-piedra">
            {!llegada ? "Toca tu día de llegada." : !salida ? "Ahora toca tu día de salida." : "\u00a0"}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-marino-950/10 pt-4">
          <span className="text-sm font-semibold text-marino-900">Huéspedes</span>
          <span className="flex items-center gap-3">
            <button type="button" aria-label="Quitar un huésped" disabled={huespedes <= 1} onClick={() => setHuespedes((h) => h - 1)} className="grid size-10 place-items-center rounded-full border border-marino-950/20 text-marino-900 transition hover:border-marino-900 disabled:opacity-30">
              <Minus size={16} />
            </button>
            <output aria-live="polite" className="w-6 text-center font-display text-lg font-semibold text-marino-900">{huespedes}</output>
            <button type="button" aria-label="Agregar un huésped" disabled={huespedes >= 20} onClick={() => setHuespedes((h) => h + 1)} className="grid size-10 place-items-center rounded-full border border-marino-950/20 text-marino-900 transition hover:border-marino-900 disabled:opacity-30">
              <Plus size={16} />
            </button>
          </span>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-marino-900">Alojamiento</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Casa con alberca", "Casa", "Departamento"].map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={alojamiento === a}
                onClick={() => setAlojamiento(a)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  alojamiento === a ? "border-marino-900 bg-marino-900 text-white" : "border-marino-950/15 text-marino-900 hover:border-marino-900"
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="boton boton-principal mt-6 w-full">
          <WhatsAppIcon className="size-[18px]" /> Consultar disponibilidad
        </button>
      </form>

    </div>
  );
}
