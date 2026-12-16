// AGCS UI — Kbd v0.1. Una tecla o combinación de teclas: mono 12 px, 24 px de
// alto, borde fino en --rule y fondo --surface-2. KbdGroup junta varias
// («Ctrl + K»). Importa ui/kbd.css después de tokens/colors.css.
import { cx } from "./utils.js";

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function Kbd({ className, ...props }) {
  return <kbd {...props} className={cx("agcs-kbd", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function KbdGroup({ className, ...props }) {
  return <kbd {...props} className={cx("agcs-kbd-group", className)} />;
}
