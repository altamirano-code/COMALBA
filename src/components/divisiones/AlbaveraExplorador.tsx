"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { MarcaDivision } from "@/components/divisiones/MarcaDivision";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
import { WhatsAppIcon } from "@/components/WhatsAppButton";
import { usePublicacionesPublicas } from "@/lib/almacenPublicaciones";
import { esRegreso, guardarEstado, leerEstado } from "@/lib/navegacion";
import { CATEGORIAS, ubicacionTexto } from "@/lib/publicaciones";
import { whatsappUrl, type Division } from "@/lib/site";

const TIPOS = CATEGORIAS;

/* Rangos del filtro de precio (MXN). Las propiedades con "Consultar precio" solo aparecen en "Todos". */
const RANGOS = [
  { id: "", texto: "Todos", min: 0, max: Infinity }, // Corto para que quepa en el celular
  { id: "1", texto: "Hasta $1 millón", min: 0, max: 1_000_000 },
  { id: "2", texto: "$1 a $2 millones", min: 1_000_000, max: 2_000_000 },
  { id: "4", texto: "$2 a $4 millones", min: 2_000_000, max: 4_000_000 },
  { id: "+", texto: "Más de $4 millones", min: 4_000_000, max: Infinity },
];

const enRango = (precio: number | null, rangoId: string) => {
  const rango = RANGOS.find((r) => r.id === rangoId);
  if (!rango || !rango.id) return true;
  return precio !== null && precio >= rango.min && precio <= rango.max;
};

