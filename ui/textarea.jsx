// AGCS UI — Textarea v0.1. El mismo campo que Input, de 88 px de alto como
// mínimo y que crece hacia abajo (resize vertical).
// Importa ui/textarea.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Textarea = forwardRef(
  /** @param {import("react").TextareaHTMLAttributes<HTMLTextAreaElement>} props @param {import("react").ForwardedRef<HTMLTextAreaElement>} ref */
  function Textarea({ className, ...props }, ref) {
    return <textarea {...props} ref={ref} className={cx("agcs-textarea", className)} />;
  },
);
