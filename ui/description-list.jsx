// AGCS UI — DescriptionList v0.1 (16.12.2026). Los datos de un registro como
// pares de término y valor: DRI, mercado, fechas, montos. Es un <dl>.
//
//   orientation  "horizontal" (por defecto): término a la izquierda y valor
//                a la derecha, una fila por par con hairline. Pasa a una
//                columna cuando el contenedor mide menos de 480 px.
//                "vertical": término arriba y valor abajo; para un lateral.
//
// Un valor que falta se escribe («Sin fecha»), nunca un guion solo. Importa
// ui/description-list.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const DescriptionList = forwardRef(
  /**
   * @param {import("react").HTMLAttributes<HTMLDListElement> & { orientation?: "horizontal" | "vertical" }} props
   * @param {import("react").ForwardedRef<HTMLDListElement>} ref
   */
  function DescriptionList({ orientation = "horizontal", className, ...props }, ref) {
    return <dl {...props} ref={ref} data-orientation={orientation} className={cx("agcs-description-list", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function DescriptionItem({ className, ...props }) {
  return <div {...props} className={cx("agcs-description-list__item", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function DescriptionTerm({ className, ...props }) {
  return <dt {...props} className={cx("agcs-description-list__term", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function DescriptionDetails({ className, ...props }) {
  return <dd {...props} className={cx("agcs-description-list__details", className)} />;
}
