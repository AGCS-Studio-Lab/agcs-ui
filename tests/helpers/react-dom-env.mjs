// Entorno de prueba para los componentes de ui/: un DOM de jsdom y el componente
// compilado con esbuild dos veces, una con React 19 (management) y otra con
// React 18 (DRIs). Cada prueba corre con las dos.
import { build } from "esbuild";
import { JSDOM } from "jsdom";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (key in globalThis) continue;
  globalThis[key] = dom.window[key];
}
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Base UI escucha con { signal }: jsdom solo acepta su propio AbortSignal.
globalThis.AbortController = dom.window.AbortController;
globalThis.AbortSignal = dom.window.AbortSignal;

export const REACT_VERSIONS = [
  { name: "React 19", alias: {} },
  { name: "React 18", alias: { react: "react-18", "react-dom": "react-dom-18" } },
];

const outDir = mkdtempSync(join(tmpdir(), "agcs-ui-disclosure-"));

// Lo que falta en jsdom y Base UI usa: medir, observar tamaño y animaciones.
globalThis.ResizeObserver ??= class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.ResizeObserver ??= globalThis.ResizeObserver;
window.matchMedia ??= (query) => ({
  matches: false, media: query, onchange: null,
  addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; },
});
globalThis.matchMedia ??= window.matchMedia;
window.Element.prototype.getAnimations ??= function getAnimations() { return []; };
window.Element.prototype.scrollIntoView ??= function scrollIntoView() {};
window.HTMLElement.prototype.hasPointerCapture ??= function hasPointerCapture() { return false; };
window.HTMLElement.prototype.setPointerCapture ??= function setPointerCapture() {};
window.HTMLElement.prototype.releasePointerCapture ??= function releasePointerCapture() {};
globalThis.PointerEvent ??= class PointerEvent extends window.MouseEvent {
  constructor(type, init = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.pointerType = init.pointerType ?? "mouse";
  }
};
window.PointerEvent ??= globalThis.PointerEvent;

const DEFAULT_MODULES = ["ui/disclosure.jsx", "ui/select.jsx", "ui/date-field.jsx", "ui/switch.jsx"];
const cache = new Map();

/**
 * Compila los componentes con la versión de React pedida y devuelve sus
 * exports. `modules` son rutas desde la raíz del repo; por defecto, los
 * primitivos sin dependencias.
 */
export async function loadWith(version, modules = DEFAULT_MODULES) {
  const key = `${version.name}:${modules.join(",")}`;
  if (!cache.has(key)) cache.set(key, compile(version, modules));
  return cache.get(key);
}

async function compile(version, modules) {
  const result = await build({
    stdin: {
      contents: [
        ...modules.map((path) => `export * from ${JSON.stringify(join(root, path))};`),
        `export { createElement, act, useState, useRef, Fragment } from "react";`,
        `export { createRoot } from "react-dom/client";`,
      ].join("\n"),
      resolveDir: root,
      loader: "jsx",
    },
    bundle: true,
    write: false,
    format: "esm",
    platform: "browser",
    jsx: "automatic",
    // Chevron, BrandFooter, BrandIcon y LabStamp importan `cn` de la app.
    alias: { "@/lib/utils": join(root, "catalog/shims/lib-utils.js"), ...version.alias },
    define: { "process.env.NODE_ENV": '"development"' },
    logLevel: "silent",
  });
  const name = `${version.name}-${modules.map((path) => path.replace(/^ui\//, "")).join("-")}`;
  const file = join(outDir, `${name.replace(/\W+/g, "-").slice(0, 180)}.mjs`);
  writeFileSync(file, result.outputFiles[0].text);
  return import(pathToFileURL(file).href);
}

/** Monta un árbol y devuelve el contenedor y funciones para interactuar. */
export function mount(lib, element) {
  const container = document.createElement("div");
  document.body.append(container);
  const outside = document.createElement("button");
  outside.textContent = "Fuera";
  document.body.append(outside);
  let root;
  lib.act(() => {
    root = lib.createRoot(container);
    root.render(element);
  });
  return {
    container,
    outside,
    $(selector) {
      return container.querySelector(selector);
    },
    act(fn) {
      lib.act(fn);
    },
    unmount() {
      lib.act(() => root.unmount());
      container.remove();
      outside.remove();
    },
  };
}

export function pointerDown(target) {
  const Ctor = window.PointerEvent ?? window.MouseEvent;
  target.dispatchEvent(new Ctor("pointerdown", { bubbles: true, cancelable: true }));
}

export function keyDown(target, key) {
  target.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

export function focusOut(from, to) {
  from.dispatchEvent(new window.FocusEvent("focusout", { bubbles: true, relatedTarget: to }));
}
