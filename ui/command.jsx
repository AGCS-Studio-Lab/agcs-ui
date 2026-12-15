"use client";
// AGCS UI — Command v0.1. Paleta de comandos: un buscador que filtra una
// lista de acciones mientras escribes, con flechas y Enter. Hecha a mano
// (sin cmdk ni Base UI): un combobox con su listbox, según el patrón de la
// APG de WAI-ARIA. CommandDialog la abre en el Dialog de ui/dialog.jsx.
//
// EXCEPCIÓN A LAS REGLAS: las acciones de una pantalla van como botones
// visibles y el único panel anclado es Menu de ui/disclosure.jsx (ux-rules.md
// §6); una paleta que solo se abre con un atajo esconde lo que se puede
// hacer. Toda acción de la paleta existe también como botón. Este componente
// existe para que la librería cubra el catálogo de shadcn; usarlo en una app
// pide una entrada en `allow` de agcs-toggles.json con su motivo (regla
// `agcs-exception`).
//
// El filtro ignora mayúsculas y tildes y pide que estén todas las palabras
// buscadas, en `value` o en `keywords`. Sin `value`, el ítem usa su texto.
// Opciones de 44 px que se invierten (fondo de tinta, texto en superficie)
// con las flechas o el puntero; atajos en mono a la derecha. Importa
// ui/command.css después de tokens/colors.css.
import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
} from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog.jsx";
import { cx } from "./utils.js";

/** @param {string} text */
const fold = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** @param {string} haystack @param {string} search */
function matches(haystack, search) {
  const words = fold(search).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const folded = fold(haystack);
  return words.every((word) => folded.includes(word));
}

/** @param {...(import("react").Ref<any> | undefined)} refs */
function useMergedRef(...refs) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback((node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  }, refs);
}

/**
 * @typedef {{
 *   search: string, setSearch: (value: string) => void,
 *   activeId: string | null, setActiveId: (id: string | null) => void,
 *   shouldFilter: boolean, listId: string, label: string,
 *   register: (id: string, entry: { text: string, group: string | null }) => () => void,
 *   visibleCount: number, groupHasMatch: (group: string) => boolean,
 * }} CommandState
 */
const CommandContext = createContext(/** @type {CommandState | null} */ (null));
const GroupContext = createContext(/** @type {string | null} */ (null));

/** @returns {CommandState} */
function useCommand() {
  const ctx = useContext(CommandContext);
  if (!ctx) throw new Error("Las piezas de Command van dentro de <Command>.");
  return ctx;
}

/**
 * La raíz. `label` nombra la lista para lectores de pantalla.
 * `shouldFilter={false}` deja el filtro a la app (búsqueda en servidor).
 * `loop` hace que las flechas pasen del último ítem al primero.
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & {
 *   label?: string, shouldFilter?: boolean, loop?: boolean,
 * }} CommandProps
 */
