"use client";
// AGCS UI — Message Scroller v0.1. El marco con scroll de una conversación.
// Si la persona está abajo, sigue lo que llega (un mensaje nuevo o una
// respuesta que crece); si subió a leer, no la mueve y aparece el botón de
// ícono «Ir al final» (44 × 44, ui/button.css, con tooltip). El salto es
// instantáneo: sin desplazamiento animado.
//
//   <MessageScroller className="h-full">          crea su propio estado
//     <MessageScrollerViewport>
//       <MessageScrollerContent>                   role="log", aria-live="polite"
//         <MessageScrollerItem messageId="m1">…</MessageScrollerItem>
//       </MessageScrollerContent>
//     </MessageScrollerViewport>
//     <MessageScrollerButton />
//   </MessageScroller>
//
// Para saltar desde fuera del marco, envuelve todo en
// MessageScrollerProvider y usa useMessageScroller(). Llena a su padre: va
// dentro de un contenedor con alto. Importa ui/message-scroller.css y
// ui/button.css después de tokens/colors.css.
import {
  createContext, forwardRef, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState,
} from "react";
import { cx } from "./utils.js";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** A menos de esto del borde cuenta como estar en el borde. */
const EDGE = 8;

/**
 * @typedef {object} ScrollerState
 * @property {import("react").MutableRefObject<HTMLDivElement | null>} viewportRef
 * @property {import("react").MutableRefObject<boolean>} following
 * @property {boolean} autoScroll
 * @property {"start" | "end"} defaultScrollPosition
 * @property {{ start: boolean, end: boolean }} scrollable Si se puede ir hacia el inicio o hacia el final.
 * @property {() => { start: boolean, end: boolean }} measure
 * @property {() => void} scrollToEnd
 * @property {() => void} scrollToStart
 * @property {(messageId: string) => void} scrollToMessage
 */

/** @type {import("react").Context<ScrollerState | null>} */
const ScrollerContext = createContext(/** @type {ScrollerState | null} */ (null));

/** @param {string} name */
function useScroller(name) {
  const state = useContext(ScrollerContext);
  if (!state) throw new Error(`${name} va dentro de <MessageScroller> o <MessageScrollerProvider>.`);
  return state;
}

/**
 * El estado del scroll, sin marco. `autoScroll` (por defecto, sí) sigue lo
 * que llega mientras la persona está abajo. `defaultScrollPosition` dice
 * dónde abre una conversación guardada: "end" (por defecto) o "start".
 * @param {{ autoScroll?: boolean, defaultScrollPosition?: "start" | "end", children?: import("react").ReactNode }} props
 */
export function MessageScrollerProvider({ autoScroll = true, defaultScrollPosition = "end", children }) {
  const viewportRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const following = useRef(autoScroll && defaultScrollPosition === "end");
  const [scrollable, setScrollable] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return { start: false, end: false };
    const next = { start: el.scrollTop > EDGE, end: el.scrollHeight - el.clientHeight - el.scrollTop > EDGE };
    setScrollable((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
    return next;
  }, []);

  const scrollToEnd = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    following.current = autoScroll;
    measure();
  }, [autoScroll, measure]);

  const scrollToStart = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTop = 0;
    following.current = false;
    measure();
  }, [measure]);

  const scrollToMessage = useCallback((/** @type {string} */ messageId) => {
    const el = viewportRef.current;
    if (!el) return;
    const item = [...el.querySelectorAll("[data-message-id]")]
      .find((node) => node instanceof HTMLElement && node.dataset.messageId === messageId);
    if (!(item instanceof HTMLElement)) return;
    el.scrollTop = item.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
    following.current = false;
    measure();
  }, [measure]);

  const value = useMemo(() => ({
    viewportRef, following, autoScroll, defaultScrollPosition, scrollable, measure, scrollToEnd, scrollToStart, scrollToMessage,
  }), [autoScroll, defaultScrollPosition, scrollable, measure, scrollToEnd, scrollToStart, scrollToMessage]);

  return <ScrollerContext.Provider value={value}>{children}</ScrollerContext.Provider>;
}

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & {
 *   autoScroll?: boolean,
 *   defaultScrollPosition?: "start" | "end",
 * }} MessageScrollerProps
 */

