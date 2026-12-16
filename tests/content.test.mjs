// Contrato de los componentes de contenido con React 18 y 19: ButtonGroup,
// Kbd, Separator, Badge, Card, Alert, AspectRatio, Skeleton, Spinner, Empty,
// Item, Table, Breadcrumb y Pagination.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const MODULES = ["ui/button-group.jsx", "ui/kbd.jsx", "ui/separator.jsx", "ui/badge.jsx", "ui/card.jsx",
  "ui/alert.jsx", "ui/aspect-ratio.jsx", "ui/skeleton.jsx", "ui/spinner.jsx", "ui/empty.jsx", "ui/item.jsx",
  "ui/table.jsx", "ui/breadcrumb.jsx", "ui/pagination.jsx"];

for (const version of REACT_VERSIONS) {
  describe(`Contenido · ${version.name}`, () => {
    let lib;
    let h;
    before(async () => {
      lib = await loadWith(version, MODULES);
      h = lib.createElement;
    });

    it("ButtonGroup es un grupo con orientación; texto y separador", () => {
      const view = mount(lib, h(lib.ButtonGroup, { "aria-label": "Formato", orientation: "vertical" },
        h("button", { className: "agcs-button" }, "A"),
        h(lib.ButtonGroupSeparator),
        h(lib.ButtonGroupText, null, "px")));
      try {
        const group = view.$(".agcs-button-group");
        assert.equal(group.getAttribute("role"), "group");
        assert.equal(group.getAttribute("data-orientation"), "vertical");
        assert.equal(view.$(".agcs-button-group__separator").getAttribute("role"), "separator");
        assert.equal(view.$(".agcs-button-group__text").textContent, "px");
      } finally { view.unmount(); }
    });

    it("Kbd y KbdGroup son <kbd>", () => {
      const view = mount(lib, h(lib.KbdGroup, null, h(lib.Kbd, null, "Ctrl"), "+", h(lib.Kbd, null, "K")));
      try {
        assert.equal(view.$("kbd").className, "agcs-kbd-group");
        assert.equal(view.container.querySelectorAll("kbd.agcs-kbd").length, 2);
      } finally { view.unmount(); }
    });

    it("Separator decorativo por defecto; semántico con decorative={false}", () => {
      const view = mount(lib, h("div", null,
        h(lib.Separator),
        h(lib.Separator, { decorative: false, orientation: "vertical" })));
      try {
        const [decorative, semantic] = view.container.querySelectorAll(".agcs-separator");
        assert.equal(decorative.getAttribute("role"), "none");
        assert.equal(decorative.getAttribute("data-orientation"), "horizontal");
        assert.equal(semantic.getAttribute("role"), "separator");
        assert.equal(semantic.getAttribute("aria-orientation"), "vertical");
        assert.equal(semantic.getAttribute("data-orientation"), "vertical");
      } finally { view.unmount(); }
    });

    it("Badge: outline por defecto y una clase por variante", () => {
      const variants = ["solid", "muted", "ok", "warn", "risk", "highlight"];
      const view = mount(lib, h("div", null,
        h(lib.Badge, null, "Borrador"),
        ...variants.map((variant) => h(lib.Badge, { key: variant, variant }, variant))));
      try {
        const [first, ...rest] = view.container.querySelectorAll(".agcs-badge");
        assert.equal(first.className, "agcs-badge agcs-badge--outline");
        assert.deepEqual(rest.map((badge) => badge.getAttribute("data-variant")), variants);
        assert.ok(rest.at(-1).classList.contains("agcs-badge--highlight"));
      } finally { view.unmount(); }
    });

    it("Card con sus partes", () => {
      const view = mount(lib, h(lib.Card, null,
        h(lib.CardHeader, null, h(lib.CardTitle, null, "Pulse"), h(lib.CardDescription, null, "Semana 50"),
          h(lib.CardAction, null, "…")),
        h(lib.CardContent, null, "Cuerpo"), h(lib.CardFooter, null, "Pie")));
      try {
        for (const part of ["header", "title", "description", "action", "content", "footer"]) {
          assert.ok(view.$(`.agcs-card__${part}`), part);
        }
      } finally { view.unmount(); }
    });

    it("Alert: destructive es role=alert; el resto, status", () => {
      const view = mount(lib, h("div", null,
        h(lib.Alert, null, h(lib.AlertTitle, null, "Guardado")),
        h(lib.Alert, { variant: "destructive" }, h(lib.AlertTitle, null, "No se guardó"),
          h(lib.AlertDescription, null, "Revisa la conexión y vuelve a intentar."))));
      try {
        const [plain, error] = view.container.querySelectorAll(".agcs-alert");
        assert.equal(plain.getAttribute("role"), "status");
        assert.ok(plain.classList.contains("agcs-alert--default"));
        assert.equal(error.getAttribute("role"), "alert");
        assert.ok(error.classList.contains("agcs-alert--destructive"));
        assert.ok(error.querySelector(".agcs-alert__description"));
      } finally { view.unmount(); }
    });

    it("AspectRatio pone la proporción; Skeleton es decorativo; Spinner dice que carga", () => {
      const view = mount(lib, h("div", null,
        h(lib.AspectRatio, { ratio: 16 / 9, style: { maxWidth: 320 } }),
        h(lib.Skeleton, { style: { width: 120 } }),
        h(lib.Spinner, { size: 20 })));
      try {
        const box = view.$(".agcs-aspect-ratio");
        assert.equal(box.style.aspectRatio, String(16 / 9));
        assert.equal(box.style.maxWidth, "320px");
        assert.equal(view.$(".agcs-skeleton").getAttribute("aria-hidden"), "true");
        const spinner = view.$("svg.agcs-spinner");
        assert.equal(spinner.getAttribute("role"), "status");
        assert.equal(spinner.getAttribute("aria-label"), "Cargando");
        assert.equal(spinner.getAttribute("width"), "20");
      } finally { view.unmount(); }
    });

    it("Empty va sobre el grid de construcción", () => {
      const view = mount(lib, h(lib.Empty, null,
        h(lib.EmptyHeader, null, h(lib.EmptyMedia, { variant: "icon" }, "□"),
          h(lib.EmptyTitle, null, "Sin proyectos"), h(lib.EmptyDescription, null, "Crea el primero.")),
        h(lib.EmptyContent, null, h("button", null, "Crear proyecto"))));
      try {
        const empty = view.$(".agcs-empty");
        assert.ok(empty.classList.contains("agcs-grid"));
        assert.equal(view.$(".agcs-empty__media").getAttribute("data-variant"), "icon");
      } finally { view.unmount(); }
    });

    it("Item: con href es un enlace .agcs-open; sin href, un div", () => {
      const view = mount(lib, h(lib.ItemGroup, null,
        h(lib.Item, { variant: "outline" }, h(lib.ItemContent, null, h(lib.ItemTitle, null, "Fija"))),
        h(lib.ItemSeparator),
        h(lib.Item, { href: "/labs/1" }, h(lib.ItemMedia, { variant: "icon" }, "□"),
          h(lib.ItemContent, null, h(lib.ItemTitle, null, "Lab 1"), h(lib.ItemDescription, null, "Abierto")),
          h(lib.ItemActions, null, ">>"))));
      try {
        assert.equal(view.$(".agcs-item-group").getAttribute("role"), "list");
        const [still, link] = view.container.querySelectorAll(".agcs-item");
        assert.equal(still.tagName, "DIV");
        assert.equal(still.classList.contains("agcs-open"), false);
        assert.ok(still.classList.contains("agcs-item--outline"));
        assert.equal(link.tagName, "A");
        assert.equal(link.getAttribute("href"), "/labs/1");
        assert.ok(link.classList.contains("agcs-open"));
      } finally { view.unmount(); }
    });

    it("Table: contenedor con scroll, encabezado con scope y celdas numéricas", () => {
      let node = null;
      const view = mount(lib, h(lib.Table, { ref: (el) => { node = el; } },
        h(lib.TableCaption, null, "Resultados de la semana"),
        h(lib.TableHeader, null, h(lib.TableRow, null,
          h(lib.TableHead, null, "Área"), h(lib.TableHead, { numeric: true }, "Avance"))),
        h(lib.TableBody, null, h(lib.TableRow, { "data-state": "selected" },
          h(lib.TableCell, null, "Operaciones"), h(lib.TableCell, { numeric: true }, "72 %"))),
        h(lib.TableFooter, null, h(lib.TableRow, null, h(lib.TableCell, null, "Total"), h(lib.TableCell, { numeric: true }, "72 %")))));
      try {
        assert.ok(view.$(".agcs-table-container > table.agcs-table"));
        assert.equal(node, view.$("table"));
        const [area, avance] = view.container.querySelectorAll("th");
        assert.equal(area.getAttribute("scope"), "col");
        assert.equal(area.hasAttribute("data-numeric"), false);
        assert.equal(avance.getAttribute("data-numeric"), "true");
        assert.equal(view.$("tbody tr").getAttribute("data-state"), "selected");
        assert.equal(view.$("tbody td:last-child").getAttribute("data-numeric"), "true");
        assert.ok(view.$("tfoot.agcs-table__footer"));
        assert.ok(view.$("caption.agcs-table__caption"));
      } finally { view.unmount(); }
    });

    it("Breadcrumb: enlaces .agcs-link, chevron oculto y página actual", () => {
      function RouterLink({ to, ...props }) {
        return h("a", { ...props, href: to, "data-router": "true" });
      }
      const view = mount(lib, h(lib.Breadcrumb, null, h(lib.BreadcrumbList, null,
        h(lib.BreadcrumbItem, null, h(lib.BreadcrumbLink, { href: "/" }, "Inicio")),
        h(lib.BreadcrumbSeparator),
        h(lib.BreadcrumbItem, null, h(lib.BreadcrumbLink, { as: RouterLink, to: "/labs" }, "Labs")),
        h(lib.BreadcrumbSeparator),
        h(lib.BreadcrumbItem, null, h(lib.BreadcrumbEllipsis)),
        h(lib.BreadcrumbItem, null, h(lib.BreadcrumbPage, null, "Lab 1")))));
      try {
        assert.equal(view.$("nav").getAttribute("aria-label"), "Ruta");
        const links = view.container.querySelectorAll("a.agcs-link.agcs-breadcrumb__link");
        assert.equal(links.length, 2);
        assert.equal(links[1].getAttribute("href"), "/labs");
        assert.equal(links[1].getAttribute("data-router"), "true");
        const separator = view.$(".agcs-breadcrumb__separator");
        assert.equal(separator.textContent, ">>");
        assert.equal(separator.getAttribute("aria-hidden"), "true");
        assert.equal(view.$(".agcs-breadcrumb__page").getAttribute("aria-current"), "page");
        assert.equal(view.$(".agcs-breadcrumb__ellipsis").getAttribute("aria-hidden"), "true");
      } finally { view.unmount(); }
    });

    it("Pagination: actual en tinta, anterior y siguiente con nombre y tooltip", () => {
      const calls = [];
      const view = mount(lib, h(lib.Pagination, null, h(lib.PaginationContent, null,
        h(lib.PaginationItem, null, h(lib.PaginationPrevious, { disabled: true, onClick: () => calls.push("prev") })),
        h(lib.PaginationItem, null, h(lib.PaginationLink, { href: "?p=1", isActive: true }, "1")),
        h(lib.PaginationItem, null, h(lib.PaginationLink, { href: "?p=2" }, "2")),
        h(lib.PaginationItem, null, h(lib.PaginationEllipsis)),
        h(lib.PaginationItem, null, h(lib.PaginationNext, { href: "?p=2" })))));
      try {
        assert.equal(view.$("nav").getAttribute("aria-label"), "Paginación");
        const prev = view.$(".agcs-pagination__previous");
        assert.equal(prev.tagName, "BUTTON");
        assert.equal(prev.disabled, true);
        assert.equal(prev.getAttribute("aria-label"), "Página anterior");
        assert.equal(prev.getAttribute("data-tip"), "Página anterior");
        assert.equal(prev.getAttribute("data-tip-align"), "start");
        assert.ok(prev.classList.contains("agcs-button") && prev.classList.contains("agcs-button--icon"));
        view.act(() => prev.click());
        assert.deepEqual(calls, []);
        const [current, other] = view.container.querySelectorAll(".agcs-pagination__link");
        assert.equal(current.getAttribute("aria-current"), "page");
        assert.equal(other.hasAttribute("aria-current"), false);
        const next = view.$(".agcs-pagination__next");
        assert.equal(next.tagName, "A");
        assert.equal(next.getAttribute("href"), "?p=2");
        assert.equal(next.getAttribute("aria-label"), "Página siguiente");
        assert.equal(next.getAttribute("data-tip-align"), "end");
        assert.equal(view.$(".agcs-pagination__sr").textContent, "Más páginas");
      } finally { view.unmount(); }
    });

    it("Pagination: deshabilitado no navega con el Link del router ni corre su onClick", () => {
      const calls = [];
      // Un Link de router mínimo: navega con `to` al hacer clic.
      const Link = ({ to, onClick, ...props }) => h("a", { ...props, href: to, "data-router": "", onClick: (event) => { onClick?.(event); calls.push(`ir ${to}`); } });
      const view = mount(lib, h(lib.PaginationNext, { as: Link, to: "/p/9", disabled: true, onClick: () => calls.push("clic") }));
      try {
        const next = view.$("a");
        assert.equal(next.hasAttribute("data-router"), false);
        assert.equal(next.hasAttribute("href"), false);
        assert.equal(next.hasAttribute("to"), false);
        view.act(() => next.click());
        assert.deepEqual(calls, []);
      } finally { view.unmount(); }
    });

    it("Pagination: un enlace deshabilitado pierde el href y el foco", () => {
      const view = mount(lib, h(lib.PaginationNext, { href: "?p=9", disabled: true }));
      try {
        const next = view.$("a");
        assert.equal(next.hasAttribute("href"), false);
        assert.equal(next.getAttribute("aria-disabled"), "true");
        assert.equal(next.tabIndex, -1);
      } finally { view.unmount(); }
    });
  });
}