export const Command = forwardRef(
  /** @param {CommandProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Command({ className, label = "Comandos", shouldFilter = true, loop = false, onKeyDown, children, ...props }, ref) {
    const rootRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    const mergedRef = useMergedRef(rootRef, ref);
    const listId = useId();
    const [search, setSearch] = useState("");
    const [activeId, setActiveId] = useState(/** @type {string | null} */ (null));
    const entries = useRef(new Map());
    const [version, setVersion] = useState(0);

    const register = useCallback((id, entry) => {
      entries.current.set(id, entry);
      setVersion((v) => v + 1);
      return () => {
        entries.current.delete(id);
        setVersion((v) => v + 1);
      };
    }, []);

    const visible = useMemo(() => {
      const ids = new Set();
      for (const [id, entry] of entries.current) if (!shouldFilter || matches(entry.text, search)) ids.add(id);
      return ids;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, shouldFilter, version]);

    const groupHasMatch = useCallback(
      (group) => [...entries.current].some(([id, entry]) => entry.group === group && visible.has(id)),
      [visible],
    );

    /** Las opciones que se pueden elegir, en el orden en que se ven. */
    const options = useCallback(() => {
      const root = rootRef.current;
      if (!root) return [];
      return [...root.querySelectorAll('[role="option"]')].filter(
        (el) => !el.hidden && el.getAttribute("aria-disabled") !== "true",
      );
    }, []);

    // Al cambiar la búsqueda, la primera opción visible queda activa; si la
    // activa desaparece de la lista, también.
    const lastSearch = useRef(search);
    useLayoutEffect(() => {
      const list = options();
      const searched = lastSearch.current !== search;
      lastSearch.current = search;
      if (searched || !list.some((el) => el.id === activeId)) setActiveId(list[0]?.id ?? null);
    }, [search, version, visible, options, activeId]);

    /** @param {import("react").KeyboardEvent<HTMLDivElement>} event */
    function handleKeyDown(event) {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      const list = options();
      const index = list.findIndex((el) => el.id === activeId);
      /** @param {HTMLElement | undefined} el */
      const go = (el) => {
        event.preventDefault();
        if (el) setActiveId(el.id);
      };
      switch (event.key) {
        case "ArrowDown":
          go(index + 1 < list.length ? list[index + 1] : loop ? list[0] : list[index]);
          break;
        case "ArrowUp":
          go(index > 0 ? list[index - 1] : loop ? list[list.length - 1] : list[0]);
          break;
        case "Home":
          go(list[0]);
          break;
        case "End":
          go(list[list.length - 1]);
          break;
        case "Enter":
          if (index >= 0) {
            event.preventDefault();
            list[index].click();
          }
          break;
        default:
      }
    }

    const value = useMemo(
      () => ({
        search, setSearch, activeId, setActiveId, shouldFilter, listId, label, register,
        visibleCount: visible.size, groupHasMatch,
      }),
      [search, activeId, shouldFilter, listId, label, register, visible, groupHasMatch],
    );

    return (
      <CommandContext.Provider value={value}>
        <div {...props} ref={mergedRef} className={cx("agcs-command", className)} onKeyDown={handleKeyDown}>
          {children}
        </div>
      </CommandContext.Provider>
    );
  },
);

/**
 * El buscador. Controlado con `value` y `onValueChange`, o libre.
 * @typedef {Omit<import("react").InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
 *   value?: string, onValueChange?: (value: string) => void,
 * }} CommandInputProps
 */
export const CommandInput = forwardRef(
  /** @param {CommandInputProps} props @param {import("react").ForwardedRef<HTMLInputElement>} ref */
  function CommandInput({ className, value, onValueChange, placeholder = "Buscar…", ...props }, ref) {
    const ctx = useCommand();
    const { setSearch } = ctx;
    useEffect(() => {
      if (value !== undefined) setSearch(value);
    }, [value, setSearch]);
    return (
      <div className="agcs-command__search">
        <svg className="agcs-command__search-icon" viewBox="0 0 24 24" width="16" height="16" fill="none"
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true" focusable="false">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          aria-label={placeholder}
          {...props}
          ref={ref}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={ctx.listId}
          aria-autocomplete="list"
          aria-activedescendant={ctx.activeId ?? undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={placeholder}
          className={cx("agcs-command__input", className)}
          value={value ?? ctx.search}
          onChange={(event) => {
            if (value === undefined) setSearch(event.target.value);
            onValueChange?.(event.target.value);
          }}
        />
      </div>
    );
  },
);

/** La lista de opciones (listbox). */
export const CommandList = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CommandList({ className, ...props }, ref) {
    const ctx = useCommand();
    return (
      <div aria-label={ctx.label} {...props} ref={ref} id={ctx.listId} role="listbox"
        className={cx("agcs-command__list", className)} />
    );
  },
);

/** Se muestra cuando ninguna opción coincide con la búsqueda. */
export const CommandEmpty = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CommandEmpty({ className, children = "Sin resultados.", ...props }, ref) {
    const ctx = useCommand();
    if (ctx.visibleCount > 0) return null;
    return (
      <div {...props} ref={ref} role="presentation" className={cx("agcs-command__empty", className)}>
        {children}
      </div>
    );
  },
);

/**
 * Un grupo con su título. Se oculta si ninguna de sus opciones coincide.
 * @typedef {Omit<import("react").HTMLAttributes<HTMLDivElement>, "heading"> & { heading?: import("react").ReactNode }} CommandGroupProps
 */
