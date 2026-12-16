"use client";
// AGCS UI — Resizable v0.1. Paneles que se reparten el ancho (o el alto) y un
// separador que los cambia de tamaño. Hecho a mano, sin dependencias.
//
// El separador es role="separator" con aria-valuenow (el tamaño del panel de
// antes, en %), aria-valuemin y aria-valuemax; se enfoca con Tab. Flechas:
// 5 %; Inicio y Fin: el mínimo y el máximo del panel de antes. Con el puntero
// se arrastra. Línea de 1 px en --rule; en hover y con el foco, en tinta.
// `withHandle` agrega un agarre de 8 × 24 px.
//
//   <ResizablePanelGroup direction="horizontal">
//     <ResizablePanel defaultSize={30} minSize={20}>Lista</ResizablePanel>
//     <ResizableHandle withHandle />
//     <ResizablePanel defaultSize={70}>Detalle</ResizablePanel>
//   </ResizablePanelGroup>
//
// Los paneles y separadores van como hijos directos del grupo, alternados.
// Importa ui/resizable.css después de tokens/colors.css.
import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useImperativeHandle, useLayoutEffect,
  useRef, useState } from "react";
import { cx } from "./utils.js";

const STEP = 5;
const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * @typedef {"horizontal" | "vertical"} Direction
 * @typedef {{ id: string, min: number, max: number, def: number | null }} PanelInfo
 * @typedef {object} GroupState
 * @property {Direction} direction
 * @property {Record<string, number>} sizes Tamaño de cada panel en %, por id.
 * @property {() => () => void} register Avisa que un panel entró; devuelve la baja.
 * @property {(handle: HTMLElement, next: number) => void} setBefore Fija el tamaño del panel anterior a un separador.
 * @property {() => HTMLElement | null} root
 */

/** @type {import("react").Context<GroupState | null>} */
const GroupContext = createContext(/** @type {GroupState | null} */ (null));

/** @param {string} name */
function useGroup(name) {
  const state = useContext(GroupContext);
  if (!state) throw new Error(`${name} va dentro de <ResizablePanelGroup>.`);
  return state;
}

/** @param {Element | null} el @returns {PanelInfo | null} */
function info(el) {
  if (!(el instanceof HTMLElement) || !el.hasAttribute("data-agcs-panel")) return null;
  const { panelId = "", minSize, maxSize, defaultSize } = el.dataset;
  return {
    id: panelId,
    min: minSize === undefined ? 0 : Number(minSize),
    max: maxSize === undefined ? 100 : Number(maxSize),
    def: defaultSize === undefined ? null : Number(defaultSize),
  };
}
const round = (/** @type {number} */ n) => Math.round(n * 100) / 100;

/**
 * @typedef {object} GroupOwnProps
 * @property {Direction} [direction] horizontal (paneles lado a lado, por defecto) o vertical.
 * @property {(sizes: number[]) => void} [onLayout] Recibe los tamaños, en %, en el orden de los paneles.
 */
/**
 * Lleva cada tamaño a su minSize y maxSize y reparte la diferencia entre los
 * paneles que tienen lugar: primero los que no traen defaultSize.
 * @param {PanelInfo[]} list @param {number[]} sizes en %, suman 100
 */
function fit(list, sizes) {
  let out = sizes.slice();
  for (let pass = 0; pass <= list.length; pass++) {
    out = out.map((size, index) => Math.min(list[index].max, Math.max(list[index].min, size)));
    const diff = 100 - out.reduce((sum, size) => sum + size, 0);
    if (Math.abs(diff) < 0.01) break;
    const room = (/** @type {number} */ index) => (diff > 0 ? out[index] < list[index].max : out[index] > list[index].min);
    const all = list.map((_, index) => index).filter(room);
    const loose = all.filter((index) => list[index].def === null);
    const takers = loose.length ? loose : all;
    if (!takers.length) break;
    for (const index of takers) out[index] += diff / takers.length;
  }
  return out;
}

export const ResizablePanelGroup = forwardRef(
  /** @param {GroupOwnProps & import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ResizablePanelGroup({ direction = "horizontal", onLayout, className, children, ...rest }, ref) {
    const rootRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    useImperativeHandle(ref, () => /** @type {HTMLDivElement} */ (rootRef.current));
    const [sizes, setSizes] = useState(/** @type {Record<string, number>} */ ({}));
    const [members, setMembers] = useState(0);
    const sizesRef = useRef(sizes);
    sizesRef.current = sizes;
    const onLayoutRef = useRef(onLayout);
    onLayoutRef.current = onLayout;

    const panels = useCallback(() => [...(rootRef.current?.children ?? [])].map(info)
      .filter(/** @returns {p is PanelInfo} */ (p) => p !== null), []);

    /** @param {Record<string, number>} next */
    const commit = useCallback((next) => {
      setSizes(next);
      onLayoutRef.current?.(panels().map((panel) => next[panel.id]));
    }, [panels]);

    // Al entrar o salir un panel se reparte de nuevo: los que traen
    // defaultSize lo conservan y el resto se divide en partes iguales.
    useClientLayoutEffect(() => {
      const list = panels();
      if (!list.length) return;
      const known = sizesRef.current;
      if (list.length === Object.keys(known).length && list.every((panel) => panel.id in known)) return;
      const fixed = list.reduce((sum, panel) => sum + (panel.def ?? 0), 0);
      const loose = list.filter((panel) => panel.def === null).length;
      const share = loose ? Math.max(0, 100 - fixed) / loose : 0;
      const raw = list.map((panel) => panel.def ?? share);
      const total = raw.reduce((sum, size) => sum + size, 0) || 1;
      const fitted = fit(list, raw.map((size) => (size / total) * 100));
      commit(Object.fromEntries(list.map((panel, index) => [panel.id, round(fitted[index])])));
    }, [members, panels, commit]);

    const register = useCallback(() => {
      setMembers((count) => count + 1);
      return () => setMembers((count) => count + 1);
    }, []);

    const setBefore = useCallback(
      /** @param {HTMLElement} handle @param {number} target */
      (handle, target) => {
        const before = info(handle.previousElementSibling);
        const after = info(handle.nextElementSibling);
        if (!before || !after) return;
        const current = sizesRef.current;
        const a = current[before.id] ?? 0;
        const b = current[after.id] ?? 0;
        const pair = a + b;
        const low = Math.max(before.min, pair - after.max);
        const high = Math.min(before.max, pair - after.min);
        const next = round(Math.min(high, Math.max(low, target)));
        if (next === a) return;
        commit({ ...current, [before.id]: next, [after.id]: round(pair - next) });
      },
      [commit],
    );

    return (
      <GroupContext.Provider value={{ direction, sizes, register, setBefore, root: () => rootRef.current }}>
        <div {...rest} ref={rootRef} className={cx("agcs-resizable", className)} data-direction={direction}>
          {children}
        </div>
      </GroupContext.Provider>
    );
  },
);

