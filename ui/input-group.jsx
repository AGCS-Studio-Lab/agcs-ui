"use client";
// AGCS UI — InputGroup v0.1. Un campo con agregados: ícono, texto o botón a
// un lado. El borde lo lleva el grupo (--field-edge); con el foco dentro, el
// borde pasa a tinta y el campo suma el outline de 2 px. Inválido
// (aria-invalid en el campo): borde en rojo de error. 44 px de alto.
//
//   InputGroupAddon   align "inline-start" (por defecto) o "inline-end". Un
//                     clic en el agregado lleva el foco al campo, salvo que
//                     sea un botón.
//   InputGroupButton  Button de ui/button.jsx, ghost por defecto, del alto
//                     del grupo.
//
// Importa ui/input-group.css y ui/button.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Button } from "./button.jsx";
import { cx } from "./utils.js";

export const InputGroup = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function InputGroup({ className, ...props }, ref) {
    return <div role="group" {...props} ref={ref} className={cx("agcs-input-group", className)} />;
  },
);

/**
 * @param {import("react").HTMLAttributes<HTMLDivElement> & { align?: "inline-start" | "inline-end" }} props
 */
export function InputGroupAddon({ className, align = "inline-start", onClick, ...props }) {
  return (
    <div {...props} data-align={align} className={cx("agcs-input-group__addon", className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const target = /** @type {HTMLElement} */ (event.target);
        if (target.closest("button, a, input, textarea, select")) return;
        event.currentTarget.parentElement?.querySelector("input, textarea")?.focus();
      }} />
  );
}

export const InputGroupInput = forwardRef(
  /** @param {import("react").InputHTMLAttributes<HTMLInputElement>} props @param {import("react").ForwardedRef<HTMLInputElement>} ref */
  function InputGroupInput({ className, type = "text", ...props }, ref) {
    return <input {...props} ref={ref} type={type} className={cx("agcs-input-group__input", className)} />;
  },
);

export const InputGroupTextarea = forwardRef(
  /** @param {import("react").TextareaHTMLAttributes<HTMLTextAreaElement>} props @param {import("react").ForwardedRef<HTMLTextAreaElement>} ref */
  function InputGroupTextarea({ className, ...props }, ref) {
    return <textarea {...props} ref={ref} className={cx("agcs-input-group__input agcs-input-group__textarea", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function InputGroupText({ className, ...props }) {
  return <span {...props} className={cx("agcs-input-group__text", className)} />;
}

export const InputGroupButton = forwardRef(
  /** @param {import("./button.jsx").ButtonProps} props @param {import("react").ForwardedRef<HTMLButtonElement & HTMLAnchorElement>} ref */
  function InputGroupButton({ className, variant = "ghost", ...props }, ref) {
    return <Button {...props} ref={ref} variant={variant} className={cx("agcs-input-group__button", className)} />;
  },
);