export const CommandGroup = forwardRef(
  /** @param {CommandGroupProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CommandGroup({ className, heading, children, ...props }, ref) {
    const ctx = useCommand();
    const id = useId();
    const headingId = `${id}-heading`;
    return (
      <GroupContext.Provider value={id}>
        <div {...props} ref={ref} role="group" aria-labelledby={heading ? headingId : undefined}
          hidden={!ctx.groupHasMatch(id) || undefined} className={cx("agcs-command__group", className)}>
          {heading ? <div id={headingId} className="agcs-command__heading" aria-hidden="true">{heading}</div> : null}
          {children}
        </div>
      </GroupContext.Provider>
    );
  },
);

/**
 * Una opción. `onSelect(value)` corre con clic o con Enter.
 * @typedef {Omit<import("react").HTMLAttributes<HTMLDivElement>, "onSelect"> & {
 *   value?: string, keywords?: string[], disabled?: boolean, onSelect?: (value: string) => void,
 * }} CommandItemProps
 */
export const CommandItem = forwardRef(
  /** @param {CommandItemProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CommandItem({ className, value, keywords, disabled = false, onSelect, onClick, onPointerMove, children, ...props }, ref) {
    const ctx = useCommand();
    const group = useContext(GroupContext);
    const id = useId();
    const own = useRef(/** @type {HTMLDivElement | null} */ (null));
    const mergedRef = useMergedRef(own, ref);
    const [text, setText] = useState(value ?? (typeof children === "string" ? children : ""));
    const { register, setActiveId } = ctx;

    useLayoutEffect(() => {
      const next = value ?? own.current?.textContent ?? "";
      if (next !== text) setText(next);
    });
    const haystack = [text, ...(keywords ?? [])].join(" ");
    useLayoutEffect(() => register(id, { text: haystack, group }), [register, id, haystack, group]);

    const shown = !ctx.shouldFilter || matches(haystack, ctx.search);
    const active = ctx.activeId === id;
    useEffect(() => {
      if (active) own.current?.scrollIntoView?.({ block: "nearest" });
    }, [active]);

    return (
      <div
        {...props}
        ref={mergedRef}
        id={id}
        role="option"
        aria-selected={active}
        aria-disabled={disabled || undefined}
        data-highlighted={active ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        hidden={!shown || undefined}
        className={cx("agcs-command__item", className)}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (!disabled && !active) setActiveId(id);
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!disabled && !event.defaultPrevented) onSelect?.(text);
        }}
      >
        {children}
      </div>
    );
  },
);

/** Línea fina entre grupos. Se oculta mientras hay búsqueda. */
export const CommandSeparator = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CommandSeparator({ className, ...props }, ref) {
    const ctx = useCommand();
    return (
      <div {...props} ref={ref} role="separator" hidden={Boolean(ctx.search.trim()) || undefined}
        className={cx("agcs-command__separator", className)} />
    );
  },
);

/** El atajo de teclado de una opción, en mono a la derecha. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function CommandShortcut({ className, ...props }) {
  return <span {...props} className={cx("agcs-command__shortcut", className)} />;
}

/**
 * La paleta en un Dialog. `title` y `description` nombran el diálogo para
 * lectores de pantalla y no se ven.
 * @typedef {import("@base-ui/react/dialog").Dialog.Root.Props & {
 *   title?: string, description?: string, className?: string, label?: string,
 *   shouldFilter?: boolean, loop?: boolean, showCloseButton?: boolean,
 * }} CommandDialogProps
 */
export function CommandDialog({
  title = "Paleta de comandos", description = "Busca un comando para ejecutarlo.", className, label, shouldFilter,
  loop, showCloseButton = false, children, ...props
}) {
  return (
    <Dialog {...props}>
      <DialogContent className={cx("agcs-command-dialog", className)} showCloseButton={showCloseButton}>
        <DialogTitle className="agcs-command__sr">{title}</DialogTitle>
        <DialogDescription className="agcs-command__sr">{description}</DialogDescription>
        <Command label={label} shouldFilter={shouldFilter} loop={loop}>{children}</Command>
      </DialogContent>
    </Dialog>
  );
}
