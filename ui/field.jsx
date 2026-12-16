// AGCS UI — Field v0.1. Maquetación de un campo de formulario: etiqueta,
// control, descripción y error. Solo maquetación: el control (Input, Select,
// DateField, Checkbox…) lo pone la app y lo enlaza con htmlFor/id y
// aria-describedby.
//
//   Field         un campo; orientation "vertical" (por defecto) u
//                 "horizontal" (casilla o interruptor con su texto al lado).
//                 `data-invalid` pinta la etiqueta y el error en rojo de error.
//   FieldError    texto en --text-error; con contenido es role="alert". Sin
//                 contenido no se dibuja. Acepta `errors` ([{ message }]).
//   FieldSet, FieldLegend, FieldGroup, FieldSeparator, FieldContent,
//   FieldTitle, FieldLabel, FieldDescription: el resto de la maquetación.
//
// Validación inline: copy y posición, no solo color (ux-rules.md §5).
// Importa ui/field.css y ui/label.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Label } from "./label.jsx";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & {
 *   orientation?: "vertical" | "horizontal",
 * }} FieldProps
 */

export const Field = forwardRef(
  /** @param {FieldProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Field({ className, orientation = "vertical", ...props }, ref) {
    return <div role="group" {...props} ref={ref} data-orientation={orientation} className={cx("agcs-field", className)} />;
  },
);

export const FieldLabel = forwardRef(
  /** @param {import("./label.jsx").LabelProps} props @param {import("react").ForwardedRef<HTMLLabelElement>} ref */
  function FieldLabel({ className, ...props }, ref) {
    return <Label {...props} ref={ref} className={cx("agcs-field__label", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function FieldTitle({ className, ...props }) {
  return <div {...props} className={cx("agcs-field__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function FieldDescription({ className, ...props }) {
  return <p {...props} className={cx("agcs-field__description", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function FieldContent({ className, ...props }) {
  return <div {...props} className={cx("agcs-field__content", className)} />;
}

/**
 * @param {import("react").HTMLAttributes<HTMLDivElement> & {
 *   errors?: Array<{ message?: string } | undefined>,
 * }} props
 */
export function FieldError({ className, children, errors, ...props }) {
  let content = children;
  if (content == null && errors?.length) {
    const messages = [...new Set(errors.map((error) => error?.message).filter(Boolean))];
    content = messages.length === 1 ? messages[0]
      : messages.length > 1 ? <ul className="agcs-field__errors">{messages.map((message) => <li key={message}>{message}</li>)}</ul>
        : null;
  }
  if (content == null || content === false || content === "") return null;
  return <div role="alert" {...props} className={cx("agcs-field__error", className)}>{content}</div>;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function FieldGroup({ className, ...props }) {
  return <div {...props} className={cx("agcs-field-group", className)} />;
}

export const FieldSet = forwardRef(
  /** @param {import("react").FieldsetHTMLAttributes<HTMLFieldSetElement>} props @param {import("react").ForwardedRef<HTMLFieldSetElement>} ref */
  function FieldSet({ className, ...props }, ref) {
    return <fieldset {...props} ref={ref} className={cx("agcs-fieldset", className)} />;
  },
);

/**
 * `variant="label"` la deja del tamaño de una etiqueta, para un grupo de
 * casillas o radios.
 * @param {import("react").HTMLAttributes<HTMLLegendElement> & { variant?: "legend" | "label" }} props
 */
export function FieldLegend({ className, variant = "legend", ...props }) {
  return <legend {...props} data-variant={variant} className={cx("agcs-fieldset__legend", className)} />;
}

/**
 * Línea fina entre grupos; con children, el texto va al centro.
 * @param {import("react").HTMLAttributes<HTMLDivElement>} props
 */
export function FieldSeparator({ className, children, ...props }) {
  return (
    <div {...props} data-content={children != null || undefined} className={cx("agcs-field-separator", className)}>
      {children != null ? <span className="agcs-field-separator__text">{children}</span> : null}
    </div>
  );
}