/** El marco: reúne el viewport y el botón. Sin Provider afuera, crea el suyo. */
export const MessageScroller = forwardRef(
  /** @param {MessageScrollerProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageScroller({ autoScroll, defaultScrollPosition, ...props }, ref) {
    const outer = useContext(ScrollerContext);
    if (outer) return <Frame {...props} ref={ref} />;
    return (
      <MessageScrollerProvider autoScroll={autoScroll} defaultScrollPosition={defaultScrollPosition}>
        <Frame {...props} ref={ref} />
      </MessageScrollerProvider>
    );
  },
);

const Frame = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Frame({ className, ...props }, ref) {
    const { scrollable } = useScroller("MessageScroller");
    return (
      <div {...props} ref={ref} data-at-end={!scrollable.end || undefined} data-at-start={!scrollable.start || undefined}
        className={cx("agcs-message-scroller", className)} />
    );
  },
);

/** El elemento con scroll. Recibe el foco para recorrerlo con el teclado. */
export const MessageScrollerViewport = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageScrollerViewport({ className, onScroll, "aria-label": label = "Mensajes", ...props }, ref) {
    const { viewportRef, following, autoScroll, defaultScrollPosition, measure } = useScroller("MessageScrollerViewport");

    const setRef = useCallback((/** @type {HTMLDivElement | null} */ node) => {
      viewportRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }, [ref, viewportRef]);

    // Abre donde pide la conversación.
    useIsoLayoutEffect(() => {
      const el = viewportRef.current;
      if (!el) return;
      el.scrollTop = defaultScrollPosition === "end" ? el.scrollHeight : 0;
      measure();
    }, []);

    // Lo que llega o crece: si la persona estaba abajo, la sigue.
    useEffect(() => {
      const el = viewportRef.current;
      if (!el) return undefined;
      const update = () => {
        if (autoScroll && following.current) el.scrollTop = el.scrollHeight;
        measure();
      };
      const mutations = new MutationObserver(update);
      mutations.observe(el, { childList: true, subtree: true, characterData: true });
      const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
      sizes?.observe(el);
      if (el.firstElementChild) sizes?.observe(el.firstElementChild);
      return () => {
        mutations.disconnect();
        sizes?.disconnect();
      };
    }, [autoScroll, following, measure, viewportRef]);

    return (
      <div role="region" tabIndex={0} {...props} ref={setRef} aria-label={label}
        className={cx("agcs-message-scroller__viewport", className)}
        onScroll={(event) => {
          onScroll?.(event);
          // Subir a leer deja de seguir; volver abajo lo retoma.
          following.current = autoScroll && !measure().end;
        }} />
    );
  },
);

/** Los mensajes. Es un role="log": el lector anuncia lo que se agrega. */
export const MessageScrollerContent = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageScrollerContent({ className, ...props }, ref) {
    return (
      <div role="log" aria-live="polite" aria-relevant="additions" {...props} ref={ref}
        className={cx("agcs-message-scroller__content", className)} />
    );
  },
);

/**
 * Un mensaje. `messageId` lo encuentra scrollToMessage; `scrollAnchor`
 * marca el inicio de un turno.
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & { messageId?: string, scrollAnchor?: boolean }} MessageScrollerItemProps
 */
export const MessageScrollerItem = forwardRef(
  /** @param {MessageScrollerItemProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageScrollerItem({ messageId, scrollAnchor = false, className, ...props }, ref) {
    return (
      <div {...props} ref={ref} data-message-id={messageId} data-scroll-anchor={scrollAnchor || undefined}
        className={cx("agcs-message-scroller__item", className)} />
    );
  },
);

/**
 * Botón de ícono que salta al final (o al inicio, con `direction="start"`).
 * Solo aparece cuando hay hacia dónde ir. `label` cambia su nombre.
 * @typedef {Omit<import("react").ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
 *   direction?: "start" | "end",
 *   label?: string,
 * }} MessageScrollerButtonProps
 */
export const MessageScrollerButton = forwardRef(
  /** @param {MessageScrollerButtonProps} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function MessageScrollerButton({ direction = "end", label, className, onClick, ...props }, ref) {
    const { scrollable, scrollToEnd, scrollToStart } = useScroller("MessageScrollerButton");
    const name = label ?? (direction === "end" ? "Ir al final" : "Ir al inicio");
    const active = direction === "end" ? scrollable.end : scrollable.start;
    return (
      <button type="button" {...props} ref={ref} aria-label={name} data-tip={name} data-tip-align="end"
        data-direction={direction} data-active={active} hidden={!active}
        className={cx("agcs-button agcs-button--icon agcs-message-scroller__button", className)}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (direction === "end") scrollToEnd();
          else scrollToStart();
        }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="square" aria-hidden="true">
          {direction === "end" ? <path d="M12 5v14M19 12l-7 7-7-7" /> : <path d="M12 19V5M5 12l7-7 7 7" />}
        </svg>
      </button>
    );
  },
);

/** Saltos desde cualquier parte dentro del Provider. */
export function useMessageScroller() {
  const { scrollToMessage, scrollToEnd, scrollToStart } = useScroller("useMessageScroller");
  return { scrollToMessage, scrollToEnd, scrollToStart };
}

/** Si se puede ir hacia el inicio o hacia el final. */
export function useMessageScrollerScrollable() {
  return useScroller("useMessageScrollerScrollable").scrollable;
}
