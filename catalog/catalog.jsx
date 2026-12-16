// Catálogo de AGCS UI: una sección por ítem del registro @agcs, con su
// descripción, el comando para instalarlo y una muestra viva. Lo arma
// tools/build-catalog.mjs en catalog/dist/index.html.
import { Component, StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import registry from "../registry.json";
import pkg from "../package.json";
import { demos as base } from "./demos/base.jsx";
import { demos as a } from "./demos/a.jsx";
import { demos as b } from "./demos/b.jsx";
import { demos as c } from "./demos/c.jsx";
import { demos as d } from "./demos/d.jsx";
import { demos as e } from "./demos/e.jsx";
import { demos as f } from "./demos/f.jsx";

/** @typedef {{ render: () => import("react").ReactNode, column?: boolean, note?: string }} Demo */

/** @type {Record<string, Demo>} */
const DEMOS = { ...base, ...a, ...b, ...c, ...d, ...e, ...f, tokens: { render: () => <Tokens />, column: true, note: "Roles de color y de espacio. Los roles de espacio crecen con la pantalla: section a 48 px desde 768 px, page a 24 y 32 px." } };

// Grupos de la navegación. Lo que no esté aquí cae en «Otros», para que un
// ítem nuevo del registro aparezca aunque nadie actualice esta lista.
const GROUPS = [
  ["Base y marca", ["tokens", "palette", "utils", "checks", "typography", "chevron", "brand-footer", "brand-icon", "lab-stamp", "bpmn", "direction"]],
  ["Acciones", ["button", "button-group", "toggle", "toggle-group", "segmented", "link", "open"]],
  ["Formularios", ["field", "label", "input", "textarea", "input-group", "input-otp", "checkbox", "radio-group", "switch", "slider", "select", "native-select", "date-field", "calendar"]],
  ["Contenido", ["card", "item", "alert", "badge", "kbd", "separator", "avatar", "empty", "skeleton", "spinner", "progress", "aspect-ratio", "scroll-area", "resizable", "carousel"]],
  ["Abrir y cerrar", ["disclosure", "accordion", "collapsible", "tabs"]],
  ["Datos", ["table", "data-table", "chart"]],
  ["Navegación", ["breadcrumb", "pagination", "sidebar", "navigation-menu", "menubar", "context-menu", "popup-menu", "command"]],
  ["Ventanas y avisos", ["dialog", "alert-dialog", "sheet", "drawer", "popover", "hover-card", "tooltip", "toast"]],
  ["Conversación e IA", ["message", "bubble", "marker", "message-scroller", "attachment", "code-block", "trace", "questionnaire"]],
  ["Maquetación de pantalla", ["page", "stat", "filter-chips", "description-list"]],
  ["Pantallas base", ["app-shell", "dashboard", "list", "detail", "form", "settings", "sign-in", "states"]],
];

const items = registry.items.filter((item) => item.name !== "all");
const byName = new Map(items.map((item) => [item.name, item]));
const grouped = new Set(GROUPS.flatMap(([, names]) => names));
const SECTIONS = [
  ...GROUPS.map(([title, names]) => [title, names.filter((name) => byName.has(name)).map((name) => byName.get(name))]),
  ["Otros", items.filter((item) => !grouped.has(item.name))],
].filter(([, list]) => list.length > 0);

const DOCS = "https://github.com/AGCS-Studio-Lab/agcs-ui/blob/main/docs/libreria.md";

function Tokens() {
  const roles = ["--surface", "--surface-2", "--grid", "--rule", "--field-edge", "--ink-3", "--ink-2", "--ink", "--highlight"];
  const states = ["ok", "warn", "risk"];
  const series = [1, 2, 3, 4, 5, 6, 7];
  const swatch = { width: 56, height: 40, border: "1px solid var(--rule)" };
  const steps = [1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24];
  const spaceRoles = ["related", "group", "section", "page"];
  const bar = (size) => ({ width: size, height: 16, background: "var(--ink)" });
  const row = { display: "grid", gridTemplateColumns: "192px auto", alignItems: "center", gap: 16, margin: 0, whiteSpace: "nowrap" };
  return (
    <>
      <div className="catalog__swatches">
        {roles.map((role) => (
          <figure key={role}>
            <div style={{ ...swatch, background: `var(${role})`, borderColor: role === "--highlight" ? "var(--highlight-edge)" : "var(--rule)" }} />
            <figcaption>{role}</figcaption>
          </figure>
        ))}
      </div>
      <div className="catalog__swatches">
        {states.map((state) => (
          <figure key={state}>
            <div style={{ ...swatch, background: `var(--state-${state}-bg)`, color: `var(--state-${state}-ink)`, borderColor: state === "ok" ? "var(--state-ok-edge)" : "var(--rule)", display: "grid", placeItems: "center", fontSize: 12 }}>Aa</div>
            <figcaption>--state-{state}</figcaption>
          </figure>
        ))}
        {series.map((n) => (
          <figure key={n}>
            <div style={{ ...swatch, background: `var(--series-${n})` }} />
            <figcaption>--series-{n}</figcaption>
          </figure>
        ))}
      </div>
      <div style={{ display: "grid", gap: 8 }} aria-label="Escala de espaciado">
        {steps.map((n) => (
          <figure key={n} style={row}>
            <figcaption>--space-{n} · {n * 4} px</figcaption>
            <div style={bar(`var(--space-${n})`)} />
          </figure>
        ))}
      </div>
      <div style={{ display: "grid", gap: 8 }} aria-label="Espacio por rol">
        {spaceRoles.map((role) => (
          <figure key={role} style={row}>
            <figcaption>--space-{role}</figcaption>
            <div style={bar(`var(--space-${role})`)} />
          </figure>
        ))}
      </div>
    </>
  );
}

class DemoBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) return <p className="catalog__note">La muestra falló: {String(this.state.error.message || this.state.error)}</p>;
    return this.props.children;
  }
}

