// La escala de espaciado (tokens/spacing.css) y sus nombres en Tailwind v3 y v4.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, it } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("tokens/spacing.css");
const STEPS = [0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24];
const ROLES = ["page", "section", "group", "related"];

// Bloques :root en orden: el base y los de cada @media.
const blocks = [...css.matchAll(/(@media[^{]*\{\s*)?:root\s*\{([^}]*)\}/g)].map(([, media = "", body]) => ({
  media: media.replace(/\{\s*$/, "").trim(),
  vars: Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])),
}));
const base = blocks.find((block) => !block.media).vars;
const rem = (value) => (value === "0" ? 0 : Number(/^([\d.]+)rem$/.exec(value)?.[1]) * 16);
const resolve = (vars, name) => {
  const value = vars[name] ?? base[name];
  const ref = /^var\((--[\w-]+)\)$/.exec(value);
  return ref ? resolve(vars, ref[1]) : rem(value);
};

describe("tokens/spacing.css", () => {
  it("la escala: base de 4 px con ritmo de 8, nombrada como Tailwind", () => {
    const steps = Object.keys(base).filter((name) => /^--space-\d+$/.test(name));
    assert.deepEqual(steps.map((name) => Number(name.slice(8))), STEPS);
    for (const step of STEPS) assert.equal(rem(base[`--space-${step}`]), step * 4, `--space-${step}`);
    // De 16 px en adelante, todo es múltiplo de 8.
    for (const step of STEPS) if (step * 4 >= 16) assert.equal((step * 4) % 8, 0, `--space-${step}`);
  });

  it("los roles salen de la escala y crecen con la pantalla", () => {
    const only = (media) => blocks.find((block) => block.media.includes(media)).vars;
    const mobile = base;
    const tablet = { ...base, ...only("768px") };
    const desktop = { ...tablet, ...only("1280px") };
    const px = (vars) => Object.fromEntries(ROLES.map((role) => [role, resolve(vars, `--space-${role}`)]));
    assert.deepEqual(px(mobile), { page: 16, section: 32, group: 24, related: 8 });
    assert.deepEqual(px(tablet), { page: 24, section: 48, group: 24, related: 8 });
    assert.deepEqual(px(desktop), { page: 32, section: 48, group: 24, related: 8 });
    for (const block of blocks) {
      for (const [name, value] of Object.entries(block.vars)) {
        if (ROLES.some((role) => name === `--space-${role}`)) assert.match(value, /^var\(--space-\d+\)$/, `${name} apunta a la escala`);
      }
    }
  });

  it("más cerca es más relacionado: dentro de un grupo, menos espacio que entre grupos", () => {
    assert.ok(resolve(base, "--space-related") < resolve(base, "--space-group"));
    assert.ok(resolve(base, "--space-group") < resolve(base, "--space-section"));
  });
});

describe("Tailwind: espacio por rol", () => {
  it("v4: --spacing-<rol> apunta al rol", () => {
    const v4 = read("tokens/tailwind-v4.css");
    for (const role of ROLES) assert.match(v4, new RegExp(`--spacing-${role}:\\s*var\\(--space-${role}\\);`), role);
  });

  it("v3: theme.extend.spacing con los mismos nombres", () => {
    const preset = createRequire(import.meta.url)("../tokens/tailwind-v3.cjs");
    assert.deepEqual(preset.theme.extend.spacing, Object.fromEntries(ROLES.map((role) => [role, `var(--space-${role})`])));
  });
});
