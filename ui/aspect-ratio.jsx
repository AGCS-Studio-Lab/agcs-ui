// AGCS UI — AspectRatio v0.1. Caja con proporción fija (CSS aspect-ratio):
// `ratio` es ancho / alto, p. ej. 16 / 9. Una imagen o un video adentro la
// llenan. Importa ui/aspect-ratio.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & { ratio?: number }} AspectRatioProps
 */

export const AspectRatio = forwardRef(
  /** @param {AspectRatioProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function AspectRatio({ className, ratio = 1, style, ...props }, ref) {
    return (
      <div {...props} ref={ref} style={{ ...style, aspectRatio: String(ratio) }}
        className={cx("agcs-aspect-ratio", className)} />
    );
  },
);
