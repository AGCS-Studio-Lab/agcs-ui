// Las pantallas base de blocks/: se arman solo con ui/, sin CSS propio, y
// pasan los tres checkers que corre cada app (toggles, movimiento y
// espaciado) como si ya estuvieran copiadas en la app. Después, lo que hace
// cada una con React 18 y 19.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { scan as scanMotion } from "../tools/check-motion.mjs";
import { scan as scanSpacing } from "../tools/check-spacing.mjs";
import { scan as scanToggles } from "../tools/check-toggles.mjs";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

// El act asíncrono de React, compilado para el navegador, agenda su trabajo con
// un MessageChannel que nunca cierra y el proceso no termina. Aquí basta una
// tarea con setTimeout.
globalThis.MessageChannel = class MessageChannel {
  constructor() {
    const port1 = { onmessage: null, close() {} };
    this.port1 = port1;
    this.port2 = { postMessage: (data) => setTimeout(() => port1.onmessage?.({ data }), 0), close() {} };
  }
};
const FILES = readdirSync(join(root, "blocks")).filter((name) => name.endsWith(".jsx")).sort();
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function type(input, value) {
  const proto = input instanceof window.HTMLTextAreaElement ? window.HTMLTextAreaElement : window.HTMLInputElement;
  Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(input, value);
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
}

