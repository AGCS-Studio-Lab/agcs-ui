import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { classRules, scan } from "../tools/check-spacing.mjs";
import { scan as scanMotion } from "../tools/check-motion.mjs";

const tools = fileURLToPath(new URL("../tools/", import.meta.url));

// Como en una app: los dos checkers juntos en tools/.
function fixture(files, config) {
  const dir = mkdtempSync(join(tmpdir(), "agcs-spacing-"));
  mkdirSync(join(dir, "src"));
  mkdirSync(join(dir, "tools"));
  for (const name of ["check-spacing.mjs", "check-motion.mjs"]) copyFileSync(join(tools, name), join(dir, "tools", name));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  if (config) writeFileSync(join(dir, "agcs-spacing.json"), JSON.stringify(config));
  return {
    run: (...args) => spawnSync(process.execPath, ["tools/check-spacing.mjs", ...args], { cwd: dir, encoding: "utf8" }),
    close: () => rmSync(dir, { recursive: true, force: true }),
  };
}
const rules = (source, path = "a.jsx") => scan(source, path).map(({ line, rule }) => [line, rule]);

describe("check-spacing: clases", () => {
  it("deja pasar la escala, los roles, auto, la hairline y los negativos", () => {
    for (const token of ["p-0", "p-1", "px-2", "py-3", "pt-4", "gap-6", "gap-x-8", "space-y-10", "m-12", "mx-16", "my-20", "mb-24",
      "px-page", "py-section", "gap-group", "gap-related", "space-y-related", "mx-auto", "-mt-px", "-mx-4", "md:px-6",
      "!p-4", "space-x-reverse", "ps-4", "me-2", "p-[var(--space-4)]", "p-(--space-4)"]) {
      assert.deepEqual(classRules(token), [], token);
    }
  });
  it("marca los pasos fuera de la escala", () => {
    for (const token of ["p-0.5", "px-1.5", "py-2.5", "gap-3.5", "m-5", "mt-7", "gap-y-9", "space-x-11", "p-14", "mb-28", "p-32", "lg:p-5", "-m-5"]) {
      assert.deepEqual(classRules(token), ["spacing-step"], token);
    }
  });
  it("marca los valores arbitrarios", () => {
    for (const token of ["p-[13px]", "gap-[10px]", "mt-[2rem]", "px-[calc(1rem+2px)]", "m-(--otra)", "md:gap-[16px]"]) {
      assert.deepEqual(classRules(token), ["spacing-arbitrary"], token);
    }
  });
  it("no toca lo que no es espacio", () => {
    for (const token of ["place-items-center", "prose", "pointer-events-none", "mix-blend-multiply", "max-w-3xl", "min-h-11",
      "top-5", "inset-x-3", "w-5", "h-[13px]", "translate-y-1.5", "opacity-70", "Pendiente", "m-auto"]) {
      assert.deepEqual(classRules(token), [], token);
    }
  });
});

describe("check-spacing: lectura del código", () => {
  it("revisa className, cn y plantillas, con la línea correcta", () => {
    const source = [
      '<div className="flex gap-5 px-page" />',
      'const box = cn("p-2.5", open && "mt-6");',
      "const c = `py-[18px] ${x}`;",
    ].join("\n");
    assert.deepEqual(rules(source), [[1, "spacing-step"], [2, "spacing-step"], [3, "spacing-arbitrary"]]);
  });
  it("una clase suelta fuera de un contexto de clases no cuenta", () => {
    assert.deepEqual(rules('const id = "p-5";\nconst k = { key: "m-7" };'), []);
    assert.deepEqual(rules('<div className="p-5" />'), [[1, "spacing-step"]]);
  });
  it("lee HTML", () => {
    assert.deepEqual(rules('<main class="px-5 py-section">\n<p class="mt-1.5">x</p></main>', "a.html"), [[1, "spacing-step"], [2, "spacing-step"]]);
  });
  it("check-motion sigue con sus reglas", () => {
    assert.deepEqual(scanMotion('<div className="p-5 hover:opacity-70" />', "a.jsx").map(({ rule }) => rule), ["hover-class"]);
  });
});

describe("check-spacing: CLI", () => {
  it("falla con hallazgos y dice qué usar", () => {
    const app = fixture({ "src/A.jsx": '<div className="p-5 gap-[10px]" />\n' });
    try {
      const result = app.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /src\/A\.jsx:1 spacing-step: usa un paso de la escala/);
      assert.match(result.stderr, /src\/A\.jsx:1 spacing-arbitrary: un valor arbitrario sale de la escala/);
    } finally { app.close(); }
  });
  it("pasa sin hallazgos y con una excepción exacta en agcs-spacing.json", () => {
    const app = fixture({ "src/A.jsx": '<div className="px-page gap-group" />\n', "src/Mapa.jsx": '<svg className="m-[3px]" />\n' }, {
      allow: [{ path: "src/Mapa.jsx", rule: "spacing-arbitrary", max: 1, reason: "El lienzo del mapa alinea el SVG a su borde" }],
    });
    try {
      const result = app.run();
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /Espaciado: sin hallazgos pendientes/);
    } finally { app.close(); }
  });
  it("marca una excepción que ya no hace falta", () => {
    const app = fixture({ "src/A.jsx": '<div className="p-4" />\n' }, {
      allow: [{ path: "src/A.jsx", rule: "spacing-step", max: 1, reason: "migrar" }],
    });
    try {
      const result = app.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /excepción obsoleta \(spacing-step\)/);
    } finally { app.close(); }
  });
});
