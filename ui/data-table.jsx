"use client";
// AGCS UI — DataTable v0.1. Tabla de datos sobre Table, Pagination y Checkbox:
// ordena por columna, elige filas y pagina, sin dependencias de terceros.
//
//   columns     [{ key, header, cell?, numeric?, sortable?, sortValue? }].
//               Sin `cell`, la celda muestra row[key]; una cifra en columna
//               numeric sale con el formato de México.
//   sorting     { key, direction: "asc" | "desc" } o null. El encabezado de
//               una columna sortable es un botón que pasa de ascendente a
//               descendente y a sin orden; el <th> lleva aria-sort. Las
//               celdas vacías van al final en los dos sentidos.
//   selected    ids de las filas elegidas (getRowId). La casilla del
//               encabezado elige o suelta las filas de la página; queda
//               mixta si solo hay algunas. La fila elegida va en --surface-2.
//   pageSize    sin él, todas las filas. Con él, paginación debajo y el
//               rango a la izquierda. Al cambiar el orden vuelve a la página 1.
//
// sorting, selected y page aceptan su forma controlada (con on…Change) o
// default…. Importa ui/data-table.css junto con table, pagination, checkbox y
// button, después de tokens/colors.css.
import { forwardRef, useMemo, useState } from "react";
import { Checkbox } from "./checkbox.jsx";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "./pagination.jsx";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./table.jsx";
import { cx } from "./utils.js";

/**
 * @template Row
 * @typedef {{
 *   key: string,
 *   header: import("react").ReactNode,
 *   cell?: (row: Row) => import("react").ReactNode,
 *   numeric?: boolean,
 *   sortable?: boolean,
 *   sortValue?: (row: Row) => unknown,
 * }} DataTableColumn
 */

/** @typedef {{ key: string, direction: "asc" | "desc" } | null} DataTableSorting */

// Números en formato de México: 1,240.5 (Max, 16.12.2026).
const NUMBER = new Intl.NumberFormat("es-MX");
const COLLATOR = new Intl.Collator("es-MX", { numeric: true, sensitivity: "base" });

function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const set = (next) => {
    if (!controlled) setInner(next);
    onChange?.(next);
  };
  return [controlled ? value : inner, set];
}

const defaultRowId = (row, index) => String(row?.id ?? index);

const isEmpty = (value) => value === null || value === undefined || value === "";

function compare(a, b) {
  if ((typeof a === "number" && typeof b === "number") || (a instanceof Date && b instanceof Date)) return a - b;
  return COLLATOR.compare(String(a), String(b));
}

/** Páginas que se muestran: siempre siete casillas como mucho, con «…». */
export function pageList(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(page - 1, count - 4));
  const end = Math.min(count - 1, Math.max(page + 1, 5));
  const list = [1];
  if (start > 2) list.push("start-gap");
  for (let number = start; number <= end; number += 1) list.push(number);
  if (end < count - 1) list.push("end-gap");
  list.push(count);
  return list;
}

/**
 * @template Row
 * @param {Omit<import("react").HTMLAttributes<HTMLDivElement>, "onChange"> & {
 *   columns: DataTableColumn<Row>[],
 *   rows: Row[],
 *   getRowId?: (row: Row, index: number) => string,
 *   getRowLabel?: (row: Row) => string,
 *   sorting?: DataTableSorting, defaultSorting?: DataTableSorting, onSortingChange?: (sorting: DataTableSorting) => void,
 *   selectable?: boolean,
 *   selected?: string[], defaultSelected?: string[], onSelectedChange?: (ids: string[]) => void,
 *   pageSize?: number, page?: number, defaultPage?: number, onPageChange?: (page: number) => void,
 *   caption?: import("react").ReactNode,
 *   emptyLabel?: import("react").ReactNode,
 * }} props
 */
