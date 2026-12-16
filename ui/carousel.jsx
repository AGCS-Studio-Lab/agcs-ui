"use client";
// AGCS UI — Carousel v0.1. Diapositivas en fila con scroll-snap, hecho a mano
// (sin embla). Se recorre deslizando, con Anterior y Siguiente o con las
// flechas del teclado. Anterior y Siguiente son botones de ícono de 44 × 44
// de ui/button.css, con chevron, aria-label y tooltip; sin `loop`, en el
// primer y el último paso el que no aplica queda deshabilitado.
//
// Accesibilidad (patrón carousel de WAI-ARIA): el carrusel es role="region"
// con aria-roledescription="carrusel"; cada diapositiva es role="group" con
// aria-roledescription="diapositiva" y «N de M». Nunca avanza solo.
//
//   <Carousel aria-label="Proyectos destacados">
//     <CarouselContent>
//       <CarouselItem>…</CarouselItem>
//     </CarouselContent>
//     <CarouselPrevious />
//     <CarouselNext />
//   </Carousel>
//
// Las CarouselItem van como hijos directos de CarouselContent. Importa
// ui/carousel.css y ui/button.css después de tokens/colors.css.
import { Children, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useImperativeHandle,
  useMemo, useRef, useState } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {object} CarouselApi
 * @property {() => void} scrollPrev
 * @property {() => void} scrollNext
 * @property {(index: number) => void} scrollTo
 * @property {() => number} selectedScrollSnap
 * @property {() => boolean} canScrollPrev
 * @property {() => boolean} canScrollNext
 *
 * @typedef {object} CarouselState
 * @property {"horizontal" | "vertical"} orientation
 * @property {number} index
 * @property {number} count
 * @property {(count: number) => void} setCount
 * @property {import("react").RefObject<HTMLDivElement | null>} viewportRef
 * @property {(index: number) => void} scrollTo
 * @property {() => void} scrollPrev
 * @property {() => void} scrollNext
 * @property {boolean} canPrev
 * @property {boolean} canNext
 * @property {(index: number) => void} sync
 */

/** @type {import("react").Context<CarouselState | null>} */
const CarouselContext = createContext(/** @type {CarouselState | null} */ (null));
/** @type {import("react").Context<{ index: number, count: number } | null>} */
const ItemContext = createContext(/** @type {{ index: number, count: number } | null} */ (null));

/** @param {string} name */
function useCarousel(name) {
  const state = useContext(CarouselContext);
  if (!state) throw new Error(`${name} va dentro de <Carousel>.`);
  return state;
}

const reducedMotion = () => typeof window !== "undefined"
  && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * @typedef {object} CarouselOwnProps
 * @property {"horizontal" | "vertical"} [orientation] Por defecto horizontal.
 * @property {{ loop?: boolean }} [opts] `loop`: después de la última vuelve a la primera.
 * @property {(api: CarouselApi) => void} [setApi] Recibe los métodos para moverlo desde afuera.
 * @property {(index: number) => void} [onIndexChange] Recibe la diapositiva actual, desde 0.
 */
export const Carousel = forwardRef(
  /** @param {CarouselOwnProps & import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Carousel({ orientation = "horizontal", opts, setApi, onIndexChange, className, onKeyDown, children, ...rest }, ref) {
    const viewportRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    const [index, setIndex] = useState(0);
    const [count, setCount] = useState(0);
    const loop = Boolean(opts?.loop);
    const indexRef = useRef(index);
    indexRef.current = index;
    const onIndexRef = useRef(onIndexChange);
    onIndexRef.current = onIndexChange;

    const sync = useCallback((/** @type {number} */ next) => {
      if (next === indexRef.current) return;
      indexRef.current = next;
      setIndex(next);
      onIndexRef.current?.(next);
    }, []);

    const scrollTo = useCallback((/** @type {number} */ target) => {
      if (!count) return;
      const next = loop ? (target + count) % count : Math.min(count - 1, Math.max(0, target));
      const viewport = viewportRef.current;
      const item = viewport?.querySelectorAll(":scope > .agcs-carousel__content > .agcs-carousel__item")[next];
      if (viewport && item instanceof HTMLElement && typeof viewport.scrollTo === "function") {
        viewport.scrollTo({
          [orientation === "horizontal" ? "left" : "top"]: orientation === "horizontal" ? item.offsetLeft : item.offsetTop,
          behavior: reducedMotion() ? "auto" : "smooth",
        });
      }
      sync(next);
    }, [count, loop, orientation, sync]);

    const canPrev = loop ? count > 1 : index > 0;
    const canNext = loop ? count > 1 : index < count - 1;
    const scrollPrev = useCallback(() => scrollTo(indexRef.current - 1), [scrollTo]);
    const scrollNext = useCallback(() => scrollTo(indexRef.current + 1), [scrollTo]);

    // Los métodos leen siempre lo último (loop, orientación, conteo): una API
    // guardada afuera no se queda con las opciones de antes. Se publica de
    // nuevo cuando cambia algo que se ve desde afuera.
    const latest = useRef({ scrollTo, scrollPrev, scrollNext, canPrev, canNext });
    latest.current = { scrollTo, scrollPrev, scrollNext, canPrev, canNext };
    const api = useMemo(() => /** @type {CarouselApi} */ ({
      scrollPrev: () => latest.current.scrollPrev(),
      scrollNext: () => latest.current.scrollNext(),
      scrollTo: (target) => latest.current.scrollTo(target),
      selectedScrollSnap: () => indexRef.current,
      canScrollPrev: () => latest.current.canPrev,
      canScrollNext: () => latest.current.canNext,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [index, count, loop, orientation]);
    useEffect(() => { setApi?.(api); }, [setApi, api]);

    const rootRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    useImperativeHandle(ref, () => /** @type {HTMLDivElement} */ (rootRef.current));

    return (
      <CarouselContext.Provider value={{ orientation, index, count, setCount, viewportRef, scrollTo, scrollPrev,
        scrollNext, canPrev, canNext, sync }}>
        <div {...rest} ref={rootRef} role="region" aria-roledescription="carrusel"
          className={cx("agcs-carousel", className)} data-orientation={orientation}
          onKeyDownCapture={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            const target = /** @type {HTMLElement} */ (event.target);
            if (target.closest("input, textarea, select, [contenteditable='true']")) return;
            const back = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
            const forward = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
            if (event.key === back) { event.preventDefault(); scrollPrev(); }
            else if (event.key === forward) { event.preventDefault(); scrollNext(); }
          }}>
          {children}
        </div>
      </CarouselContext.Provider>
    );
  },
);

