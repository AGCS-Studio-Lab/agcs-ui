"use client";
// AGCS UI — Collapsible v0.1. Nombres de shadcn para el Disclosure de
// ui/disclosure.jsx: se abre dentro de la página, empuja lo que sigue y solo
// lo cierra su botón. Todo toggle sale de disclosure (SKILL.md, regla 10), así
// que este archivo no agrega comportamiento ni CSS: usa ui/disclosure.css.
import { Disclosure, DisclosurePanel, DisclosureTrigger } from "./disclosure.jsx";

/**
 * @typedef {import("react").ComponentProps<typeof Disclosure>} CollapsibleProps
 * @typedef {import("react").ComponentProps<typeof DisclosureTrigger>} CollapsibleTriggerProps
 * @typedef {import("react").ComponentProps<typeof DisclosurePanel>} CollapsibleContentProps
 */

/** `open` y `onOpenChange` para controlarlo, o `defaultOpen`. @param {CollapsibleProps} props */
export function Collapsible(props) {
  return <Disclosure {...props} />;
}

/** El botón: `variant` row (por defecto), field, inline o icon. @param {CollapsibleTriggerProps} props */
export function CollapsibleTrigger(props) {
  return <DisclosureTrigger {...props} />;
}

/** El panel; cerrado lleva `hidden`. @param {CollapsibleContentProps} props */
export function CollapsibleContent(props) {
  return <DisclosurePanel {...props} />;
}
