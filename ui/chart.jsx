"use client";
// AGCS UI — Chart v0.1. Gráficos de Recharts sobre los roles de color de AGCS.
// El config nombra cada serie y le da un rol; ChartContainer lo publica como
// --color-<clave> y el gráfico lo usa: <Bar dataKey="monto" fill="var(--color-monto)" />.
//
//   Énfasis por defecto: una serie sin color va en gris (--chart-rest) y UN
//   dato en lime con borde negro: <Cell {...FOCUS_MARK} /> en ese dato.
//   Para comparar países o áreas, "series-1" a "series-7" en ese orden; de la
//   octava en adelante, "other". "risk" solo cuando el dato ES ese estado, y
//   nunca en el mismo gráfico que las series.
//   Sin pie ni donut: barras horizontales ordenadas. Eje desde cero.
//
// ChartTooltipContent y ChartLegendContent leen los nombres del config y
// formatean las cifras en el formato de México. Envuelve el gráfico en
// <figure className="agcs-chart-figure"> con la conclusión en <figcaption>.
// Importa ui/chart.css después de tokens/colors.css.
import { createContext, forwardRef, useContext, useId } from "react";
import { Legend, ResponsiveContainer, Tooltip } from "recharts";
import { cx } from "./utils.js";

/** Roles que acepta `color` en el config. */
export const CHART_COLORS = {
  rest: "var(--chart-rest)",
  focus: "var(--chart-focus)",
  risk: "var(--chart-risk)",
  other: "var(--series-other)",
  "series-1": "var(--series-1)",
  "series-2": "var(--series-2)",
  "series-3": "var(--series-3)",
  "series-4": "var(--series-4)",
  "series-5": "var(--series-5)",
  "series-6": "var(--series-6)",
  "series-7": "var(--series-7)",
};

/** El dato en foco: lime con su borde negro. Va en el <Cell> de ese dato. */
export const FOCUS_MARK = { fill: "var(--chart-focus)", stroke: "var(--highlight-edge)", strokeWidth: 1 };

/**
 * @typedef {{ label?: import("react").ReactNode, icon?: import("react").ComponentType, color?: keyof typeof CHART_COLORS }} ChartSeries
 * @typedef {Record<string, ChartSeries>} ChartConfig
 */

const ChartContext = createContext(/** @type {{ config: ChartConfig } | null} */ (null));

/** El config del ChartContainer más cercano; fuera de uno, vacío. */
export function useChart() {
  return useContext(ChartContext) ?? { config: {} };
}

/** Nombre de la variable de una clave del config: "Costo total" → --color-Costo-total. */
export function colorVar(key) {
  return `--color-${String(key).replace(/[^\w-]/g, "-")}`;
}

/** Las variables --color-<clave> de un config, con los roles ya resueltos. */
export function chartVars(config = {}) {
  const vars = {};
  for (const [key, series] of Object.entries(config)) {
    const role = series?.color ?? "rest";
    if (!(role in CHART_COLORS)) {
      console.warn(`[agcs/chart] "${key}" pide el color "${role}", que no es un rol de gráfico; va en gris.`);
    }
    vars[colorVar(key)] = CHART_COLORS[role] ?? CHART_COLORS.rest;
  }
  return vars;
}

/**
 * Contenedor del gráfico: publica los colores del config, da el tamaño
 * (16:9 por defecto, se cambia con CSS) y envuelve en ResponsiveContainer.
 * @param {import("react").HTMLAttributes<HTMLDivElement> & { config: ChartConfig, id?: string, initialDimension?: { width: number, height: number } }} props
 */
