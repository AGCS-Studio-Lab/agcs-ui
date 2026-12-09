import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { classRules, scan } from "../tools/check-motion.mjs";

const script = fileURLToPath(new URL("../tools/check-motion.mjs", import.meta.url));
function fixture(files, config) {
  const dir = mkdtempSync(join(tmpdir(), "agcs-motion-"));
  mkdirSync(join(dir, "src"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  if (config) writeFileSync(join(dir, "agcs-motion.json"), JSON.stringify(config));
  return {
    dir,
    run: (...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" }),
    close: () => rmSync(dir, { recursive: true, force: true }),
  };
}
const rules = (source, path = "a.jsx") => scan(source, path).map(({ line, rule }) => [line, rule]);

describe("check-motion: clases", () => {
  it("marca hover en cualquier posición de la cadena de variantes", () => {
    for (const token of ["hover:opacity-70", "md:hover:bg-ink", "group-hover:underline", "peer-hover:block",
      "group-hover/item:opacity-100", "dark:hover:text-ink", "hover:!bg-ink", "[@media(hover:hover)]:opacity-70"]) {
      assert.deepEqual(classRules(token), ["hover-class"], token);
    }
  });
  it("marca transition, duration, ease y delay, también arbitrarios y con !", () => {
    for (const token of ["transition", "transition-colors", "transition-none", "motion-reduce:transition-none",
      "!transition-opacity", "[transition:opacity_160ms]", "[transition-property:opacity]"]) {
      assert.deepEqual(classRules(token), ["transition-class"], token);
    }
    for (const token of ["duration-150", "ease-out", "delay-75", "duration-[160ms]", "[transition-duration:160ms]"]) {
      assert.deepEqual(classRules(token), ["duration-class"], token);
    }
    assert.deepEqual(classRules("hover:transition-colors"), ["hover-class", "transition-class"]);
  });
  it("no marca clases sin movimiento ni texto común", () => {
    for (const token of ["opacity-70", "focus-visible:outline", "bg-surface", "aria-expanded:rotate-180",
      "https://hover:x", "hovered", "transitional", "Transición", "animate-spin", "data-[hover]:x"]) {
      assert.deepEqual(classRules(token), [], token);
    }
  });
});

describe("check-motion: lectura del código", () => {
  it("revisa comillas simples, dobles, plantillas y cva, con la línea correcta", () => {
    const source = [
      'const a = "px-2 hover:opacity-70";',
      "const b = 'transition-colors duration-150';",
      "const c = `bg-surface ${open ? 'hover:bg-ink' : ''} ease-out`;",
      'const v = cva("base", { variants: { tone: { x: "group-hover:underline" } } });',
      '<div className="flex hover:bg-surface-2" />',
    ].join("\n");
    assert.deepEqual(rules(source), [
      [1, "hover-class"], [2, "transition-class"], [2, "duration-class"],
      [3, "hover-class"], [3, "duration-class"], [4, "hover-class"], [5, "hover-class"],
    ]);
  });
  it("cuenta cada uso, aunque haya dos en la misma línea", () => {
    assert.equal(scan('const x = "hover:a hover:b";', "a.js").length, 2);
  });
  it("ignora comentarios, regex, texto JSX y una palabra suelta", () => {
    const source = [
      "// hover:opacity-70 transition duration-150",
      "/* className=\"hover:bg-ink\" */",
      "const re = /hover:opacity-70/g;",
      "const ok = x.replace(/\"/g, '');",
      "<p>Usa hover:opacity-70 en el texto</p>",
      "<p>L'equipo no tiene transición</p>",
      'const label = "transition";',
      'const easing = css.trim() || "ease-out";',
      "const url = 'https://ejemplo.com/hover:x';",
    ].join("\n");
    assert.deepEqual(rules(source), []);
  });
  it("un atributo JSX entre comillas puede ocupar varias líneas", () => {
    const source = '<div\n  className="\n    hover:bg-ink transition duration-200\n  "\n/>';
    assert.deepEqual(rules(source), [[3, "hover-class"], [3, "transition-class"], [3, "duration-class"]]);
    assert.deepEqual(rules("<a title='x\n' className=\"hover:y\" />"), [[2, "hover-class"]]);
  });
  it("una palabra suelta cuenta en className, cn, clsx y cva", () => {
    assert.deepEqual(rules('<a className="transition" />'), [[1, "transition-class"]]);
    assert.deepEqual(rules('<a className={"ease-out"} />'), [[1, "duration-class"]]);
    assert.deepEqual(rules('cn("flex", "transition", "ease-out")'), [[1, "transition-class"], [1, "duration-class"]]);
    assert.deepEqual(rules('clsx(open && "transition")'), [[1, "transition-class"]]);
    assert.deepEqual(rules('cva("base", { variants: { x: { y: "transition" } } })'), [[1, "transition-class"]]);
    assert.deepEqual(rules('<a className={cn("a", { "transition": on })} />'), [[1, "transition-class"]]);
    assert.deepEqual(rules('el.animate(frames, { easing: f("x") || "ease-out" })'), []);
  });
  it("una comilla de texto JSX no oculta la clase de la línea siguiente", () => {
    assert.deepEqual(rules("<p>L'equipo</p>\n<a className='hover:opacity-70' />"), [[2, "hover-class"]]);
  });
  it("una etiqueta de cierre no se confunde con una regex", () => {
    assert.deepEqual(rules('<b>x</b><i {...p} /><a className="hover:x" />'), [[1, "hover-class"]]);
  });
  it("plantillas anidadas dentro de ${}", () => {
    assert.deepEqual(rules("const c = `a ${`b ${x} hover:y`} duration-75`;"), [[1, "hover-class"], [1, "duration-class"]]);
  });
  it("en HTML, un cierre de script con espacios o atributos no oculta el resto", () => {
    const html = '<script type="module">const a = 1;</script\t\n bar>\n<a class="hover:x">\n<!-- x --!>\n<b class="duration-75">';
    assert.deepEqual(rules(html, "index.html"), [[3, "hover-class"], [5, "duration-class"]]);
    assert.deepEqual(rules('<script>const s = "</scripts hover:x";</script>', "index.html"), [[1, "hover-class"]]);
  });
  it("en HTML revisa class y scripts, no comentarios", () => {
    const html = '<!-- <a class="hover:x"> -->\n<a class="hover:opacity-70 transition">\n<script>const s = "duration-200";</script>';
    assert.deepEqual(rules(html, "index.html"), [[2, "hover-class"], [2, "transition-class"], [3, "duration-class"]]);
  });
});

describe("check-motion: CLI", () => {
  it("falla con archivo, línea, regla y consejo; los componentes quedan fuera", () => {
    const f = fixture({
      "src/a.jsx": '\nconst x = "hover:opacity-70 transition-colors";',
      "src/components/ui/button.jsx": 'const b = "transition-opacity hover:opacity-70";',
    }, { components: ["src/components/ui/button.jsx"] });
    try {
      const result = f.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /src\/a.jsx:2 hover-class: el hover lo dan Button/);
      assert.match(result.stderr, /src\/a.jsx:2 transition-class/);
      assert.doesNotMatch(result.stderr, /button.jsx/);
    } finally { f.close(); }
  });
  it("ignora tests, node_modules y agcs-ui", () => {
    const f = fixture({
      "src/a.test.jsx": 'const x = "hover:x";',
      "src/agcs-ui/ui/x.jsx": 'const x = "hover:x";',
      "src/node_modules/p/x.js": 'const x = "hover:x";',
      "src/ok.jsx": 'const x = "opacity-70";',
    });
    try {
      const result = f.run();
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /Movimiento: sin hallazgos/);
    } finally { f.close(); }
  });
  it("una excepción con max deja pasar hasta ese número y no uno más", () => {
    const allow = [{ path: "src/a.jsx", rule: "hover-class", max: 2, reason: "Migrar en 1b" }];
    const f = fixture({ "src/a.jsx": 'const x = "hover:a hover:b";' }, { allow });
    try {
      assert.equal(f.run().status, 0);
      writeFileSync(join(f.dir, "src/a.jsx"), 'const x = "hover:a hover:b";\nconst y = "hover:c";');
      const result = f.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /3 usos de hover-class, el máximo es 2/);
      assert.match(result.stderr, /src\/a.jsx:2/);
    } finally { f.close(); }
  });
  it("pide bajar max cuando se migra y borrar la entrada cuando no queda ninguno", () => {
    const allow = [
      { path: "src/a.jsx", rule: "hover-class", max: 3, reason: "Migrar" },
      { path: "src/a.jsx", rule: "duration-class", max: 1, reason: "Migrar" },
    ];
    const f = fixture({ "src/a.jsx": 'const x = "hover:a";' }, { allow });
    try {
      const result = f.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /quedan 1 usos de hover-class; baja max de 3 a 1/);
      assert.match(result.stderr, /excepción obsoleta \(duration-class\)/);
    } finally { f.close(); }
  });
  it("--write-baseline guarda el conteo por archivo y regla", () => {
    const f = fixture({ "src/a.jsx": 'const x = "hover:a hover:b duration-75";' }, { components: ["src/ui/**"] });
    try {
      assert.equal(f.run("--write-baseline").status, 0);
      const config = JSON.parse(readFileSync(join(f.dir, "agcs-motion.json"), "utf8"));
      assert.deepEqual(config.components, ["src/ui/**"]);
      assert.deepEqual(config.allow, [
        { path: "src/a.jsx", rule: "hover-class", max: 2, reason: "baseline: migrar" },
        { path: "src/a.jsx", rule: "duration-class", max: 1, reason: "baseline: migrar" },
      ]);
      assert.equal(f.run().status, 0);
    } finally { f.close(); }
  });
  it("rechaza excepciones sin max, regla o motivo", () => {
    for (const entry of [
      { path: "src/a.jsx", rule: "hover-class", reason: "x" },
      { path: "src/a.jsx", rule: "hover", max: 1, reason: "x" },
      { path: "src/a.jsx", rule: "hover-class", max: 1, reason: " " },
    ]) {
      const f = fixture({ "src/a.jsx": "" }, { allow: [entry] });
      try {
        const result = f.run();
        assert.equal(result.status, 1);
        assert.match(result.stderr, /Cada excepción necesita path, rule válido, max/);
      } finally { f.close(); }
    }
  });
  it("con --config inexistente falla", () => {
    const f = fixture({});
    try { assert.match(f.run("--config", "no.json").stderr, /No existe no.json/); }
    finally { f.close(); }
  });
});
