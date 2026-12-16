// AGCS UI — Stat v0.1 (16.12.2026). Los indicadores de una vista: cuatro o
// cinco como mucho, y ninguno solo (ux-rules.md §3): cada cifra lleva su
// comparación (meta, período anterior o delta) y, si aplica, su estado
// escrito con Badge.
//
//   StatGroup       <dl> con hairlines entre los indicadores; pasa a dos o una
//                   columna cuando no caben.
//   Stat            un indicador: StatLabel (<dt>), StatValue, StatComparison
//                   y StatState (<dd>).
//   StatValue       `value` numérico con el formato de México y `format`, las
//                   opciones de Intl.NumberFormat ({ style: "percent" },
//                   { style: "currency", currency: "MXN" }). Con children,
//                   muestra el texto tal cual.
//   StatComparison  `delta` con signo (+3, −1.5%) y el texto de la
//                   comparación («vs Q2»). En tinta: el color es para los
//                   estados, no para subir o bajar.
//
// Importa ui/stat.css y ui/typography.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/** Formato de México: 1,240.5 · 42% · $48,200 (Max, 16.12.2026). */
export function formatStat(value, format = {}) {
  return new Intl.NumberFormat("es-MX", format).format(value);
}

export const StatGroup = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDListElement>} props @param {import("react").ForwardedRef<HTMLDListElement>} ref */
  function StatGroup({ className, ...props }, ref) {
    return <dl {...props} ref={ref} className={cx("agcs-stat-group", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function Stat({ className, ...props }) {
  return <div {...props} className={cx("agcs-stat", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function StatLabel({ className, ...props }) {
  return <dt {...props} className={cx("agcs-label agcs-stat__label", className)} />;
}

/**
 * @param {import("react").HTMLAttributes<HTMLElement> & { value?: number, format?: Intl.NumberFormatOptions }} props
 */
export function StatValue({ value, format, className, children, ...props }) {
  const text = children ?? (typeof value === "number" ? formatStat(value, format) : null);
  return <dd {...props} className={cx("agcs-stat__value", className)}>{text}</dd>;
}

/**
 * @param {import("react").HTMLAttributes<HTMLElement> & { delta?: number, format?: Intl.NumberFormatOptions }} props
 */
export function StatComparison({ delta, format, className, children, ...props }) {
  return (
    <dd {...props} className={cx("agcs-stat__comparison", className)}>
      {typeof delta === "number" ? (
        <span className="agcs-stat__delta">{formatStat(delta, { signDisplay: "exceptZero", ...format })}</span>
      ) : null}
      {typeof delta === "number" && children != null ? " " : null}
      {children}
    </dd>
  );
}

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function StatState({ className, ...props }) {
  return <dd {...props} className={cx("agcs-stat__state", className)} />;
}