const normalizar = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* Portada con buscador estilo portal + listado de propiedades en venta */
export function AlbaveraExplorador({ division }: { division: Division }) {
  const { publicaciones, cargando } = usePublicacionesPublicas();
  const propiedades = useMemo(() => publicaciones.filter((p) => p.seccion === "albavera"), [publicaciones]);
  const [tipo, setTipo] = useState("");
  const [zona, setZona] = useState("");
  const [precio, setPrecio] = useState("");
  const [filtro, setFiltro] = useState({ tipo: "", zona: "", precio: "" });
  // En lista se muestran de 3 en 3 y se avanza con las flechas
  const [pagina, setPagina] = useState(0);

  const visibles = useMemo(
    () =>
      propiedades.filter(
        (p) =>
          (!filtro.tipo || p.categoria === filtro.tipo) &&
          enRango(p.precio, filtro.precio) &&
          (!filtro.zona || normalizar(`${ubicacionTexto(p)} ${p.titulo} ${p.clave}`).includes(normalizar(filtro.zona))),
      ),
    [propiedades, filtro],
  );

  const POR_PAGINA = 3;
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const enPagina = visibles.slice(pagina * POR_PAGINA, pagina * POR_PAGINA + POR_PAGINA);

  // Al regresar de una propiedad, la página queda como la dejaste
  type Estado = { tipo: string; zona: string; precio: string; filtro: typeof filtro; pagina: number };
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const previo = esRegreso() ? leerEstado<Estado>("albavera") : null;
    if (previo) {
      setTipo(previo.tipo);
      setZona(previo.zona);
      setPrecio(previo.precio);
      setFiltro(previo.filtro);
      setPagina(previo.pagina);
    }
    setListo(true);
  }, []);
  useEffect(() => {
    if (listo) guardarEstado<Estado>("albavera", { tipo, zona, precio, filtro, pagina });
  }, [listo, tipo, zona, precio, filtro, pagina]);

  const irAPagina = (n: number) => {
    setPagina(Math.min(Math.max(n, 0), paginas - 1));
    document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const conteo = (t: string) => propiedades.filter((p) => (!t || p.categoria === t) && enRango(p.precio, filtro.precio)).length;

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    setFiltro({ tipo, zona: zona.trim(), precio });
    setPagina(0);
    document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const elegirTipo = (t: string) => {
    setTipo(t);
    setFiltro((f) => ({ ...f, tipo: t }));
    setPagina(0);
  };

  const rangoElegido = RANGOS.find((r) => r.id === filtro.precio && r.id);
  const mensajeAsesor = `Hola, busco ${filtro.tipo ? `${filtro.tipo.toLowerCase()} ` : "una propiedad "}en venta${filtro.zona ? ` en ${filtro.zona}` : ""}${rangoElegido ? ` (${rangoElegido.texto.toLowerCase()})` : ""}. ¿Me pueden enviar opciones?`;

  return (
    <>
      {/* Portada: la búsqueda es lo primero */}
      <section className="relative isolate overflow-hidden text-white">
        {/* Foto sin filtro; solo una sombra suave abajo, detrás del buscador */}
        <Image src="/images/propuesta.jpg" alt="" fill priority sizes="100vw" quality={90} className="-z-20 object-cover object-[50%_45%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-marino-950/35 to-transparent to-60%" />

        <div className="mx-auto flex max-w-6xl flex-col justify-end px-6 pb-10 pt-28 sm:min-h-[100svh] sm:justify-center sm:px-10 sm:pb-10 sm:pt-[calc(5.25rem+2.5rem)]">
          <MarcaDivision division={division} className="h-[4.5rem] w-32 shadow-xl shadow-black/30 sm:h-28 sm:w-48" />
          <h1 className="fade-up mt-5 max-w-3xl sm:mt-8 text-balance font-display text-4xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            Casas, departamentos y terrenos en venta en Morelos.
          </h1>
          <p className="mt-3 max-w-xl text-cuerpo-lg sm:mt-5 text-white/80">
            Busca entre las propiedades que publicamos o pide a un asesor que te envíe opciones a tu medida.
          </p>

          <div className="fade-up mt-6 [animation-delay:.15s] sm:mt-10">
            {/* Operaciones del grupo, como en un portal: cada una lleva a su división */}
            <div className="flex gap-1 text-sm font-bold">
              <span aria-current="page" className="rounded-t-xl bg-white px-4 py-2.5 text-marino-900 sm:px-5 sm:py-3">Comprar</span>
              <Link href="/civ-rentas" className="rounded-t-xl bg-marino-950/60 px-4 py-2.5 text-white/80 sm:px-5 sm:py-3 backdrop-blur transition hover:bg-marino-950/80 hover:text-white">
                Rentar
              </Link>
              <Link href="/#venta" className="rounded-t-xl bg-marino-950/60 px-4 py-2.5 text-white/80 sm:px-5 sm:py-3 backdrop-blur transition hover:bg-marino-950/80 hover:text-white">
                Vender
              </Link>
            </div>
            <form
              onSubmit={buscar}
              role="search"
              className="grid grid-cols-2 gap-1 rounded-b-2xl rounded-tr-2xl bg-white p-2 text-marino-900 shadow-2xl shadow-black/40 sm:gap-2 md:grid-cols-[1fr_1fr_1.4fr_auto]"
            >
              <label className="flex min-w-0 flex-col rounded-xl px-3 py-1.5 focus-within:bg-marfil sm:px-4 sm:py-2.5">
                <span className="text-xs font-semibold text-piedra">Tipo de inmueble</span>
                <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="mt-0.5 w-full min-w-0 bg-transparent text-[0.9375rem] font-semibold outline-none">
                  <option value="">Todos</option>
                  {TIPOS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="flex min-w-0 flex-col rounded-xl px-3 py-1.5 focus-within:bg-marfil sm:px-4 sm:py-2.5 md:border-l md:border-marino-950/10">
                <span className="text-xs font-semibold text-piedra">Precio</span>
                <select value={precio} onChange={(e) => setPrecio(e.target.value)} className="mt-0.5 w-full min-w-0 bg-transparent text-[0.9375rem] font-semibold outline-none">
                  {RANGOS.map((r) => (
                    <option key={r.id || "todos"} value={r.id}>
                      {r.texto}
                    </option>
                  ))}
                </select>
              </label>
              <label className="col-span-2 flex min-w-0 flex-col rounded-xl px-3 py-1.5 focus-within:bg-marfil sm:col-span-1 sm:px-4 sm:py-2.5 md:border-l md:border-marino-950/10">
                <span className="text-xs font-semibold text-piedra">Zona o colonia</span>
                <input
                  value={zona}
                  onChange={(e) => setZona(e.target.value)}
                  placeholder="Ej. Cuernavaca, Huitzilac"
                  className="mt-0.5 bg-transparent text-[0.9375rem] font-semibold outline-none placeholder:font-normal placeholder:text-piedra/70"
                />
              </label>
              <button
                type="submit"
                className="boton boton-principal col-span-2 px-8 md:col-span-1"
              >
                <Search size={18} /> Buscar
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Resultados */}
      <section id="resultados" className="scroll-mt-24 bg-marfil px-6 py-10 sm:px-10 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-3 border-b border-marino-950/10 pb-4 sm:gap-5 sm:pb-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold text-marino-900 sm:text-5xl">
                {cargando ? "Cargando propiedades…" : `${visibles.length} ${visibles.length === 1 ? "propiedad" : "propiedades"} en venta`}
              </h2>
              {(filtro.zona || rangoElegido) && (
                <p className="mt-2 text-sm text-piedra">
                  Resultados{filtro.zona && ` para “${filtro.zona}”`}{rangoElegido && ` · ${rangoElegido.texto}`}
                </p>
              )}
            </div>
            <div role="group" aria-label="Filtrar por tipo" className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 md:mx-0 md:px-0">
              {["", ...TIPOS].map((t) => (
                <button
                  key={t || "todas"}
                  type="button"
                  aria-pressed={filtro.tipo === t}
                  onClick={() => elegirTipo(t)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    filtro.tipo === t
                      ? "border-marino-900 bg-marino-900 text-white"
                      : "border-marino-950/15 bg-white text-marino-900 hover:border-marino-900"
                  }`}
                >
                  {t || "Todas"} <span className="opacity-60">{conteo(t)}</span>
                </button>
              ))}
            </div>
          </div>

          {visibles.length > 0 ? (
            <ul className="mt-5 grid gap-6 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
              {enPagina.map((p) => (
                <li key={p.id} className="flex">
                  <TarjetaPropiedad p={p} className="w-full" />
                </li>
              ))}
            </ul>
          ) : cargando ? (
            // Tarjetas de muestra con la misma forma que las reales: apartan el espacio mientras
            // se leen las publicaciones, para que el resto de la sección no salte al llegar.
            <ul aria-hidden="true" className="mt-5 grid gap-6 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <li key={i} className="animate-pulse overflow-hidden rounded-xl bg-white ring-1 ring-marino-950/10">
                  <div className="aspect-[4/3] bg-crema" />
                  <div className="p-5 sm:p-6">
                    <div className="h-8 w-40 rounded-md bg-crema" />
                    <div className="mt-3 h-11 w-3/4 rounded-md bg-crema" />
                    <div className="mt-2 h-5 w-1/2 rounded-md bg-crema" />
                    <div className="mt-5 border-t border-marino-950/10 pt-4">
                      <div className="h-5 w-2/3 rounded-md bg-crema" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-marino-950/20 bg-white p-6 sm:mt-8 sm:p-10 text-center">
              <p className="font-display text-2xl font-semibold text-marino-900">No hay publicaciones con esos filtros.</p>
              <p className="mt-2 text-sm text-piedra">Prueba con otro tipo, precio o zona, o pide a un asesor opciones que aún no publicamos.</p>
            </div>
          )}

          {/* Flechas de la lista: de 3 en 3 */}
          {paginas > 1 && (
            <nav aria-label="Páginas de resultados" className="mt-8 flex items-center justify-center gap-4 sm:mt-10">
              <button
                type="button"
                onClick={() => irAPagina(pagina - 1)}
                disabled={pagina === 0}
                aria-label="3 propiedades anteriores"
                className="grid size-12 place-items-center rounded-full border border-marino-950/15 bg-white text-marino-900 shadow-sm transition hover:bg-marino-900 hover:text-white disabled:pointer-events-none disabled:opacity-35"
              >
                <ChevronLeft size={20} />
              </button>
              <p aria-live="polite" className="min-w-36 text-center text-sm font-semibold text-marino-900">
                {pagina * POR_PAGINA + 1}–{Math.min((pagina + 1) * POR_PAGINA, visibles.length)} de {visibles.length}
              </p>
              <button
                type="button"
                onClick={() => irAPagina(pagina + 1)}
                disabled={pagina >= paginas - 1}
                aria-label="3 propiedades siguientes"
                className="grid size-12 place-items-center rounded-full border border-marino-950/15 bg-white text-marino-900 shadow-sm transition hover:bg-marino-900 hover:text-white disabled:pointer-events-none disabled:opacity-35"
              >
                <ChevronRight size={20} />
              </button>
            </nav>
          )}

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-marino-900 p-5 text-white sm:mt-10 sm:flex-row sm:items-center sm:gap-5 sm:p-8">
            <p className="max-w-lg text-cuerpo text-white/80">
              Tenemos más inmuebles de los que publicamos. Cuéntanos qué buscas y te enviamos opciones.
            </p>
            <a
              href={whatsappUrl(mensajeAsesor, division.telefono)}
              target="_blank"
              rel="noreferrer"
              className="boton boton-dorado shrink-0"
            >
              <WhatsAppIcon className="size-4" /> Pedir opciones a un asesor
            </a>
          </div>
          <p className="mt-4 text-xs text-piedra">Precios aproximados y sujetos a cambios. Confirma disponibilidad con un asesor.</p>
        </div>
      </section>
    </>
  );
}
