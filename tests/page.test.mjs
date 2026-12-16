// Contrato de las piezas de pantalla con React 18 y 19: Page (barra,
// encabezado, entrada de módulo, Volver, secciones y columnas), Stat,
// FilterChips y DescriptionList.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const MODULES = ["ui/page.jsx", "ui/stat.jsx", "ui/filter-chips.jsx", "ui/description-list.jsx"];

for (const version of REACT_VERSIONS) {
  describe(`Pantalla · ${version.name}`, () => {
    let lib;
    let h;
    before(async () => {
      lib = await loadWith(version, MODULES);
      h = lib.createElement;
    });

    it("PageHeader: eyebrow con chevron, un h1 display, subtítulo, meta y acciones", () => {
      const view = mount(lib, h(lib.PageHeader, null,
        h(lib.PageHeaderContent, null,
          h(lib.PageEyebrow, null, "Explore · Q3 2026"),
          h(lib.PageTitle, null, "Portafolio de bets"),
          h(lib.PageSubtitle, null, "Experiment concentra el portafolio"),
          h(lib.PageMeta, null, "24 bets activos")),
        h(lib.PageActions, null, h("button", null, "Nuevo bet"))));
      try {
        const eyebrow = view.$(".agcs-page-header__eyebrow");
        assert.equal(eyebrow.tagName, "P");
        assert.match(eyebrow.className, /agcs-label/);
        assert.equal(eyebrow.querySelector(".agcs-chevron").getAttribute("aria-hidden"), "true");
        assert.equal(eyebrow.textContent, ">>Explore · Q3 2026");
        const title = view.$("h1");
        assert.match(title.className, /agcs-display/);
        assert.equal(view.container.querySelectorAll("h1").length, 1);
        assert.match(view.$(".agcs-page-header__subtitle").className, /agcs-subtitle/);
        assert.equal(view.$(".agcs-page-header__actions button").textContent, "Nuevo bet");
      } finally { view.unmount(); }
    });

    it("ModuleEntry va sobre el grid y su ícono es decorativo", () => {
      const view = mount(lib, h(lib.ModuleEntry, null,
        h(lib.PageHeaderContent, null, h(lib.PageTitle, null, "Portafolio")),
        h(lib.ModuleEntryIcon, null, h("svg"))));
      try {
        const entry = view.$("header");
        assert.match(entry.className, /\bagcs-module-entry\b/);
        assert.match(entry.className, /\bagcs-grid\b/);
        assert.equal(view.$(".agcs-module-entry__icon").getAttribute("aria-hidden"), "true");
      } finally { view.unmount(); }
    });

    it("PageBack es un enlace con forma de botón: flecha y destino, «Volver a …» para el lector", () => {
      const Link = (props) => h("a", { ...props, "data-router": "si" });
      const view = mount(lib, h("div", null,
        h(lib.PageBack, { href: "/bets" }, "Bets"),
        h(lib.PageBack, { as: Link, href: "/labs" }, "Incubation Labs")));
      try {
        const [plain, routed] = view.container.querySelectorAll("a");
        assert.equal(plain.getAttribute("href"), "/bets");
        assert.match(plain.className, /\bagcs-button\b/);
        assert.match(plain.className, /\bagcs-page-back\b/);
        assert.equal(plain.textContent, "Volver a Bets");
        assert.equal(plain.querySelector(".agcs-page-back__hint").textContent, "Volver a ");
        assert.equal(plain.querySelector("svg").getAttribute("aria-hidden"), "true");
        assert.equal(routed.dataset.router, "si");
        assert.equal(routed.textContent, "Volver a Incubation Labs");
      } finally { view.unmount(); }
    });

    it("PageSection se nombra con su h2; aria-label manda si lo hay", () => {
      const view = mount(lib, h("div", null,
        h(lib.PageSection, null,
          h(lib.PageSectionHeader, null,
            h(lib.PageSectionTitle, null, "Requieren atención"),
            h(lib.PageSectionDescription, null, "Bets con guardrail cruzado"),
            h(lib.PageSectionActions, null, h("button", null, "Ver todos")))),
        h(lib.PageSection, { "aria-label": "Tabla" }, h("p", null, "x"))));
      try {
        const [named, labelled] = view.container.querySelectorAll("section");
        const heading = named.querySelector("h2");
        assert.ok(heading.id);
        assert.equal(named.getAttribute("aria-labelledby"), heading.id);
        assert.match(heading.className, /agcs-h3/);
        assert.equal(labelled.getAttribute("aria-labelledby"), null);
        assert.equal(labelled.getAttribute("aria-label"), "Tabla");
      } finally { view.unmount(); }
    });

    it("PageBar es un header; PageBody, PageColumns y PageAside arman el contenido", () => {
      const view = mount(lib, h("div", null,
        h(lib.PageBar, null, h(lib.PageBarTitle, null, "Inicio"), h(lib.PageBarEnd, null, h("button", null, "Cuenta"))),
        h(lib.PageBody, null, h(lib.PageColumns, null, h("div", null, "Principal"), h(lib.PageAside, null, "Lateral")))));
      try {
        assert.equal(view.$(".agcs-page-bar").tagName, "HEADER");
        assert.ok(view.$(".agcs-page-bar__end button"));
        assert.equal(view.$(".agcs-page-bar > span").className, "agcs-h4 agcs-page-bar__title");
        assert.equal(view.$(".agcs-page-body > .agcs-page-columns > aside").className, "agcs-page-columns__aside");
      } finally { view.unmount(); }
    });

    it("Stat: <dl> con término y cifras en formato de México; delta con signo", () => {
      const view = mount(lib, h(lib.StatGroup, { "aria-label": "Indicadores" },
        h(lib.Stat, null,
          h(lib.StatLabel, null, "Monto"),
          h(lib.StatValue, { value: 48200, format: { style: "currency", currency: "MXN", maximumFractionDigits: 0 } }),
          h(lib.StatComparison, { delta: 1240.5 }, "vs noviembre")),
        h(lib.Stat, null,
          h(lib.StatLabel, null, "Tasa de validación"),
          h(lib.StatValue, { value: 0.42, format: { style: "percent" } }),
          h(lib.StatComparison, { delta: 0.06, format: { style: "percent" } }, "vs Q2"),
          h(lib.StatState, null, h("span", null, "On-track"))),
        h(lib.Stat, null,
          h(lib.StatLabel, null, "Guardrails"),
          h(lib.StatValue, null, "2 de 24"),
          h(lib.StatComparison, { delta: 0 }),
          h(lib.StatComparison, null, "Revisar antes del viernes"))));
      try {
        const list = view.$("dl.agcs-stat-group");
        assert.equal(list.getAttribute("aria-label"), "Indicadores");
        const values = [...view.container.querySelectorAll("dd.agcs-stat__value")].map((node) => node.textContent);
        assert.deepEqual(values, ["$48,200", "42%", "2 de 24"]);
        const comparisons = [...view.container.querySelectorAll(".agcs-stat__comparison")].map((node) => node.textContent);
        assert.deepEqual(comparisons, ["+1,240.5 vs noviembre", "+6% vs Q2", "0", "Revisar antes del viernes"]);
        assert.equal(view.container.querySelectorAll("dt.agcs-stat__label").length, 3);
        assert.equal(view.$(".agcs-stat__state").tagName, "DD");
        assert.equal(lib.formatStat(-1.5), "-1.5");
      } finally { view.unmount(); }
    });

    it("FilterChips: grupo con nombre, chips con «Quitar filtro …» y el foco pasa al siguiente", () => {
      let field;
      function Host() {
        const [filters, setFilters] = lib.useState(["Estado: En riesgo", "Área: Studio", "DRI: Ana"]);
        const ref = lib.useRef(null);
        return h("div", null,
          h("input", { ref: (node) => { ref.current = node; field = node; }, "aria-label": "Buscar" }),
          h(lib.FilterChips, { fallbackFocusRef: ref, onClearAll: () => setFilters([]) },
            filters.map((text) => h(lib.FilterChip, { key: text, onRemove: () => setFilters((all) => all.filter((x) => x !== text)) }, text))));
      }
      const view = mount(lib, h(Host));
      try {
        const group = view.$(".agcs-filter-chips");
        assert.equal(group.getAttribute("role"), "group");
        assert.equal(group.getAttribute("aria-label"), "Filtros activos");
        const remove = (name) => view.container.querySelector(`button[aria-label="Quitar filtro ${name}"]`);
        assert.ok(remove("Estado: En riesgo"));
        assert.match(remove("Estado: En riesgo").className, /agcs-button--icon/);
        view.act(() => { remove("Estado: En riesgo").focus(); remove("Estado: En riesgo").click(); });
        assert.equal(document.activeElement, remove("Área: Studio"));
        view.act(() => { remove("DRI: Ana").click(); });
        assert.equal(document.activeElement, remove("Área: Studio"), "el último pasa el foco al anterior");
        view.act(() => { remove("Área: Studio").click(); });
        assert.equal(view.$(".agcs-filter-chips"), null, "sin filtros no dibuja nada");
        assert.equal(document.activeElement, field);
      } finally { view.unmount(); }
    });

    it("FilterChips: «Quitar filtros» los quita todos y devuelve el foco al campo", () => {
      const single = mount(lib, h(lib.FilterChips, { onClearAll: () => {} }, h(lib.FilterChip, { onRemove: () => {} }, "Etapa: Validate")));
      try {
        assert.equal([...single.container.querySelectorAll("button")].length, 1, "con un chip no repite su ×");
      } finally { single.unmount(); }
      let field;
      function Host() {
        const [filters, setFilters] = lib.useState(["Estado: En riesgo", "Etapa: Validate"]);
        const ref = lib.useRef(null);
        return h("div", null,
          h("input", { ref: (node) => { ref.current = node; field = node; } }),
          h(lib.FilterChips, { fallbackFocusRef: ref, onClearAll: () => setFilters([]) },
            filters.map((text) => h(lib.FilterChip, { key: text, label: text, onRemove: () => {} }, h("b", null, text)))));
      }
      const view = mount(lib, h(Host));
      try {
        assert.ok(view.container.querySelector('button[aria-label="Quitar filtro Estado: En riesgo"]'), "label nombra un chip con nodos");
        const clear = [...view.container.querySelectorAll("button")].find((node) => node.textContent === "Quitar filtros");
        view.act(() => { clear.click(); });
        assert.equal(view.$(".agcs-filter-chips"), null);
        assert.equal(document.activeElement, field);
      } finally { view.unmount(); }
    });

    it("DescriptionList: <dl> con pares y orientación", () => {
      const view = mount(lib, h(lib.DescriptionList, { orientation: "vertical" },
        h(lib.DescriptionItem, null, h(lib.DescriptionTerm, null, "DRI"), h(lib.DescriptionDetails, null, "Ana Torres")),
        h(lib.DescriptionItem, null, h(lib.DescriptionTerm, null, "Cierre"), h(lib.DescriptionDetails, null, "Sin fecha"))));
      try {
        const list = view.$("dl");
        assert.equal(list.dataset.orientation, "vertical");
        assert.deepEqual([...list.querySelectorAll("dt")].map((node) => node.textContent), ["DRI", "Cierre"]);
        assert.deepEqual([...list.querySelectorAll("dd")].map((node) => node.textContent), ["Ana Torres", "Sin fecha"]);
      } finally { view.unmount(); }
      const plain = mount(lib, h(lib.DescriptionList));
      try { assert.equal(plain.$("dl").dataset.orientation, "horizontal"); } finally { plain.unmount(); }
    });
  });
}
