"use client";
// AGCS UI — Accordion v0.1. Una lista de secciones que se abren dentro de la
// página, hecha con el Disclosure de ui/disclosure.jsx: todo toggle sale de
// disclosure (SKILL.md, regla 10). Por defecto queda abierta una a la vez;
// con `multiple`, varias. Cada encabezado es un botón dentro de un título
// (patrón accordion de WAI-ARIA) y su panel es una región nombrada por él.
// El aspecto es el de ui/disclosure.css (fila de 44 px con su línea fina);
// ui/accordion.css solo quita el margen y la letra del título. Importa los
// dos después de tokens/colors.css.
import { createContext, useContext, useId, useState } from "react";
import { Disclosure, DisclosurePanel, DisclosureTrigger } from "./disclosure.jsx";
import { cx } from "./utils.js";

/**
 * @typedef {object} AccordionState
 * @property {string[]} open Valores de los ítems abiertos.
 * @property {(value: string, next: boolean) => void} setItem
 * @property {number} headingLevel
 *
 * @typedef {object} ItemState
 * @property {string} value
 * @property {boolean} disabled
 * @property {string} triggerId
 */

/** @type {import("react").Context<AccordionState | null>} */
const AccordionContext = createContext(/** @type {AccordionState | null} */ (null));
/** @type {import("react").Context<ItemState | null>} */
const ItemContext = createContext(/** @type {ItemState | null} */ (null));

/** @param {string | string[] | null | undefined} value */
const toList = (value) => (value == null ? [] : (Array.isArray(value) ? value : [value]).map(String));

/** @param {string} name */
function useAccordion(name) {
  const state = useContext(AccordionContext);
  if (!state) throw new Error(`${name} va dentro de <Accordion>.`);
  return state;
}
/** @param {string} name */
function useItem(name) {
  const state = useContext(ItemContext);
  if (!state) throw new Error(`${name} va dentro de <AccordionItem>.`);
  return state;
}

/**
 * @typedef {object} AccordionOwnProps
 * @property {boolean} [multiple] Deja abrir varias secciones. Por defecto, una a la vez.
 * @property {string[] | string} [value] Secciones abiertas, controladas. Úsalo con onValueChange.
 * @property {string[] | string} [defaultValue] Secciones abiertas al inicio, sin controlar.
 * @property {(value: string[]) => void} [onValueChange] Recibe la lista de secciones abiertas.
 * @property {2 | 3 | 4 | 5 | 6} [headingLevel] Nivel del título de cada encabezado. Por defecto 3.
 *
 * @param {AccordionOwnProps & Omit<import("react").HTMLAttributes<HTMLDivElement>, "defaultValue">} props
 */
export function Accordion({ multiple = false, value, defaultValue, onValueChange, headingLevel = 3, className,
  children, ...rest }) {
  const controlled = value !== undefined;
  const [own, setOwn] = useState(() => toList(defaultValue));
  const open = controlled ? toList(value) : own;

  /** @param {string} item @param {boolean} next */
  function setItem(item, next) {
    const others = open.filter((entry) => entry !== item);
    const list = next ? (multiple ? [...others, item] : [item]) : others;
    if (!controlled) setOwn(list);
    onValueChange?.(list);
  }

  return (
    <AccordionContext.Provider value={{ open, setItem, headingLevel }}>
      <div {...rest} className={cx("agcs-accordion", className)}>{children}</div>
    </AccordionContext.Provider>
  );
}

/**
 * @param {{ value: string, disabled?: boolean, className?: string, children?: import("react").ReactNode }} props
 */
export function AccordionItem({ value, disabled = false, className, children }) {
  const { open, setItem } = useAccordion("AccordionItem");
  const item = String(value);
  const triggerId = useId();
  return (
    <ItemContext.Provider value={{ value: item, disabled, triggerId }}>
      <Disclosure className={cx("agcs-accordion__item", className)} open={open.includes(item)}
        onOpenChange={(next) => setItem(item, next)}>
        {children}
      </Disclosure>
    </ItemContext.Provider>
  );
}

/** El encabezado: botón de fila completa dentro de un título. @param {import("react").ComponentProps<typeof DisclosureTrigger>} props */
export function AccordionTrigger({ disabled, ...props }) {
  const { headingLevel } = useAccordion("AccordionTrigger");
  const item = useItem("AccordionTrigger");
  const Heading = /** @type {"h3"} */ (`h${headingLevel}`);
  return (
    <Heading className="agcs-accordion__heading">
      <DisclosureTrigger id={item.triggerId} {...props} disabled={disabled ?? item.disabled} />
    </Heading>
  );
}

/** El panel: región nombrada por su encabezado; cerrado lleva `hidden`. @param {import("react").ComponentProps<typeof DisclosurePanel>} props */
export function AccordionContent(props) {
  const item = useItem("AccordionContent");
  return <DisclosurePanel role="region" aria-labelledby={item.triggerId} {...props} />;
}
