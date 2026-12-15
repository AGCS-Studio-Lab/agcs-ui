// Contrato de DataTable: ordenar por columna, elegir filas y paginar sobre
// Table, Pagination y Checkbox. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const rows = [
  { id: "mx", pais: "México", monto: 1200 },
  { id: "co", pais: "Colombia", monto: 300 },
  { id: "ar", pais: "Argentina", monto: null },
  { id: "cl", pais: "Chile", monto: 4500.5 },
  { id: "pe", pais: "Perú", monto: 80 },
];
const columns = [
  { key: "pais", header: "País", sortable: true },
  { key: "monto", header: "Monto", numeric: true, sortable: true },
];

for (const version of REACT_VERSIONS) {
  describe(`DataTable · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/data-table.jsx"]); });

    const firstColumn = (view) => [...view.container.querySelectorAll("tbody tr")].map((tr) => tr.cells[0].textContent);

    it("pinta columnas y filas; las cifras numeric a la derecha y en español", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.DataTable, { columns, rows, caption: "Montos por país" }));
      try {
        assert.ok(view.$(".agcs-data-table table.agcs-table"));
        assert.equal(view.$("caption").textContent, "Montos por país");
        assert.deepEqual(firstColumn(view), ["México", "Colombia", "Argentina", "Chile", "Perú"]);
        const cell = view.container.querySelector("tbody tr:nth-child(4) td:nth-child(2)");
        assert.ok(cell.hasAttribute("data-numeric"));
        assert.equal(cell.textContent, new Intl.NumberFormat("es").format(4500.5));
        assert.equal(view.$(".agcs-data-table__footer"), null);
      } finally { view.unmount(); }
    });

    it("el encabezado ordena: ascendente, descendente y sin orden; vacíos al final", () => {
      const h = lib.createElement;
      const changes = [];
      const view = mount(lib, h(lib.DataTable, { columns, rows, onSortingChange: (s) => changes.push(s) }));
      try {
        const [pais, monto] = view.container.querySelectorAll("th");
        assert.equal(monto.getAttribute("aria-sort"), "none");
        const button = monto.querySelector("button.agcs-data-table__sort");
        view.act(() => button.click());
        assert.equal(monto.getAttribute("aria-sort"), "ascending");
        assert.equal(button.dataset.direction, "asc");
        assert.deepEqual(firstColumn(view), ["Perú", "Colombia", "México", "Chile", "Argentina"]);
        view.act(() => button.click());
        assert.equal(monto.getAttribute("aria-sort"), "descending");
        assert.deepEqual(firstColumn(view), ["Chile", "México", "Colombia", "Perú", "Argentina"]);
        view.act(() => button.click());
        assert.equal(monto.getAttribute("aria-sort"), "none");
        assert.deepEqual(firstColumn(view), ["México", "Colombia", "Argentina", "Chile", "Perú"]);
        view.act(() => pais.querySelector("button").click());
        assert.deepEqual(firstColumn(view), ["Argentina", "Chile", "Colombia", "México", "Perú"]);
        assert.deepEqual(changes, [
          { key: "monto", direction: "asc" }, { key: "monto", direction: "desc" }, null, { key: "pais", direction: "asc" },
        ]);
      } finally { view.unmount(); }
    });

    it("elige filas: la casilla del encabezado queda mixta y luego elige la página", () => {
      const h = lib.createElement;
      const changes = [];
      const view = mount(lib, h(lib.DataTable, { columns, rows, selectable: true, onSelectedChange: (ids) => changes.push(ids) }));
      try {
        const boxes = () => [...view.container.querySelectorAll('[role="checkbox"]')];
        const [all, mexico] = boxes();
        assert.equal(all.getAttribute("aria-label"), "Elegir las filas de esta página");
        assert.equal(mexico.getAttribute("aria-label"), "Elegir México");
        view.act(() => mexico.click());
        assert.equal(view.$("tbody tr").dataset.state, "selected");
        assert.equal(all.getAttribute("aria-checked"), "mixed");
        assert.match(view.$(".agcs-data-table__summary").textContent, /1 elegida/);
        view.act(() => all.click());
        assert.equal(all.getAttribute("aria-checked"), "true");
        assert.equal(view.container.querySelectorAll('tbody tr[data-state="selected"]').length, 5);
        view.act(() => all.click());
        assert.equal(all.getAttribute("aria-checked"), "false");
        assert.deepEqual(changes, [["mx"], ["mx", "co", "ar", "cl", "pe"], []]);
      } finally { view.unmount(); }
    });

    it("pagina con pageSize: rango, página actual y extremos deshabilitados", () => {
      const h = lib.createElement;
      const pages = [];
      const view = mount(lib, h(lib.DataTable, { columns, rows, pageSize: 2, onPageChange: (p) => pages.push(p) }));
      try {
        assert.deepEqual(firstColumn(view), ["México", "Colombia"]);
        assert.equal(view.$(".agcs-data-table__summary").textContent, "Filas 1–2 de 5");
        const prev = view.$(".agcs-pagination__previous");
        assert.equal(prev.disabled, true);
        assert.equal(view.$('[aria-current="page"]').getAttribute("aria-label"), "Página 1");
        view.act(() => view.$(".agcs-pagination__next").click());
        assert.deepEqual(firstColumn(view), ["Argentina", "Chile"]);
        view.act(() => view.$('[aria-label="Página 3"]').click());
        assert.deepEqual(firstColumn(view), ["Perú"]);
        assert.equal(view.$(".agcs-data-table__summary").textContent, "Filas 5–5 de 5");
        assert.equal(view.$(".agcs-pagination__next").disabled, true);
        view.act(() => view.container.querySelectorAll("th button")[0].click());
        assert.deepEqual(firstColumn(view), ["Argentina", "Chile"]);
        assert.deepEqual(pages, [2, 3, 1]);
      } finally { view.unmount(); }
    });

    it("sin filas dice «Sin resultados» en una celda que ocupa todo el ancho", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.DataTable, { columns, rows: [], selectable: true }));
      try {
        const cell = view.$(".agcs-data-table__empty");
        assert.equal(cell.textContent, "Sin resultados");
        assert.equal(cell.colSpan, 3);
        assert.ok(view.$('[role="checkbox"]').hasAttribute("data-disabled"));
      } finally { view.unmount(); }
    });

    it("pageList deja siete casillas como mucho", () => {
      assert.deepEqual(lib.pageList(1, 10), [1, 2, 3, 4, 5, "end-gap", 10]);
      assert.deepEqual(lib.pageList(5, 10), [1, "start-gap", 4, 5, 6, "end-gap", 10]);
      assert.deepEqual(lib.pageList(10, 10), [1, "start-gap", 6, 7, 8, 9, 10]);
      assert.deepEqual(lib.pageList(2, 3), [1, 2, 3]);
    });
  });
}