export const ChartContainer = forwardRef(function ChartContainer(
  { id, config, className, style, children, initialDimension, ...props },
  ref,
) {
  const uid = useId();
  const chartId = `chart-${id ?? uid.replace(/:/g, "")}`;
  return (
    <ChartContext.Provider value={{ config }}>
      <div
        {...props}
        ref={ref}
        data-chart={chartId}
        className={cx("agcs-chart", className)}
        style={{ ...chartVars(config), ...style }}
      >
        <ResponsiveContainer initialDimension={initialDimension}>{children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});

/**
 * Las mismas variables como hoja de estilo, para el gráfico que se arma sin
 * ChartContainer.
 * @param {{ id: string, config: ChartConfig }} props
 */
export function ChartStyle({ id, config }) {
  const body = Object.entries(chartVars(config)).map(([name, value]) => `  ${name}: ${value};`).join("\n");
  if (!body) return null;
  return <style>{`[data-chart="${id}"] {\n${body}\n}`}</style>;
}

/** El Tooltip de Recharts; su contenido va con content={<ChartTooltipContent />}. */
export const ChartTooltip = Tooltip;

/** La Legend de Recharts; su contenido va con content={<ChartLegendContent />}. */
export const ChartLegend = Legend;

// Números en formato de México: 1,240.5 (Max, 16.12.2026).
const NUMBER = new Intl.NumberFormat("es-MX");

function formatValue(value) {
  return typeof value === "number" ? NUMBER.format(value) : value;
}

function seriesOf(config, item, key) {
  const fromData = item?.payload && typeof item.payload[key] === "string" ? item.payload[key] : undefined;
  return config[fromData ?? item?.[key] ?? key] ?? config[key];
}

function isFocus(series, color) {
  return series?.color === "focus" || String(color ?? "").includes("--chart-focus");
}

/**
 * Contenido del tooltip: el rótulo del punto arriba y una fila por serie,
 * con su muestra cuadrada, su nombre del config y la cifra a la derecha.
 * @param {{
 *   active?: boolean, payload?: any[], label?: import("react").ReactNode, className?: string,
 *   indicator?: "square" | "line", hideLabel?: boolean, hideIndicator?: boolean,
 *   labelFormatter?: (label: import("react").ReactNode, payload: any[]) => import("react").ReactNode,
 *   formatter?: (value: any, name: any, item: any, index: number, datum: any) => import("react").ReactNode,
 *   nameKey?: string, labelKey?: string, color?: string,
 * }} props
 */
export const ChartTooltipContent = forwardRef(function ChartTooltipContent(
  {
    active, payload, label, className, indicator = "square", hideLabel = false, hideIndicator = false,
    labelFormatter, formatter, nameKey, labelKey, color,
  },
  ref,
) {
  const { config } = useChart();
  const items = (payload ?? []).filter((item) => item && item.type !== "none");
  if (!active || items.length === 0) return null;

  let heading = null;
  if (!hideLabel) {
    const first = items[0];
    const series = labelKey ? seriesOf(config, first, labelKey) : undefined;
    const text = !labelKey && typeof label === "string" ? config[label]?.label ?? label : series?.label ?? label;
    const shown = labelFormatter ? labelFormatter(text, items) : text;
    if (shown != null && shown !== "") heading = <div className="agcs-chart__tooltip-label">{shown}</div>;
  }

  return (
    <div ref={ref} className={cx("agcs-chart__tooltip", className)}>
      {heading}
      <div className="agcs-chart__tooltip-items">
        {items.map((item, index) => {
          const key = nameKey ?? item.name ?? item.dataKey ?? "value";
          const series = seriesOf(config, item, key);
          const swatch = color ?? item.payload?.fill ?? item.color;
          if (formatter && item.value !== undefined && item.name !== undefined) {
            return (
              <div key={String(item.dataKey ?? index)} className="agcs-chart__tooltip-item">
                {formatter(item.value, item.name, item, index, item.payload)}
              </div>
            );
          }
          return (
            <div key={String(item.dataKey ?? index)} className="agcs-chart__tooltip-item">
              {hideIndicator ? null : series?.icon ? (
                <series.icon aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  className="agcs-chart__indicator"
                  data-indicator={indicator}
                  data-focus={isFocus(series, swatch) ? "" : undefined}
                  style={{ "--indicator": swatch }}
                />
              )}
              <span className="agcs-chart__tooltip-name">{series?.label ?? item.name}</span>
              {item.value !== undefined && item.value !== null ? (
                <span className="agcs-chart__tooltip-value">{formatValue(item.value)}</span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
});

/**
 * Contenido de la leyenda: muestra y nombre de cada serie, en línea.
 * Úsala solo cuando no se pueda etiquetar directo sobre la línea o la barra.
 * @param {{ payload?: any[], verticalAlign?: "top" | "middle" | "bottom", hideIcon?: boolean, nameKey?: string, className?: string }} props
 */
export const ChartLegendContent = forwardRef(function ChartLegendContent(
  { payload, verticalAlign = "bottom", hideIcon = false, nameKey, className },
  ref,
) {
  const { config } = useChart();
  const items = (payload ?? []).filter((item) => item && item.type !== "none");
  if (items.length === 0) return null;
  return (
    <ul ref={ref} className={cx("agcs-chart__legend", className)} data-align={verticalAlign}>
      {items.map((item, index) => {
        const key = nameKey ?? item.dataKey ?? "value";
        const series = seriesOf(config, item, key);
        return (
          <li key={String(item.value ?? index)} className="agcs-chart__legend-item">
            {hideIcon ? null : series?.icon ? (
              <series.icon aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="agcs-chart__indicator"
                data-focus={isFocus(series, item.color) ? "" : undefined}
                style={{ "--indicator": item.color }}
              />
            )}
            <span>{series?.label ?? item.value}</span>
          </li>
        );
      })}
    </ul>
  );
});
