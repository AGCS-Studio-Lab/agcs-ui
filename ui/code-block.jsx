"use client";
// AGCS UI — Code Block v0.1. Código o salida de terminal en mono sobre
// --surface-2, con un encabezado (archivo o lenguaje como etiqueta mono) y
// el botón «Copiar», que pasa a «Copiado» por 2 s.
//
// Sin colorear la sintaxis: el texto con color es solo para errores y
// mensajes del sistema (SKILL.md, regla 4). Una línea agregada va en <ins>
// con «+», una quitada en <del> con «−» y una destacada en <mark>, con
// fondo gris 100 y una franja de tinta: la forma dice qué cambió, no el
// color. `variant="destructive"` marca una salida con error: borde y título
// en --text-error. Importa ui/code-block.css y ui/button.css después de
// tokens/colors.css.
import { Children, forwardRef, isValidElement, useEffect, useRef, useState } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement>} DivProps
 * @typedef {DivProps & { variant?: "default" | "destructive", size?: "default" | "sm" }} CodeBlockProps
 */

export const CodeBlock = forwardRef(
  /** @param {CodeBlockProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function CodeBlock({ variant = "default", size = "default", className, ...props }, ref) {
    return <div {...props} ref={ref} data-variant={variant} data-size={size} className={cx("agcs-code-block", className)} />;
  },
);

/** @param {DivProps} props */
export function CodeBlockHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-code-block__header", className)} />;
}

/** El archivo o el lenguaje, como etiqueta mono. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function CodeBlockTitle({ className, ...props }) {
  return <span {...props} className={cx("agcs-code-block__title", className)} />;
}

/** @param {DivProps} props */
export function CodeBlockActions({ className, ...props }) {
  return <div {...props} className={cx("agcs-code-block__actions", className)} />;
}

/**
 * Copia `value` al portapapeles. El texto cambia a «Copiado» por 2 s, o a
 * «No se pudo copiar» si el navegador lo impide; el cambio se anuncia.
 * @typedef {Omit<import("react").ButtonHTMLAttributes<HTMLButtonElement>, "value"> & {
 *   value: string,
 *   copyLabel?: string,
 *   copiedLabel?: string,
 *   failedLabel?: string,
 * }} CodeBlockCopyButtonProps
 */
export const CodeBlockCopyButton = forwardRef(
  /** @param {CodeBlockCopyButtonProps} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function CodeBlockCopyButton({ value, copyLabel = "Copiar", copiedLabel = "Copiado", failedLabel = "No se pudo copiar",
    className, onClick, ...props }, ref) {
    const [state, setState] = useState(/** @type {"idle" | "copied" | "failed"} */ ("idle"));
    const timer = useRef(/** @type {ReturnType<typeof setTimeout> | undefined} */ (undefined));
    useEffect(() => () => clearTimeout(timer.current), []);
    const show = (/** @type {"copied" | "failed"} */ next) => {
      setState(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("idle"), 2000);
    };
    return (
      <button {...props} ref={ref} type="button" data-state={state} className={cx("agcs-button agcs-code-block__copy", className)}
        onClick={async (event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          try {
            await navigator.clipboard.writeText(value);
            show("copied");
          } catch {
            show("failed");
          }
        }}>
        <span aria-live="polite">{state === "copied" ? copiedLabel : state === "failed" ? failedLabel : copyLabel}</span>
      </button>
    );
  },
);

/**
 * El código. Un texto se parte en líneas; también acepta CodeBlockLine.
 * `lineNumbers` numera desde `startLine`; `wrap` corta las líneas largas.
 * Recibe el foco (tabIndex 0) para recorrerlo con el teclado.
 * @typedef {import("react").HTMLAttributes<HTMLPreElement> & {
 *   wrap?: boolean,
 *   lineNumbers?: boolean,
 *   startLine?: number,
 * }} CodeBlockContentProps
 */
export const CodeBlockContent = forwardRef(
  /** @param {CodeBlockContentProps} props @param {import("react").ForwardedRef<HTMLPreElement>} ref */
  function CodeBlockContent({ wrap = false, lineNumbers = false, startLine = 1, tabIndex = 0, className, style, children, ...props }, ref) {
    const lines = typeof children === "string"
      ? children.replace(/\n$/, "").split("\n").map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
      : Children.map(children, (child) => (isValidElement(child) ? child : <CodeBlockLine>{child}</CodeBlockLine>));
    return (
      <pre {...props} ref={ref} tabIndex={tabIndex} data-wrap={wrap || undefined} data-line-numbers={lineNumbers || undefined}
        style={{ counterReset: `agcs-line ${startLine - 1}`, ...style }} className={cx("agcs-code-block__content", className)}>
        <code>{lines}</code>
      </pre>
    );
  },
);

const LINE_TAGS = { default: "span", added: "ins", removed: "del", highlighted: "mark" };
const LINE_SIGNS = { added: "+", removed: "−" };

/**
 * Una línea. added va en <ins> con «+», removed en <del> con «−» y
 * highlighted en <mark>.
 * @param {import("react").HTMLAttributes<HTMLElement> & { variant?: "default" | "added" | "removed" | "highlighted" }} props
 */
export function CodeBlockLine({ variant = "default", className, children, ...props }) {
  const Tag = LINE_TAGS[variant] ?? "span";
  const sign = LINE_SIGNS[/** @type {"added" | "removed"} */ (variant)];
  return (
    <Tag {...props} data-variant={variant} className={cx("agcs-code-block__line", className)}>
      {sign ? <span className="agcs-code-block__sign" aria-hidden="true">{sign}</span> : null}
      {children}
    </Tag>
  );
}

/** @param {DivProps} props */
export function CodeBlockFooter({ className, ...props }) {
  return <div {...props} className={cx("agcs-code-block__footer", className)} />;
}
