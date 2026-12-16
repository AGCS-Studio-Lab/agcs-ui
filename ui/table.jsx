// AGCS UI — Table v0.1. Tabla plana: líneas finas en --rule, sin grid de
// construcción ni rayado (docs/grid.md). Encabezados como etiqueta mono en
// mayúsculas. Filas de 44 px.
//
//   numeric       en TableHead y TableCell alinea a la derecha con cifras de
//                 ancho fijo (data-numeric; también vale la clase
//                 agcs-table__cell--numeric).
//   data-state    "selected" en TableRow la marca con --surface-2.
//
// La tabla va dentro de un contenedor con scroll horizontal; el ref llega a
// la <table>. Una fila que abre algo lleva su enlace con .agcs-open. DataTable
// se arma sobre estas piezas. Importa ui/table.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Table = forwardRef(
  /** @param {import("react").TableHTMLAttributes<HTMLTableElement> & { containerClassName?: string }} props @param {import("react").ForwardedRef<HTMLTableElement>} ref */
  function Table({ className, containerClassName, ...props }, ref) {
    return (
      <div className={cx("agcs-table-container", containerClassName)}>
        <table {...props} ref={ref} className={cx("agcs-table", className)} />
      </div>
    );
  },
);

export const TableHeader = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLTableSectionElement>} props @param {import("react").ForwardedRef<HTMLTableSectionElement>} ref */
  function TableHeader({ className, ...props }, ref) {
    return <thead {...props} ref={ref} className={cx("agcs-table__header", className)} />;
  },
);

export const TableBody = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLTableSectionElement>} props @param {import("react").ForwardedRef<HTMLTableSectionElement>} ref */
  function TableBody({ className, ...props }, ref) {
    return <tbody {...props} ref={ref} className={cx("agcs-table__body", className)} />;
  },
);

export const TableFooter = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLTableSectionElement>} props @param {import("react").ForwardedRef<HTMLTableSectionElement>} ref */
  function TableFooter({ className, ...props }, ref) {
    return <tfoot {...props} ref={ref} className={cx("agcs-table__footer", className)} />;
  },
);

export const TableRow = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLTableRowElement>} props @param {import("react").ForwardedRef<HTMLTableRowElement>} ref */
  function TableRow({ className, ...props }, ref) {
    return <tr {...props} ref={ref} className={cx("agcs-table__row", className)} />;
  },
);

/**
 * @typedef {{ numeric?: boolean }} NumericProp
 */

export const TableHead = forwardRef(
  /** @param {import("react").ThHTMLAttributes<HTMLTableCellElement> & NumericProp} props @param {import("react").ForwardedRef<HTMLTableCellElement>} ref */
  function TableHead({ className, numeric = false, ...props }, ref) {
    return (
      <th scope="col" {...props} ref={ref} data-numeric={numeric || undefined}
        className={cx("agcs-table__head", className)} />
    );
  },
);

export const TableCell = forwardRef(
  /** @param {import("react").TdHTMLAttributes<HTMLTableCellElement> & NumericProp} props @param {import("react").ForwardedRef<HTMLTableCellElement>} ref */
  function TableCell({ className, numeric = false, ...props }, ref) {
    return <td {...props} ref={ref} data-numeric={numeric || undefined} className={cx("agcs-table__cell", className)} />;
  },
);

export const TableCaption = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLTableCaptionElement>} props @param {import("react").ForwardedRef<HTMLTableCaptionElement>} ref */
  function TableCaption({ className, ...props }, ref) {
    return <caption {...props} ref={ref} className={cx("agcs-table__caption", className)} />;
  },
);
