// Contrato de Chart: el config publica roles de color como --color-<clave>, el
// tooltip y la leyenda leen sus nombres y las cifras van en español. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

// jsdom no maquetala: el contenedor mide 0 y Recharts no pinta. Se le da un
// tamaño fijo para que ResponsiveContainer mida como en el navegador.
Object.defineProperty(window.HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 400 });
Object.defineProperty(window.HTMLElement.prototype, "clientHeight", { configurable: true, get: () => 225 });

const config = {
  monto: { label: "Monto", color: "series-1" },
  meta: { label: "Meta" },
  "Costo total": { label: "Costo total", color: "focus" },
};

for (const version of REACT_VERSIONS) {
  describe(`Chart · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/chart.jsx"]); });

    it("publica cada serie como variable de rol; sin color, gris", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.ChartContainer, { config, id: "ventas" }, h("svg")));
      try {
        const root = view.$(".agcs-chart");
        assert.equal(root.dataset.chart, "chart-ventas");
        assert.equal(root.style.getPropertyValue("--color-monto"), "var(--series-1)");
        assert.equal(root.style.getPropertyValue("--color-meta"), "var(--chart-rest)");
        assert.equal(root.style.getPropertyValue("--color-Costo-total"), "var(--chart-focus)");
        assert.ok(root.querySelector(".recharts-responsive-container svg"));
      } finally { view.unmount(); }
    });

    it("un color que no es rol avisa y cae en gris", () => {
      const warnings = [];
      const warn = console.warn;
      console.warn = (message) => warnings.push(String(message));
      try {
        assert.deepEqual(lib.chartVars({ x: { color: "red" } }), { "--color-x": "var(--chart-rest)" });
      } finally { console.warn = warn; }
      assert.equal(warnings.length, 1);
      assert.match(warnings[0], /"x".*"red"/);
      assert.deepEqual(lib.FOCUS_MARK, { fill: "var(--chart-focus)", stroke: "var(--highlight-edge)", strokeWidth: 1 });
    });

    it("el tooltip nombra las series con el config y formatea en español", () => {
      const h = lib.createElement;
      const payload = [
        { dataKey: "monto", name: "monto", value: 1234567.5, color: "var(--color-monto)", payload: { mes: "Ene" } },
        { dataKey: "meta", name: "meta", value: 900000, color: "var(--color-meta)", payload: { mes: "Ene" } },
        { dataKey: "Costo total", name: "Costo total", value: 12, payload: { fill: "var(--chart-focus)" } },
      ];
      const view = mount(lib, h(lib.ChartContainer, { config },
        h(lib.ChartTooltipContent, { active: true, payload, label: "Ene" })));
      try {
        assert.equal(view.$(".agcs-chart__tooltip-label").textContent, "Ene");
        const names = [...view.container.querySelectorAll(".agcs-chart__tooltip-name")].map((el) => el.textContent);
        assert.deepEqual(names, ["Monto", "Meta", "Costo total"]);
        const values = [...view.container.querySelectorAll(".agcs-chart__tooltip-value")].map((el) => el.textContent);
        const es = new Intl.NumberFormat("es", { useGrouping: "always" });
        assert.deepEqual(values, [es.format(1234567.5), es.format(900000), "12"]);
        const swatches = view.container.querySelectorAll(".agcs-chart__indicator");
        assert.equal(swatches[0].style.getPropertyValue("--indicator"), "var(--color-monto)");
        assert.equal(swatches[0].hasAttribute("data-focus"), false);
        assert.equal(swatches[2].hasAttribute("data-focus"), true);
      } finally { view.unmount(); }
    });

    it("inactivo no pinta nada; hideLabel, hideIndicator y formatter", () => {
      const h = lib.createElement;
      const payload = [{ dataKey: "monto", name: "monto", value: 5, color: "var(--color-monto)" }];
      const off = mount(lib, h(lib.ChartTooltipContent, { active: false, payload, label: "Ene" }));
      try { assert.equal(off.container.innerHTML, ""); } finally { off.unmount(); }
      const view = mount(lib, h(lib.ChartTooltipContent, {
        active: true, payload, label: "Ene", hideLabel: true, hideIndicator: true,
      }));
      try {
        assert.equal(view.$(".agcs-chart__tooltip-label"), null);
        assert.equal(view.$(".agcs-chart__indicator"), null);
        assert.equal(view.$(".agcs-chart__tooltip-name").textContent, "monto");
      } finally { view.unmount(); }
      const custom = mount(lib, h(lib.ChartTooltipContent, {
        active: true, payload, label: "ene", labelFormatter: (label) => `Mes: ${label}`,
        formatter: (value, name) => `${name} = ${value}`,
      }));
      try {
        assert.equal(custom.$(".agcs-chart__tooltip-label").textContent, "Mes: ene");
        assert.equal(custom.$(".agcs-chart__tooltip-item").textContent, "monto = 5");
      } finally { custom.unmount(); }
    });

    it("la leyenda lista las series con su nombre y su muestra", () => {
      const h = lib.createElement;
      const payload = [
        { value: "monto", dataKey: "monto", color: "var(--color-monto)" },
        { value: "meta", dataKey: "meta", color: "var(--color-meta)" },
      ];
      const view = mount(lib, h(lib.ChartContainer, { config },
        h(lib.ChartLegendContent, { payload, verticalAlign: "top" })));
      try {
        const legend = view.$(".agcs-chart__legend");
        assert.equal(legend.tagName, "UL");
        assert.equal(legend.dataset.align, "top");
        assert.deepEqual([...legend.querySelectorAll("li")].map((li) => li.textContent), ["Monto", "Meta"]);
        assert.equal(legend.querySelector(".agcs-chart__indicator").style.getPropertyValue("--indicator"), "var(--color-monto)");
      } finally { view.unmount(); }
    });

    it("ChartStyle escribe las mismas variables como hoja de estilo", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.ChartStyle, { id: "chart-x", config: { monto: { color: "series-2" } } }));
      try {
        assert.equal(view.$("style").textContent, '[data-chart="chart-x"] {\n  --color-monto: var(--series-2);\n}');
      } finally { view.unmount(); }
    });
  });
}