describe("blocks/: reglas de una pantalla", () => {
  it("hay ocho pantallas", () => {
    assert.deepEqual(FILES, ["app-shell.jsx", "dashboard.jsx", "detail.jsx", "form.jsx", "list.jsx", "settings.jsx",
      "sign-in.jsx", "states.jsx"]);
  });

  for (const name of FILES) {
    const path = `blocks/${name}`;
    const source = readFileSync(join(root, path), "utf8");

    it(`${name}: importa solo de ui/, react y recharts; sin CSS propio`, () => {
      const specs = [...source.matchAll(/^import[^"]*"([^"]+)";$/gm)].map(([, spec]) => spec);
      assert.ok(specs.length > 0);
      for (const spec of specs) assert.match(spec, /^(?:\.\.\/ui\/[\w-]+\.jsx|react|recharts)$/, `${path} importa ${spec}`);
    });

    it(`${name}: sin style en línea, salvo el tamaño de un Skeleton`, () => {
      for (const line of source.split("\n").filter((text) => /\bstyle=/.test(text))) {
        assert.match(line, /<Skeleton style=\{\{[^}]*\}\} \/>/, `${path}: ${line.trim()}`);
      }
    });

    it(`${name}: empieza con "use client" y explica qué es`, () => {
      assert.match(source, /^"use client";\n\/\/ Pantalla base · /);
    });

    it(`${name}: pasa check-toggles, check-motion y check-spacing como en la app`, () => {
      const inApp = source.replaceAll('"../ui/', '"@/agcs-ui/ui/');
      const at = `src/pantallas/${name}`;
      assert.deepEqual(scanToggles(inApp, at), [], "check-toggles");
      assert.deepEqual(scanMotion(inApp, at), [], "check-motion");
      assert.deepEqual(scanSpacing(inApp, at), [], "check-spacing");
    });
  }
});

for (const version of REACT_VERSIONS) {
  describe(`Pantallas base · ${version.name}`, () => {
    let lib;
    let h;
    let errors;
    const original = console.error;
    before(async () => {
      lib = await loadWith(version, FILES.map((name) => `blocks/${name}`).filter((path) => !path.endsWith("states.jsx"))
        .concat("blocks/states.jsx"));
      h = lib.createElement;
      errors = [];
      console.error = (...args) => { errors.push(args.map(String).join(" ")); };
    });
    after(() => { console.error = original; });

    const real = () => errors.filter((text) => !/width\(0\) and height\(0\)|width\(-?\d+\) and height\(-?\d+\) of chart/.test(text));
    const button = (view, name) => [...view.container.querySelectorAll("button")].find((node) => node.textContent.trim() === name);
    const all = (root, name) => [...root.querySelectorAll("button")].filter((node) => node.textContent.trim() === name);

    it("cada pantalla monta sin errores y tiene un solo h1", () => {
      const screens = [
        h(lib.AppShell, null, h("p", null, "Contenido")),
        h(lib.DashboardScreen), h(lib.ListScreen), h(lib.DetailScreen), h(lib.FormScreen),
        h(lib.SettingsScreen), h(lib.SignInScreen), h(lib.NotFoundScreen),
      ];
      for (const screen of screens) {
        errors.length = 0;
        const view = mount(lib, screen);
        try {
          assert.deepEqual(real(), []);
          const headings = view.container.querySelectorAll("h1").length;
          assert.ok(screen.type === lib.AppShell ? headings === 0 : headings === 1, `${screen.type.name}: ${headings} h1`);
        } finally { view.unmount(); }
      }
    });

    it("AppShell: el destino elegido es la página actual; onNavigate recibe la clave", () => {
      const went = [];
      const view = mount(lib, h(lib.AppShell, { active: "bets", onNavigate: (key) => went.push(key) }));
      try {
        const current = view.$('[aria-current="page"]');
        assert.equal(current.textContent, "Bets");
        assert.equal(current.getAttribute("href"), "/bets");
        assert.equal(view.$(".agcs-page-bar .agcs-h4").textContent, "Bets");
        assert.equal(view.$('[role="navigation"]').getAttribute("aria-label"), "Navegación principal");
        const checkIns = [...view.container.querySelectorAll("a")].find((node) => node.textContent === "Check-ins");
        const event = new window.MouseEvent("click", { bubbles: true, cancelable: true });
        view.act(() => checkIns.dispatchEvent(event));
        assert.deepEqual(went, ["check-ins"]);
        assert.equal(event.defaultPrevented, true);
      } finally { view.unmount(); }
    });

    it("AppShell: el menú de cuenta cambia de workspace y cierra sesión", () => {
      const log = [];
      const view = mount(lib, h(lib.AppShell, { onWorkspaceChange: (name) => log.push(name), onSignOut: () => log.push("salir") }));
      try {
        const trigger = view.$(".agcs-sidebar__footer .agcs-menu > .agcs-toggle");
        assert.equal(trigger.textContent.trim(), "Ana Torres · Studio");
        assert.equal(view.$(".agcs-page-bar__title").textContent, "Inicio");
        view.act(() => trigger.click());
        assert.equal(trigger.getAttribute("aria-expanded"), "true");
        const change = button(view, "Cambiar workspace");
        assert.equal(change.getAttribute("aria-expanded"), "false", "la lista de workspaces es un disclosure cerrado");
        view.act(() => change.click());
        assert.equal(view.$('.agcs-menu__item[aria-current="true"]').textContent, "Studio");
        view.act(() => button(view, "Lab").click());
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
        view.act(() => trigger.click());
        view.act(() => button(view, "Cerrar sesión").click());
        assert.deepEqual(log, ["Lab", "salir"]);
      } finally { view.unmount(); }
    });

    it("Dashboard: entrada de módulo sobre el grid, cuatro indicadores y filas que abren el bet", () => {
      const view = mount(lib, h(lib.DashboardScreen));
      try {
        assert.ok(view.$("header.agcs-module-entry.agcs-grid h1"));
        assert.equal(view.container.querySelectorAll(".agcs-stat").length, 4);
        assert.equal(view.container.querySelectorAll(".agcs-grid").length, 1, "el grid solo en la entrada");
        const rows = view.container.querySelectorAll('[role="list"] > [role="listitem"] > a.agcs-open');
        assert.equal(rows.length, 3);
        assert.equal(rows[0].getAttribute("href"), "/bets/b-07");
        assert.match(rows[0].textContent, /Guardrail cruzado/);
        assert.match(view.$("figure.agcs-chart-figure figcaption").textContent, /Experiment tiene 9 de 24 bets/);
        assert.match(view.$("figure .agcs-chart").getAttribute("aria-label"), /^Prototype: 6, Experiment: 9/);
      } finally { view.unmount(); }
    });

    it("Lista: buscar filtra y deja un chip; quitarlo devuelve el foco a la búsqueda", () => {
      const view = mount(lib, h(lib.ListScreen));
      try {
        const search = view.$("#bets-buscar");
        assert.equal(view.$('[role="search"]').contains(search), true);
        view.act(() => type(search, "mendez"));
        const names = [...view.container.querySelectorAll("tbody a")].map((node) => node.textContent);
        assert.deepEqual(names.sort(), ["Firma electrónica", "Marketplace B2B", "Pedidos por WhatsApp"]);
        assert.equal(view.$('[role="status"]').textContent, "3 de 12 bets");
        const remove = view.$('button[aria-label="Quitar filtro Búsqueda: «mendez»"]');
        view.act(() => { remove.focus(); remove.click(); });
        assert.equal(view.$(".agcs-filter-chips"), null);
        assert.equal(document.activeElement, search);
        assert.equal(view.$('[role="status"]').textContent, "12 bets");
      } finally { view.unmount(); }
    });

    it("Lista: sin coincidencias, el vacío ofrece quitar filtros; sin registros, crear el primero", () => {
      const view = mount(lib, h(lib.ListScreen));
      try {
        view.act(() => type(view.$("#bets-buscar"), "zzz"));
        assert.equal(view.$("table"), null);
        assert.match(view.$(".agcs-empty").textContent, /Ningún bet coincide con los filtros/);
        assert.ok(button(view, "Quitar filtros").classList.contains("agcs-button--primary"), "la acción del vacío es la principal, en lime");
        view.act(() => button(view, "Quitar filtros").click());
        assert.ok(view.$("table"));
        assert.equal(view.$("#bets-buscar").value, "");
      } finally { view.unmount(); }
      const none = mount(lib, h(lib.ListScreen, { rows: [] }));
      try {
        assert.match(none.$(".agcs-empty").textContent, /Todavía no hay bets/);
        assert.equal(none.$('.agcs-empty a[href="/bets/nuevo"]').textContent, "Crear el primer bet");
        assert.equal(none.$('.agcs-empty a[href="/bets/nuevo"]').classList.contains("agcs-button--primary"), true);
        assert.equal(none.container.querySelectorAll('a[href="/bets/nuevo"]').length, 1, "sin registros, una sola acción: la del vacío");
        assert.equal(none.$("#bets-buscar"), null);
      } finally { none.unmount(); }
    });

    it("Detalle: Volver, el guardrail avisado y Archivar con confirmación", async () => {
      const archived = [];
      const view = mount(lib, h(lib.DetailScreen, { onArchive: (bet) => archived.push(bet.id) }));
      try {
        assert.equal(view.$("a.agcs-page-back").textContent, "Volver a Bets");
        assert.equal(view.$('[role="alert"] .agcs-alert__title').textContent, "Guardrail cruzado: costo de adquisición");
        assert.equal(view.$("dl.agcs-description-list").dataset.orientation, "vertical");
        assert.match(view.$("dl.agcs-description-list").textContent, /Cierre previstoSin fecha/);
        view.act(() => button(view, "Archivar").click());
        await tick();
        const dialog = document.querySelector('[role="alertdialog"]');
        assert.match(dialog.textContent, /¿Archivar «Onboarding asistido»\?/);
        assert.match(dialog.textContent, /quedan de solo lectura/);
        view.act(() => all(dialog, "Archivar bet")[0].click());
        await tick();
        assert.deepEqual(archived, ["b-07"]);
        assert.equal(view.$(".agcs-page-header .agcs-badge").textContent, "Archivado");
        assert.match(view.$('[role="status"].agcs-alert').textContent, /quedó archivado/);
        assert.equal(button(view, "Archivar").disabled, true);
      } finally { view.unmount(); }
    });

    it("Formulario: enviar vacío resume lo que falta en el orden de la pantalla y lleva el foco al resumen", async () => {
      const view = mount(lib, h(lib.FormScreen));
      try {
        const submit = button(view, "Crear bet");
        assert.equal(submit.disabled, false);
        view.act(() => submit.click());
        await tick();
        const summary = view.$(".agcs-alert");
        assert.equal(summary.getAttribute("role"), "alert");
        assert.match(summary.textContent, /^Faltan 6 datos para crear el bet/);
        assert.deepEqual([...summary.querySelectorAll("a")].map((node) => node.getAttribute("href")),
          ["#bet-name", "#bet-hypothesis", "#bet-guardrail", "#bet-dri", "#bet-market", "#bet-start"]);
        assert.equal(document.activeElement, summary);
        const name = view.$("#bet-name");
        assert.equal(name.getAttribute("aria-invalid"), "true");
        assert.equal(name.getAttribute("aria-describedby"), "bet-name-ayuda bet-name-error");
        assert.equal(view.$("#bet-name-error").textContent, "Escribe el nombre del bet.");
        assert.equal(view.$("#bet-name-error").getAttribute("role"), null, "el resumen avisa; el campo no repite");
        view.act(() => type(name, "Onboarding asistido"));
        assert.equal(name.getAttribute("aria-invalid"), null, "valida al cambiar después del primer intento");
        assert.match(view.$(".agcs-alert").textContent, /^Faltan 5 datos/);
      } finally { view.unmount(); }
    });

    it("Formulario: con todo completo, crea y lo dice en la página", async () => {
      const sent = [];
      const initial = { name: "Pedidos por WhatsApp", hypothesis: "Si …", guardrail: "Costo menor a $600", dri: "Ana Torres",
        market: "México", start: "2026-12-16", end: "2026-12-01", budget: "260,000" };
      const view = mount(lib, h(lib.FormScreen, { initial, onSubmit: (values) => sent.push(values) }));
      try {
        view.act(() => button(view, "Crear bet").click());
        await tick();
        assert.match(view.$(".agcs-alert").textContent, /^Falta un dato para crear el bet/);
        assert.match(view.$(".agcs-alert").textContent, /Cierre previsto: El cierre va después del inicio\./);
        assert.deepEqual(sent, []);
        view.act(() => type(view.$("#bet-end input, input#bet-end"), "15/01/2027"));
        view.act(() => button(view, "Crear bet").click());
        await tick();
        assert.equal(sent.length, 1);
        assert.equal(sent[0].end, "2027-01-15");
        assert.match(view.$('[role="status"].agcs-alert').textContent, /«Pedidos por WhatsApp» quedó creado/);
        assert.equal(lib.validate({ ...initial, end: "", budget: "doscientos" }).budget, "Escribe solo la cifra en pesos, por ejemplo 260,000.");
      } finally { view.unmount(); }
    });

    it("Ajustes: el nombre vacío no se guarda; el interruptor dice su estado; salir pide confirmación", async () => {
      const left = [];
      const view = mount(lib, h(lib.SettingsScreen, { onLeave: () => left.push(true) }));
      try {
        const name = view.$("#ajustes-nombre");
        view.act(() => type(name, " "));
        view.act(() => button(view, "Guardar perfil").click());
        assert.equal(view.$("#ajustes-nombre-error").textContent, "Escribe tu nombre: así te ven en los bets y los check-ins.");
        assert.equal(name.getAttribute("aria-invalid"), "true");
        view.act(() => type(name, "Ana T."));
        view.act(() => button(view, "Guardar perfil").click());
        assert.equal(view.$("#ajustes-nombre-error"), null);
        assert.match(view.container.querySelector("form [role='status']").textContent, /^Guardado: Ana T\., Ciudad de México/);
        const weekly = view.$('[role="switch"][aria-labelledby="ajustes-aviso-weekly"]');
        assert.equal(weekly.getAttribute("aria-checked"), "false");
        assert.match(weekly.textContent, /Desactivado/);
        view.act(() => weekly.click());
        assert.equal(weekly.getAttribute("aria-checked"), "true");
        assert.match(weekly.textContent, /Activado/);
        view.act(() => button(view, "Salir de Studio").click());
        await tick();
        const dialog = document.querySelector('[role="alertdialog"]');
        assert.match(dialog.textContent, /alguien de la administración tiene que invitarte/);
        const confirm = all(dialog, "Salir de Studio")[0];
        assert.equal(confirm.dataset.variant, "destructive");
        view.act(() => confirm.click());
        await tick();
        assert.deepEqual(left, [true]);
        assert.match(view.container.textContent, /Saliste de Studio/);
      } finally { view.unmount(); }
    });

    it("Acceso: dice lo que falta en el campo y lleva el foco ahí", () => {
      const view = mount(lib, h(lib.SignInScreen));
      try {
        assert.equal(view.$("main.agcs-page-centered").dataset.screen, "true");
        view.act(() => button(view, "Entrar").click());
        assert.equal(view.$("#acceso-correo-error").textContent, "Escribe tu correo.");
        assert.equal(document.activeElement, view.$("#acceso-correo"));
        view.act(() => type(view.$("#acceso-correo"), "ana@ejemplo"));
        view.act(() => button(view, "Entrar").click());
        assert.equal(view.$("#acceso-correo-error").textContent, "Escribe el correo completo, como nombre@empresa.com.");
        view.act(() => type(view.$("#acceso-correo"), "ana@ejemplo.com"));
        view.act(() => button(view, "Entrar").click());
        assert.equal(view.$("#acceso-correo-error"), null);
        assert.equal(document.activeElement, view.$("#acceso-clave"));
        const reveal = button(view, "Mostrar");
        view.act(() => reveal.click());
        assert.equal(view.$("#acceso-clave").type, "text");
        assert.equal(reveal.getAttribute("aria-pressed"), "true");
        assert.equal(reveal.textContent, "Ocultar");
      } finally { view.unmount(); }
    });

    it("Acceso: con datos que no coinciden, avisa, borra la contraseña y no se envía dos veces", async () => {
      const calls = [];
      let finish;
      const onSignIn = (values) => { calls.push(values); return new Promise((resolve) => { finish = resolve; }); };
      const view = mount(lib, h(lib.SignInScreen, { onSignIn }));
      try {
        view.act(() => type(view.$("#acceso-correo"), " ana@ejemplo.com "));
        view.act(() => type(view.$("#acceso-clave"), "secreta"));
        view.act(() => button(view, "Entrar").click());
        const pending = view.$('button[type="submit"]');
        assert.equal(pending.textContent, "Entrando");
        assert.equal(pending.getAttribute("aria-disabled"), "true");
        view.act(() => pending.click());
        assert.equal(calls.length, 1);
        assert.deepEqual(calls[0], { email: "ana@ejemplo.com", password: "secreta" });
        await lib.act(async () => { finish("Revisa el correo y la contraseña. Después de cinco intentos, la cuenta se bloquea 15 minutos."); await tick(); });
        assert.match(view.$('[role="alert"].agcs-alert').textContent, /^No pudimos entrar con esos datos/);
        assert.equal(view.$("#acceso-clave").value, "");
        assert.equal(document.activeElement, view.$("#acceso-clave"));
        assert.equal(view.$('button[type="submit"]').textContent, "Entrar");
      } finally { view.unmount(); }
    });

    it("Estados: vacío con su acción, carga sin animación, error de una sección con Reintentar, página que no existe", () => {
      const retried = [];
      const view = mount(lib, h("div", null,
        h(lib.EmptyStage),
        h(lib.SectionLoading),
        h(lib.SectionError, { onRetry: () => retried.push(true) }),
        h(lib.NotFoundScreen)));
      try {
        const empty = view.$(".agcs-empty.agcs-grid");
        assert.match(empty.textContent, /Todavía no hay bets en Validate/);
        assert.equal(empty.querySelector("a").textContent, "Ver los 9 en Experiment");
        const loading = view.$('section[aria-busy="true"]');
        assert.equal(loading.querySelector('[role="status"]').textContent, "Cargando indicadores");
        assert.equal(loading.querySelectorAll(".agcs-skeleton").length, 13);
        assert.equal(loading.querySelector(".agcs-stat-group").getAttribute("aria-hidden"), "true");
        view.act(() => button(view, "Reintentar").click());
        assert.deepEqual(retried, [true]);
        assert.doesNotMatch(view.container.textContent, /404/);
        assert.equal(view.$(".agcs-page-centered").tagName, "DIV", "dentro del marco no es otro <main>");
        assert.equal(view.$('.agcs-page-centered a[href="/bets"]').textContent, "Ir a Bets");
      } finally { view.unmount(); }
    });

    it("Escape cierra el menú de cuenta y devuelve el foco", () => {
      const view = mount(lib, h(lib.AppShell));
      try {
        const trigger = view.$(".agcs-sidebar__footer .agcs-menu > .agcs-toggle");
        view.act(() => { trigger.focus(); trigger.click(); });
        view.act(() => keyDown(button(view, "Cerrar sesión"), "Escape"));
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
        assert.equal(document.activeElement, trigger);
      } finally { view.unmount(); }
    });
  });
}