/** El visor con scroll-snap y la fila de diapositivas. */
export const CarouselContent = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CarouselContent({ className, children, ...rest }, ref) {
    const { viewportRef, setCount, sync, orientation } = useCarousel("CarouselContent");
    const items = Children.toArray(children).filter(isValidElement);
    const count = items.length;
    useEffect(() => { setCount(count); }, [count, setCount]);
    const frame = useRef(0);
    return (
      <div ref={viewportRef} className="agcs-carousel__viewport"
        onScroll={(event) => {
          // Al deslizar, la diapositiva actual es la más cercana al inicio del visor.
          const viewport = event.currentTarget;
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => {
            const slides = [...viewport.querySelectorAll(":scope > .agcs-carousel__content > .agcs-carousel__item")];
            if (!slides.length) return;
            const position = orientation === "horizontal" ? viewport.scrollLeft : viewport.scrollTop;
            let best = 0;
            slides.forEach((slide, index) => {
              const start = orientation === "horizontal" ? /** @type {HTMLElement} */ (slide).offsetLeft : /** @type {HTMLElement} */ (slide).offsetTop;
              const bestStart = orientation === "horizontal" ? /** @type {HTMLElement} */ (slides[best]).offsetLeft : /** @type {HTMLElement} */ (slides[best]).offsetTop;
              if (Math.abs(start - position) < Math.abs(bestStart - position)) best = index;
            });
            sync(best);
          });
        }}>
        <div {...rest} ref={ref} className={cx("agcs-carousel__content", className)} aria-live="polite">
          {items.map((child, index) => (
            <ItemContext.Provider key={child.key ?? index} value={{ index, count }}>{child}</ItemContext.Provider>
          ))}
        </div>
      </div>
    );
  },
);

/** Una diapositiva: role="group" con «N de M». */
export const CarouselItem = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CarouselItem({ className, ...rest }, ref) {
    const item = useContext(ItemContext);
    if (!item) throw new Error("CarouselItem va dentro de <CarouselContent>.");
    return (
      <div aria-label={`${item.index + 1} de ${item.count}`} {...rest} ref={ref} role="group"
        aria-roledescription="diapositiva" className={cx("agcs-carousel__item", className)} />
    );
  },
);

/** @param {{ dir: "prev" | "next", orientation: "horizontal" | "vertical" }} props */
function Chevron({ dir, orientation }) {
  const horizontal = orientation === "horizontal";
  const path = dir === "prev" ? (horizontal ? "m15 18-6-6 6-6" : "m18 15-6-6-6 6") : (horizontal ? "m9 18 6-6-6-6" : "m6 9 6 6 6-6");
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true" focusable="false"><path d={path} /></svg>
  );
}

/**
 * @param {"prev" | "next"} dir
 * @param {string} name
 * @param {string} label
 */
function step(dir, name, label) {
  return forwardRef(
    /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
    function CarouselStep({ className, onClick, disabled, "aria-label": ariaLabel = label, ...rest }, ref) {
      const carousel = useCarousel(name);
      const possible = dir === "prev" ? carousel.canPrev : carousel.canNext;
      return (
        <button type="button" data-tip={ariaLabel} {...rest} ref={ref} aria-label={ariaLabel}
          className={cx("agcs-button agcs-button--icon", `agcs-carousel__${dir === "prev" ? "previous" : "next"}`, className)}
          disabled={disabled || !possible}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) (dir === "prev" ? carousel.scrollPrev : carousel.scrollNext)();
          }}>
          <Chevron dir={dir} orientation={carousel.orientation} />
        </button>
      );
    },
  );
}

export const CarouselPrevious = step("prev", "CarouselPrevious", "Diapositiva anterior");
export const CarouselNext = step("next", "CarouselNext", "Diapositiva siguiente");