function Item({ item }) {
  const demo = DEMOS[item.name];
  const exception = item.meta?.exception;
  const shown = demo?.render?.();
  return (
    <section className="catalog__item" id={item.name} aria-labelledby={`${item.name}-title`}>
      <div className="catalog__head">
        <h2 id={`${item.name}-title`}>{item.title || item.name}</h2>
        {exception && <span className="catalog__tag catalog__tag--exception">Excepción</span>}
      </div>
      <p className="catalog__desc">{item.description}</p>
      {exception && <p className="catalog__desc">Excepción a las reglas: {exception}</p>}
      <p className="catalog__install"><code>npx shadcn add @agcs/{item.name}</code></p>
      {shown != null && shown !== false && (
        <div className={`catalog__demo${demo.column ? " catalog__demo--column" : ""}`}>
          <DemoBoundary>{shown}</DemoBoundary>
        </div>
      )}
      {demo?.note && <p className="catalog__note">{demo.note}</p>}
      {!demo && <p className="catalog__note">Sin muestra visual: es código o configuración.</p>}
    </section>
  );
}

function ThemeToggle() {
  // Arranca en el modo que pida la página que lo aloja (`.dark` o data-theme).
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark") || document.documentElement.dataset.theme === "dark");
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  return (
    <div className="agcs-segmented" role="group" aria-label="Modo de color">
      <button type="button" className="agcs-segmented__option" aria-pressed={!dark} onClick={() => setDark(false)}>Claro</button>
      <button type="button" className="agcs-segmented__option" aria-pressed={dark} onClick={() => setDark(true)}>Oscuro</button>
    </div>
  );
}

function Catalog() {
  const [query, setQuery] = useState("");
  const match = useMemo(() => {
    const words = query.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/\s+/).filter(Boolean);
    return (item) => {
      const text = `${item.name} ${item.title} ${item.description}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
      return words.every((word) => text.includes(word));
    };
  }, [query]);
  const count = items.length;
  return (
    <div className="catalog">
      <nav className="catalog__nav" aria-label="Componentes">
        <div className="catalog__brand">
          <h1>AGCS UI</h1>
          <p>v{pkg.version} · {count} ítems</p>
        </div>
        <div className="catalog__search">
          <input className="agcs-input" type="search" placeholder="Buscar" aria-label="Buscar componente" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        {SECTIONS.map(([title, list]) => {
          const visible = list.filter(match);
          if (visible.length === 0) return null;
          return (
            <div key={title} className="catalog__group">
              <p className="catalog__group-title">{title}</p>
              <ol>
                {visible.map((item) => (
                  <li key={item.name}>
                    <a href={`#${item.name}`}>
                      <span>{item.title || item.name}</span>
                      {item.meta?.exception && <small>Exc.</small>}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </nav>
      <main className="catalog__main">
        <div className="catalog__bar">
          <div className="catalog__intro">
            <p className="agcs-label">Librería de componentes de AGCS</p>
            <p>
              Los componentes de shadcn/ui hechos con las reglas de AGCS, sobre Base UI y CSS plano con los roles de
              color. Se instalan con el CLI de shadcn desde el registro <code>@agcs</code>: <code>npx shadcn add @agcs/all</code> trae
              todo. Cómo configurarlo, en <a className="agcs-link" href={DOCS}>docs/libreria.md</a>.
            </p>
            <p>Lo marcado como Excepción rompe una regla de las apps: se usa solo con una entrada en «allow» de agcs-toggles.json y su motivo.</p>
          </div>
          <ThemeToggle />
        </div>
        {SECTIONS.map(([title, list]) => {
          const visible = list.filter(match);
          if (visible.length === 0) return null;
          return (
            <div key={title}>
              <p className="agcs-label catalog__section">{title}</p>
              {visible.map((item) => <Item key={item.name} item={item} />)}
            </div>
          );
        })}
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><Catalog /></StrictMode>);
