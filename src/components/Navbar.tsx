"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Landmark, Menu, X } from "lucide-react";
import { ajustesDiseno, contacto, divisiones, formatearTelefono, navegacion, whatsappUrl } from "@/lib/site";

/* ---------- Menú ---------- */
const SERVICIOS = "servicios";
/* Orden y nombres del menú: sin "Inicio" (lo lleva el logo) y "La empresa" más corto */
const ORDEN = ["propiedades", SERVICIOS, "venta", "valuacion", "empresa", "contacto"];
const NOMBRES: Record<string, string> = { empresa: "La empresa" };
const enlaces = ORDEN.map((id) => {
  if (id === SERVICIOS) return null;
  const item = navegacion.find((n) => n.id === id);
  return item ? { ...item, label: NOMBRES[id] ?? item.label } : null;
});

const MENSAJE = "Hola, me interesa conocer más sobre Grupo Comalba.";

const estadosEnlace =
  "focus-visible:rounded-[1px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-arena-200 focus-visible:transition-none active:text-arena-200";
const estadosFila = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:transition-none";

function LogoDivision({ logo, chico }: { logo?: string; chico?: boolean }) {
  const caja = chico ? "h-9 w-12" : "h-[2.625rem] w-[3.75rem]";
  return (
    <span className={`grid ${caja} shrink-0 place-items-center rounded-[3px] border border-tinta/10 bg-white p-1`}>
      {logo ? (
        <Image src={logo} alt="" width={120} height={84} className="h-auto max-h-full w-auto max-w-full object-contain" />
      ) : (
        <Landmark size={chico ? 16 : 19} strokeWidth={1.7} className="text-dorado-600" />
      )}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const esInicio = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [movilAbierto, setMovilAbierto] = useState(false);
  const [movilServicios, setMovilServicios] = useState(false);
  const [activo, setActivo] = useState("inicio");
  const zonaServicios = useRef<HTMLLIElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const botonServicios = useRef<HTMLButtonElement>(null);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abiertoPorEncima = useRef(0);

  /* Transparente sobre la portada del inicio; sólida al bajar y en las demás páginas */
  useEffect(() => {
    const alBajar = () => setScrolled(window.scrollY > 40);
    alBajar();
    window.addEventListener("scroll", alBajar, { passive: true });
    return () => window.removeEventListener("scroll", alBajar);
  }, []);

  /* Resalta la sección visible en la página de inicio */
  useEffect(() => {
    if (!esInicio) return;
    const secciones = [...navegacion.map((n) => n.id), "divisiones"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observador = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setActivo(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    secciones.forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, [esInicio]);

  /* Escape cierra y regresa el foco; un clic fuera cierra el panel */
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanelAbierto((abierto) => {
        if (abierto) botonServicios.current?.focus();
        return false;
      });
      setMovilAbierto((abierto) => {
        if (abierto) botonMenu.current?.focus();
        return false;
      });
    };
    const alPresionar = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!zonaServicios.current?.contains(t) && !panel.current?.contains(t)) setPanelAbierto(false);
    };
    document.addEventListener("keydown", alTeclear);
    document.addEventListener("mousedown", alPresionar);
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.removeEventListener("mousedown", alPresionar);
    };
  }, []);

  /* La página no se mueve detrás del menú móvil; al cerrarlo, Servicios se pliega */
  useEffect(() => {
    document.body.style.overflow = movilAbierto ? "hidden" : "";
    if (!movilAbierto) setMovilServicios(false);
    return () => {
      document.body.style.overflow = "";
    };
  }, [movilAbierto]);

  const entrarServicios = () => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (temporizador.current) clearTimeout(temporizador.current);
    if (!panelAbierto) abiertoPorEncima.current = Date.now();
    setPanelAbierto(true);
  };
  const salirServicios = () => {
    temporizador.current = setTimeout(() => setPanelAbierto(false), 160);
  };
  const clicServicios = () => {
    /* Si el mouse acaba de abrirlo, el clic no lo vuelve a cerrar */
    if (Date.now() - abiertoPorEncima.current < 600) return;
    setPanelAbierto((v) => !v);
  };

  const divisionActual = divisiones.find((d) => pathname === `/${d.slug}`);
  const marcada = ajustesDiseno.marcarDivisionActiva ? divisionActual : undefined;
  const serviciosActivo = Boolean(divisionActual) || (esInicio && activo === "divisiones");
  const solida = scrolled || movilAbierto || panelAbierto || !esInicio;

  const claseEnlace = (id: string) => {
    const actual = esInicio && activo === id;
    return `relative inline-flex items-center gap-2 whitespace-nowrap py-3 text-[0.9375rem] font-medium transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:bg-dorado-400 after:transition-transform after:duration-300 ${estadosEnlace} ${
      actual ? "text-white after:scale-x-100" : "text-white/75 hover:text-white after:scale-x-0 hover:after:scale-x-100"
    }`;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      <div
        className={`border-b transition-colors duration-300 ${
          solida ? "border-dorado-600 bg-marino-950" : "border-white/20 bg-transparent"
        }`}
      >
        <nav aria-label="Navegación principal" className="px-6 sm:px-10">
          <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-2 sm:h-[5.25rem] lg:gap-10">
            {/* Marca */}
            <Link
              href="/#inicio"
              aria-label="Grupo Comalba, inicio"
              onClick={() => setMovilAbierto(false)}
              className="flex shrink-0 items-center gap-3 rounded-[3px] sm:gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-arena-200 focus-visible:transition-none"
            >
              {/* Versión con letras blancas: sin fondo, las letras oscuras del logo original no se leen sobre el marino */}
              <Image src="/logos/comalba-intro-claro.webp" alt="" width={960} height={587} priority sizes="118px" className="h-14 w-auto sm:h-[4.5rem]" />
              <span className="border-l border-white/20 pl-3 leading-none sm:pl-4">
                <strong className="block font-marca text-[1.1875rem] font-semibold tracking-[0.06em] sm:text-[1.5625rem]">COMALBA</strong>
                <small className="mt-1 block text-[0.75rem] text-white/60 sm:text-[0.78rem]">Grupo inmobiliario</small>
              </span>
            </Link>

            {/* Menú de escritorio */}
            <ul className="ml-auto hidden items-center gap-8 lg:flex">
              {ORDEN.map((id, i) => {
                if (id === SERVICIOS) {
                  return (
                    <li key={id} ref={zonaServicios} onMouseEnter={entrarServicios} onMouseLeave={salirServicios}>
                      <button
                        ref={botonServicios}
                        type="button"
                        aria-expanded={panelAbierto}
                        aria-controls="panel-servicios"
                        aria-label={marcada ? `Servicios (estás en ${marcada.nombreCorto})` : undefined}
                        onClick={clicServicios}
                        className={`relative inline-flex items-center gap-2 whitespace-nowrap py-3 text-[0.9375rem] font-medium transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:transition-transform after:duration-300 ${estadosEnlace} ${
                          marcada
                            ? "text-arena-300 after:scale-x-100 after:bg-arena-300"
                            : serviciosActivo || panelAbierto
                              ? "text-white after:scale-x-100 after:bg-dorado-400"
                              : "text-white/75 hover:text-white after:scale-x-0 after:bg-dorado-400 hover:after:scale-x-100"
                        }`}
                      >
                        Servicios
                        <ChevronDown size={15} className={`transition-transform duration-300 ${panelAbierto ? "rotate-180" : ""}`} />
                      </button>
                    </li>
                  );
                }
                const item = enlaces[i];
                if (!item) return null;
                return (
                  <li key={id}>
                    <Link href={item.href} className={claseEnlace(item.id)}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Acción */}
            <a
              href={whatsappUrl(MENSAJE)}
              target="_blank"
              rel="noreferrer"
              className="boton boton-dorado hidden whitespace-nowrap xl:inline-flex"
            >
              Hablar con un asesor
            </a>

            {/* Botón del menú móvil */}
            <button
              ref={botonMenu}
              type="button"
              aria-expanded={movilAbierto}
              aria-controls="menu-movil"
              aria-label={movilAbierto ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setMovilAbierto((v) => !v)}
              className="ml-auto grid size-[2.875rem] place-items-center rounded-[3px] border border-white/20 transition-colors hover:bg-white/10 active:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-arena-200 focus-visible:transition-none lg:hidden"
            >
              {movilAbierto ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Panel de servicios (escritorio) */}
      <div
        ref={panel}
        id="panel-servicios"
        role="region"
        aria-label="Servicios del grupo"
        onMouseEnter={entrarServicios}
        onMouseLeave={salirServicios}
        className={`absolute inset-x-0 top-full hidden border-b border-tinta/10 bg-marfil px-6 text-tinta shadow-2xl shadow-black/20 transition-[opacity,transform] duration-300 sm:px-10 lg:block ${
          panelAbierto ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0"
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_18.75rem] gap-12 pb-10 pt-9">
          <div>
            <h2 className="mb-5 text-balance font-marca text-[1.625rem] font-semibold">Seis empresas, un mismo equipo</h2>
            <ul className="grid grid-cols-3 border-t border-tinta/10">
              {divisiones.map((d) => {
                const esActual = marcada?.slug === d.slug;
                return (
                  <li key={d.slug} className="border-b border-tinta/10">
                    <Link
                      href={`/${d.slug}`}
                      onClick={() => setPanelAbierto(false)}
                      aria-current={esActual ? "page" : undefined}
                      className={`flex items-center gap-4 p-4 px-3 transition-colors duration-150 hover:bg-crema active:bg-crema/70 focus-visible:outline-dorado-600 ${estadosFila} ${
                        esActual ? "bg-crema" : ""
                      }`}
                    >
                      <LogoDivision logo={d.logo} />
                      <span className="min-w-0">
                        <strong className="block text-[0.9375rem] font-semibold">{d.nombre}</strong>
                        <span className="mt-1 block text-[0.84rem] text-piedra">{d.etiqueta}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <aside className="self-start border-l border-tinta/10 pl-8">
            <p className="mb-2 text-base font-semibold">¿No sabes cuál te atiende?</p>
            <p className="mb-5 text-[0.9375rem] leading-relaxed text-piedra">
              Cuéntanos qué necesitas y te ponemos en contacto con el asesor indicado.
            </p>
            <Link
              href="/#divisiones"
              onClick={() => setPanelAbierto(false)}
              className="inline-flex border-b border-current pb-0.5 text-[0.9375rem] font-semibold text-dorado-600 transition-colors hover:text-tinta focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-dorado-600 focus-visible:transition-none"
            >
              Ver todos los servicios
            </Link>
          </aside>
        </div>
      </div>

      {/* Menú móvil */}
      <div
        id="menu-movil"
        className={`fixed inset-x-0 bottom-0 top-[4.5rem] overflow-y-auto bg-marino-950 px-6 pb-8 pt-2 transition-opacity duration-300 sm:top-[5.25rem] lg:hidden ${
          movilAbierto ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {ORDEN.map((id, i) => {
          if (id === SERVICIOS) {
            return (
              <div key={id}>
                <button
                  type="button"
                  aria-expanded={movilServicios}
                  onClick={() => setMovilServicios((v) => !v)}
                  className={`flex min-h-14 w-full items-center justify-between border-b border-white/15 text-left text-lg font-medium active:text-arena-200 focus-visible:outline-arena-200 ${estadosFila}`}
                >
                  <span>
                    Servicios
                    {marcada && <span className="text-arena-300">: {marcada.nombreCorto}</span>}
                  </span>
                  <ChevronDown size={19} className={`transition-transform duration-300 ${movilServicios ? "rotate-180" : ""}`} />
                </button>
                <div className={`grid transition-[grid-template-rows] duration-300 ${movilServicios ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    {divisiones.map((d) => (
                      <Link
                        key={d.slug}
                        href={`/${d.slug}`}
                        onClick={() => setMovilAbierto(false)}
                        aria-current={marcada?.slug === d.slug ? "page" : undefined}
                        className={`flex min-h-12 items-center gap-3 border-b border-white/15 py-2 pl-4 text-base text-white/80 active:text-arena-200 focus-visible:outline-arena-200 ${estadosFila} ${
                          marcada?.slug === d.slug ? "text-arena-300" : ""
                        }`}
                      >
                        <LogoDivision logo={d.logo} chico />
                        {d.nombre}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          }
          const item = enlaces[i];
          if (!item) return null;
          return (
            <Link
              key={id}
              href={item.href}
              onClick={() => setMovilAbierto(false)}
              className={`flex min-h-14 items-center border-b border-white/15 text-lg font-medium active:text-arena-200 focus-visible:outline-arena-200 ${estadosFila}`}
            >
              {item.label}
            </Link>
          );
        })}

        <a
          href={whatsappUrl(MENSAJE)}
          target="_blank"
          rel="noreferrer"
          className="boton boton-dorado mt-6 w-full"
        >
          Hablar con un asesor
        </a>
        <p className="mt-6 text-[0.9375rem] leading-[1.9] text-white/60">
          <a href={`tel:${contacto.telefono}`} className="rounded-[2px] font-medium text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arena-200">
            {formatearTelefono(contacto.telefono)}
          </a>
          <br />
          <a href={`mailto:${contacto.correo}`} className="rounded-[2px] font-medium text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arena-200">
            {contacto.correo}
          </a>
          <br />
          {contacto.ubicacion}
        </p>
      </div>
    </header>
  );
}