/**
 * @typedef {object} PanelOwnProps
 * @property {number} [defaultSize] Tamaño inicial en %. Sin él, el panel toma una parte igual de lo que sobra.
 * @property {number} [minSize] Mínimo en %. Por defecto 0.
 * @property {number} [maxSize] Máximo en %. Por defecto 100.
 */
export const ResizablePanel = forwardRef(
  /** @param {PanelOwnProps & import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ResizablePanel({ defaultSize, minSize, maxSize, id, className, style, children, ...rest }, ref) {
    const group = useGroup("ResizablePanel");
    const auto = useId();
    const panelId = id ?? auto;
    const { register } = group;
    useClientLayoutEffect(() => register(), [register]);
    const size = group.sizes[panelId] ?? defaultSize ?? 1;
    return (
      <div {...rest} ref={ref} id={panelId} className={cx("agcs-resizable__panel", className)}
        data-agcs-panel="" data-panel-id={panelId} data-default-size={defaultSize} data-min-size={minSize}
        data-max-size={maxSize} style={{ ...style, flex: `${size} 1 0px` }}>
        {children}
      </div>
    );
  },
);

/**
 * @typedef {object} HandleOwnProps
 * @property {boolean} [withHandle] Muestra el agarre de 8 × 24 px.
 */
export const ResizableHandle = forwardRef(
  /** @param {HandleOwnProps & import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ResizableHandle({ withHandle = false, className, onKeyDown, onPointerDown, ...rest }, ref) {
    const group = useGroup("ResizableHandle");
    const handleRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    useImperativeHandle(ref, () => /** @type {HTMLDivElement} */ (handleRef.current));
    const [before, setBeforeInfo] = useState(/** @type {PanelInfo | null} */ (null));
    const drag = useRef(/** @type {{ pointer: number, start: number, from: number, length: number } | null} */ (null));
    const horizontal = group.direction === "horizontal";

    // El panel de antes se lee del DOM: es el hermano anterior del separador.
    useClientLayoutEffect(() => {
      const next = info(handleRef.current?.previousElementSibling ?? null);
      if (next?.id !== before?.id || next?.min !== before?.min || next?.max !== before?.max) setBeforeInfo(next);
    });

    const now = before ? group.sizes[before.id] : undefined;
    const move = (/** @type {number} */ target) => { if (handleRef.current) group.setBefore(handleRef.current, target); };

    return (
      <div {...rest} ref={handleRef} role="separator" tabIndex={0}
        className={cx("agcs-resizable__handle", className)}
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-controls={before?.id} aria-valuenow={now === undefined ? undefined : Math.round(now)}
        aria-valuemin={before?.min ?? 0} aria-valuemax={before?.max ?? 100}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || now === undefined || !before) return;
          const back = horizontal ? "ArrowLeft" : "ArrowUp";
          const forward = horizontal ? "ArrowRight" : "ArrowDown";
          const target = event.key === back ? now - STEP : event.key === forward ? now + STEP
            : event.key === "Home" ? before.min : event.key === "End" ? before.max : null;
          if (target === null) return;
          event.preventDefault();
          move(target);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.defaultPrevented || event.button !== 0 || now === undefined) return;
          const rect = group.root()?.getBoundingClientRect();
          const length = rect ? (horizontal ? rect.width : rect.height) : 0;
          if (!length) return;
          event.preventDefault();
          event.currentTarget.focus();
          event.currentTarget.setPointerCapture?.(event.pointerId);
          drag.current = { pointer: event.pointerId, start: horizontal ? event.clientX : event.clientY, from: now, length };
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state || state.pointer !== event.pointerId) return;
          const position = horizontal ? event.clientX : event.clientY;
          move(state.from + ((position - state.start) / state.length) * 100);
        }}
        onPointerUp={(event) => {
          if (drag.current?.pointer !== event.pointerId) return;
          drag.current = null;
          event.currentTarget.releasePointerCapture?.(event.pointerId);
        }}
        onPointerCancel={() => { drag.current = null; }}>
        {withHandle ? <span className="agcs-resizable__grip" aria-hidden="true" /> : null}
      </div>
    );
  },
);