function DataTableImpl(
  {
    columns, rows, getRowId = defaultRowId, getRowLabel,
    sorting: sortingProp, defaultSorting = null, onSortingChange,
    selectable = false, selected: selectedProp, defaultSelected = [], onSelectedChange,
    pageSize, page: pageProp, defaultPage = 1, onPageChange,
    caption, emptyLabel = "Sin resultados", className, ...props
  },
  ref,
) {
  const [sorting, setSorting] = useControllable(sortingProp, defaultSorting, onSortingChange);
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  const [pageValue, setPage] = useControllable(pageProp, defaultPage, onPageChange);

  const entries = useMemo(() => rows.map((row, index) => ({ row, index, id: getRowId(row, index) })), [rows, getRowId]);

  const sorted = useMemo(() => {
    const column = sorting && columns.find((item) => item.key === sorting.key);
    if (!column) return entries;
    const read = column.sortValue ?? ((row) => row?.[column.key]);
    const sign = sorting.direction === "desc" ? -1 : 1;
    return [...entries].sort((x, y) => {
      const a = read(x.row);
      const b = read(y.row);
      if (isEmpty(a) || isEmpty(b)) return isEmpty(a) === isEmpty(b) ? x.index - y.index : isEmpty(a) ? 1 : -1;
      return sign * compare(a, b) || x.index - y.index;
    });
  }, [entries, columns, sorting]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const page = Math.min(Math.max(1, pageValue), pageCount);
  const visible = pageSize ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted;

  const chosen = new Set(selected);
  const onPage = visible.filter((entry) => chosen.has(entry.id)).length;
  const allOnPage = visible.length > 0 && onPage === visible.length;

  function toggleSort(key) {
    const next = sorting?.key !== key
      ? { key, direction: "asc" }
      : sorting.direction === "asc" ? { key, direction: "desc" } : null;
    setSorting(next);
    if (pageSize && page !== 1) setPage(1);
  }

  function toggleRow(id, checked) {
    setSelected(checked ? [...selected.filter((item) => item !== id), id] : selected.filter((item) => item !== id));
  }

  function togglePage() {
    const ids = new Set(visible.map((entry) => entry.id));
    setSelected(allOnPage ? selected.filter((id) => !ids.has(id)) : [...selected.filter((id) => !ids.has(id)), ...ids]);
  }

  const label = getRowLabel ?? ((row) => `Elegir ${String(row?.[columns[0]?.key] ?? "fila")}`);
  const span = columns.length + (selectable ? 1 : 0);
  const from = visible.length ? (page - 1) * (pageSize ?? 0) + 1 : 0;
  const to = visible.length ? from + visible.length - 1 : 0;

  return (
    <div {...props} ref={ref} className={cx("agcs-data-table", className)}>
      <Table>
        {caption != null ? <TableCaption>{caption}</TableCaption> : null}
        <TableHeader>
          <TableRow>
            {selectable ? (
              <TableHead>
                <Checkbox
                  aria-label="Elegir las filas de esta página"
                  checked={allOnPage}
                  indeterminate={onPage > 0 && !allOnPage}
                  disabled={visible.length === 0}
                  onCheckedChange={togglePage}
                />
              </TableHead>
            ) : null}
            {columns.map((column) => {
              const active = sorting?.key === column.key ? sorting.direction : undefined;
              return (
                <TableHead
                  key={column.key}
                  numeric={column.numeric}
                  aria-sort={column.sortable ? (active === "asc" ? "ascending" : active === "desc" ? "descending" : "none") : undefined}
                >
                  {column.sortable ? (
                    <button type="button" className="agcs-data-table__sort" data-direction={active}
                      onClick={() => toggleSort(column.key)}>
                      <span>{column.header}</span>
                      <SortIcon direction={active} />
                    </button>
                  ) : column.header}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.length === 0 ? (
            <TableRow>
              <TableCell colSpan={span} className="agcs-data-table__empty">{emptyLabel}</TableCell>
            </TableRow>
          ) : visible.map(({ row, id }) => {
            const isChosen = chosen.has(id);
            return (
              <TableRow key={id} data-state={isChosen ? "selected" : undefined}>
                {selectable ? (
                  <TableCell>
                    <Checkbox aria-label={label(row)} checked={isChosen}
                      onCheckedChange={(checked) => toggleRow(id, checked)} />
                  </TableCell>
                ) : null}
                {columns.map((column) => {
                  const value = row?.[column.key];
                  const content = column.cell
                    ? column.cell(row)
                    : column.numeric && typeof value === "number" ? NUMBER.format(value) : value;
                  return <TableCell key={column.key} numeric={column.numeric}>{content}</TableCell>;
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {pageSize || (selectable && selected.length > 0) ? (
        <div className="agcs-data-table__footer">
          <p className="agcs-data-table__summary" aria-live="polite">
            {pageSize ? `Filas ${from}–${to} de ${sorted.length}` : `${sorted.length} filas`}
            {selectable && selected.length > 0 ? ` · ${selected.length} ${selected.length === 1 ? "elegida" : "elegidas"}` : null}
          </p>
          {pageSize && pageCount > 1 ? (
            <Pagination className="agcs-data-table__pagination">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
                </PaginationItem>
                {pageList(page, pageCount).map((item) => (
                  <PaginationItem key={item}>
                    {typeof item === "number" ? (
                      <PaginationLink isActive={item === page} aria-label={`Página ${item}`}
                        onClick={() => item !== page && setPage(item)}>
                        {item}
                      </PaginationLink>
                    ) : <PaginationEllipsis />}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext disabled={page === pageCount} onClick={() => setPage(page + 1)} />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export const DataTable = forwardRef(DataTableImpl);

/** @param {{ direction?: "asc" | "desc" }} props */
function SortIcon({ direction }) {
  const d = direction === "asc" ? "M8 13V3M4 7l4-4 4 4" : direction === "desc" ? "M8 3v10M4 9l4 4 4-4" : "M5 6l3-3 3 3M5 10l3 3 3-3";
  return (
    <svg className="agcs-data-table__sort-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
