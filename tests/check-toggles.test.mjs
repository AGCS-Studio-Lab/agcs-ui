import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { Script } from "node:vm";
import { transformSync } from "esbuild";
import { scan } from "../tools/check-toggles.mjs";
const script = fileURLToPath(new URL("../tools/check-toggles.mjs", import.meta.url));
function fixture(files, config) {
  const dir = mkdtempSync(join(tmpdir(), "agcs-toggles-"));
  mkdirSync(join(dir, "src"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true }); writeFileSync(join(dir, path), text);
  }
  if (config) writeFileSync(join(dir, "agcs-toggles.json"), JSON.stringify(config));
  return { dir, run: (...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" }),
    close: () => rmSync(dir, { recursive: true, force: true }) };
}
describe("check-toggles", () => {
  it("reports every rule with the source line and Spanish fix hint", () => {
    const f = fixture({ "src/a.tsx": `import { ChevronDown as Down } from "lucide-react";
import {
 Popover
} from "@radix-ui/react-popover";
import { Select } from "@/components/ui/select";
import { Command } from 'cmdk';
const x = <details><select aria-expanded={true} /></details>;` });
    try {
      const result = f.run(); assert.equal(result.status, 1);
      for (const rule of ["lucide-chevron", "radix-toggle-import", "shadcn-toggle-import", "cmdk-import", "details-element", "native-select", "aria-expanded"])
        assert.match(result.stderr, new RegExp(`src/a.tsx:\\d+ ${rule}: usa Select, Disclosure o Menu de agcs-ui`));
      assert.match(result.stderr, /src\/a.tsx:7 native-select/);
    } finally { f.close(); }
  });
  it("recognizes every Radix/shadcn toggle, export, dynamic import and side effect import", () => {
    for (const name of ["select", "popover", "dropdown-menu", "accordion", "collapsible", "navigation-menu", "menubar", "context-menu", "hover-card", "toggle", "toggle-group"])
      assert.equal(scan(`import('@radix-ui/react-${name}')`, "a.js")[0].rule, "radix-toggle-import");
    for (const name of ["select", "popover", "dropdown-menu", "accordion", "collapsible", "command", "combobox", "toggle", "toggle-group"])
      assert.equal(scan(`export { X } from '../components/ui/${name}.tsx'`, "a.ts")[0].rule, "shadcn-toggle-import");
    assert.equal(scan(`require("cmdk")`, "a.mjs")[0].rule, "cmdk-import");
    assert.equal(scan(`import "cmdk"`, "a.js")[0].rule, "cmdk-import");
    assert.equal(scan(`const props = { "aria-expanded": open }`, "a.jsx")[0].rule, "aria-expanded");
    assert.deepEqual(scan(`<script>// <select>\n/* aria-expanded=true */\nimport { Check } from 'lucide-react';</script>\n<!-- <details> -->`, "a.html"), []);
  });
  it("marks the AGCS exception components by alias, relative path and extension, and not the allowed primitives", () => {
    for (const name of ["dialog", "sheet", "drawer", "popover", "hover-card", "context-menu", "menubar", "navigation-menu", "command", "toast", "native-select"]) {
      assert.deepEqual(scan(`import { X } from "@/agcs-ui/ui/${name}";`, "src/a.jsx").map(({ rule }) => rule), ["agcs-exception"], name);
      assert.deepEqual(scan(`import { X } from "@agcs-ui/ui/${name}.jsx";`, "src/a.jsx").map(({ rule }) => rule), ["agcs-exception"], name);
      assert.deepEqual(scan(`const m = import("../agcs-ui/ui/${name}.jsx");`, "src/pages/a.jsx").map(({ rule }) => rule), ["agcs-exception"], name);
    }
    for (const name of ["select", "disclosure", "alert-dialog", "tooltip", "checkbox", "dialog-footer", "sidebar"])
      assert.deepEqual(scan(`import { X } from "@/agcs-ui/ui/${name}";`, "src/a.jsx"), [], name);
    assert.deepEqual(scan(`import { Dialog } from "./dialog";`, "src/a.jsx"), []);
  });
  it("explains the exception rule and accepts it in allow", () => {
    const f = fixture({ "src/a.jsx": `import { Dialog } from "@/agcs-ui/ui/dialog";\n` });
    try {
      const result = f.run(); assert.equal(result.status, 1);
      assert.match(result.stderr, /src\/a.jsx:1 agcs-exception: componente de excepción de agcs-ui; úsalo solo con una entrada en allow y su motivo/);
      writeFileSync(join(f.dir, "agcs-toggles.json"), JSON.stringify({ allow: [{ path: "src/a.jsx", rule: "agcs-exception", reason: "Confirmación aprobada por Max" }] }));
      assert.equal(f.run().status, 0);
    } finally { f.close(); }
  });
  it("resolves legacy controls through relative specifiers without flagging the AGCS primitive or unrelated modules", () => {
    const source = [
      'import { Select } from "../ui/select";',
      'const group = import("../ui/toggle-group.jsx");',
      'export { Popover } from "../../components/ui/popover.tsx";',
      'import { Select as AgcsSelect } from "../../agcs-ui/ui/select.jsx";',
      'import { Select as LocalSelect } from "./select";',
      'import "@radix-ui/react-toggle-card";',
      'import "../ui/toggle-card";',
    ].join("\n");
    assert.deepEqual(scan(source, "src/components/features/panel.tsx").map(({ line, rule }) => [line, rule]),
      [1, 2, 3].map((line) => [line, "shadcn-toggle-import"]));
  });
  it("checks exported Lucide icon names and namespace member uses", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'import { CircleChevronDown as Down } from "lucide-react";',
      'import { Check as ChevronCheck, type ChevronDown } from "lucide-react";',
      'import type { ChevronDown } from "lucide-react";',
      'import * as Other from "./icons";',
      'const ignored = "Icons.ChevronDown"; // Icons.ChevronDown',
      'const rows = <><Icons.Check /><Other.ChevronDown /></>;',
      'const icon = <Icons.ChevronDown />;',
      'const next = Icons?.SquareChevronRight;',
      'const foreign = obj.Icons.ChevronRight;',
      'const unrelated = <div data-icon="Icons.ChevronDown" />;',
      'const withChildren = <Icons.ChevronDown>',
      '</Icons.ChevronDown>;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]).sort(),
      [2, 8, 9, 12].map((line) => [line, "lucide-chevron"]).sort());
  });
  it("keeps a Lucide namespace distinct from local function parameters", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function Local({ Icons }) { return <Icons.ChevronDown />; }',
      'function LocalTyped({ props: { Icons } }: Props): JSX.Element { return <Icons.ChevronDown />; }',
      'const LocalArrow = ({ custom: Icons }) => <Icons.ChevronDown />',
      'const LocalBlock = (Icons) => { return <Icons.ChevronDown />; };',
      'const onlyProperty = ({ Icons: other }) => <Icons.ChevronDown />;',
      'const callbacks = [Icons => <Icons.ChevronDown />, () => <Icons.ChevronDown />];',
      'const real = <Icons.ChevronDown />;',
      'function LocalVariable() { const Icons = custom; return <Icons.ChevronDown />; }',
      'function WithBlock() { { const Icons = custom; return <Icons.ChevronDown />; } }',
      'try { run() } catch (Icons) { log(Icons.ChevronDown); }',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [6, 7, 8]);
  });
  it("keeps expression shadowing inside its arrow and respects generic type commas", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'const Local = Icons => <Icons.ChevronDown />',
      'console.log(<Icons.ChevronDown />)',
      'function App(props: Map<string, Icons.IconNode>) { return <Icons.ChevronDown />; }',
      'const mixed = ready ? (Icons) => <Icons.ChevronDown /> : <Icons.ChevronDown />;',
      'const onlyLocal = (Icons) => ready ? <Icons.ChevronDown /> : <Icons.ChevronDown />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [3, 4, 5]);
  });
  it("restores the enclosing await and shadow scopes in a block after an arrow expression", () => {
    for (const expression of [
      "value", "factory()", "factory<number>", "ready ? first : second", "value!", "value!!",
      "value as const", "value as as", "value as satisfies", "value as Box<Item>",
    ]) {
      const source = [
        'import * as Icons from "lucide-react";',
        'async function render() {',
        `  const fn = (Icons) => ${expression}`,
        '  { await <select />; render(<Icons.ChevronDown />); }',
        '  const other = () => value',
        '  { const Icons = custom; render(<Icons.ChevronDown />); }',
        '}',
      ].join("\n");
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
        [4, "native-select"], [4, "lucide-chevron"],
      ], expression);
    }

    const source = [
      'function compare(await, select) {',
      '  const fn = async () => value',
      '  { const result = await <select && ready; }',
      '}',
      'const after = <details />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 5, rule: "details-element" }]);
  });
  it("restores the enclosing scopes when a literal starts a statement after an arrow", () => {
    for (const [expression, literal] of [
      ["value", '"x".includes(label)'], ["read()", "1"], ["value!", ".5"],
      ["read<number>()", "1n"], ["value as void", "'x'"], ["value as is", "0x10"],
    ]) {
      const source = [
        'import * as Icons from "lucide-react";',
        'async function outer() {',
        `  const inner = (Icons) => ${expression}`,
        `  ${literal} && await <select /> && render(<Icons.ChevronDown />);`,
        '}',
      ].join("\n");
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
        [4, "native-select"], [4, "lucide-chevron"],
      ], source);
    }

    const continued = [
      'import * as Icons from "lucide-react";',
      'async function outer() {',
      '  const first = (Icons) => value +',
      '  1 && render(<Icons.ChevronDown />);',
      '  const second = (Icons) => tag',
      '  `x` && render(<Icons.ChevronDown />);',
      '  const third = (Icons) => value as "on" |',
      '  "off" && render(<Icons.ChevronDown />);',
      '  const comparison = (Icons) => count < limit ? null : count >',
      '  1 && <Icons.ChevronDown />;',
      '  const grouped = (Icons) => count < (limit ? 0 : count) >',
      '  "x".includes("x") && <Icons.ChevronDown />;',
      '  return <Icons.ChevronDown />;',
      '}',
    ].join("\n");
    transformSync(continued, { loader: "tsx" });
    assert.deepEqual(scan(continued, "a.tsx"), [{ path: "a.tsx", line: 13, rule: "lucide-chevron" }]);
  });
  it("restores the enclosing scopes before unary statements after a synchronous arrow", () => {
    for (const expression of ["value", "factory()", "value!", "value as number", "value as void"]) {
      for (const statement of ["!await <select />", "~await <select />",
        "++count && await <select />", "--count && await <select />"]) {
        const source = [
          'import * as Icons from "lucide-react";',
          'async function outer() {',
          `  const inner = (Icons) => ${expression}`,
          `  ${statement} && render(<Icons.ChevronDown />);`,
          '}',
        ].join("\n");
        transformSync(source, { loader: "tsx" });
        assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
          [4, "native-select"], [4, "lucide-chevron"],
        ], source);
      }
    }

    for (const [expression, continuation] of [
      ["value", "!= other"], ["value", "!== other"], ["value", "+ other"], ["value", "- other"],
      ["value", "/ other"], ["value", "(other)"], ["value", "[index]"], ["tag", "`text`"],
      ["value +", "!other"], ["value &&", "~other"], ["value /", "!other"],
      ["count < limit >", "!other"], ["count < (limit ? 0 : count) >", "~other"],
    ]) {
      const source = [
        'import * as Icons from "lucide-react";',
        `const inner = (Icons) => ${expression}`,
        `  ${continuation} && render(<Icons.ChevronDown />);`,
        'render(<Icons.ChevronDown />);',
      ].join("\n");
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 4, rule: "lucide-chevron" }], source);
    }
  });
  it("keeps multiline block, object and ternary bodies inside their arrows", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function render() {',
      '  const block = async () =>',
      '  { await <select />; };',
      '  const object = async () => value ||',
      '  { child: await <select /> };',
      '  const branch = async () => ready ?',
      '  { child: await <select /> } :',
      '  { child: await <details /> };',
      '  const callback = (Icons) => function inner()',
      '  { return <Icons.ChevronDown />; };',
      '  const constructor = (Icons) => class',
      '  { field = <Icons.ChevronDown />; };',
      '  const negation = async () => !',
      '  { child: await <select /> };',
      '  const assertion = async () => value as',
      '  { child: Item };',
      '}',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [4, "native-select"], [6, "native-select"], [8, "native-select"], [9, "details-element"], [15, "native-select"],
    ]);
  });
  it("keeps a returned class and its inline superclass inside the arrow", () => {
    for (const superclass of [
      "class {}", "class extends class {} {}", "function Base() {}", "factory()", "\nclass {}",
      "class Base<T, U> { inherited = <Icons.ChevronDown />; }",
    ]) {
      const source = [
        'import * as Icons from "lucide-react";',
        `const make = (Icons) => class extends ${superclass}`,
        '{',
        '  async ["render"]() { await <select />; }',
        '  field = <Icons.ChevronDown />;',
        '};',
      ].join("\n");
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 3 + superclass.split("\n").length, rule: "native-select" }], superclass);
    }
  });
  it("keeps typed functions in both branches of a ternary returned by an arrow", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'const make = (Icons) => ready ? function (): Pair<Item, { read(): Item }>',
      '{ return <Icons.ChevronDown />; } : function (): Pair<Item, Other>',
      '{ return <Icons.ChevronDown />; };',
      'const after = <Icons.ChevronDown />;',
      'async function outer() {',
      '  const make = () => ready ? function (): Pair<Item, Other> { return value; } : null',
      '  { await <select />; }',
      '}',
      'const fn = (Icons) => value as Pair<Item, Other>, sibling = <Icons.ChevronDown />;',
      'const compare = (Icons) => low < high,',
      '  following = high > (low) ? <Icons.ChevronDown /> : null;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").sort((left, right) => left.line - right.line).map(({ line, rule }) => [line, rule]), [
      [5, "lucide-chevron"], [8, "native-select"], [10, "lucide-chevron"], [12, "lucide-chevron"],
    ]);
  });
  it("keeps expression commas and async methods with default type parameters", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'const items = [(Icons) => low < high,',
      '  getHigh() > (low) ? <Icons.ChevronDown /> : null];',
      'const rendered = render((Icons) => low < high,',
      '  getHigh() > (low) ? <Icons.ChevronDown /> : null);',
      'const options = { async render<A = B, C = D>() { await <select />; } };',
      'class Render { async render<A = B, C = D>() { await <select />; } }',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").sort((left, right) => left.line - right.line).map(({ line, rule }) => [line, rule]), [
      [3, "lucide-chevron"], [5, "lucide-chevron"], [6, "native-select"], [7, "native-select"],
    ]);
  });
  it("recognizes typed arrow parameters and destructured local bindings", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'const Local = (Icons: { ChevronDown: () => null }): unknown => <Icons.ChevronDown />;',
      'function LocalObject(props: Props) { const { Icons } = props; return <Icons.ChevronDown />; }',
      'function Property(props: Props) { const { Icons: custom } = props; return <Icons.ChevronDown />; }',
      'const real = <Icons.ChevronDown />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [4, 5]);
  });
  describe("Lucide loop-head shadowing", () => {
    function check(lines, expected) {
      const source = ['import * as Icons from "lucide-react";', ...lines].join("\n");
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), expected.map((line) => ({ path: "a.tsx", line, rule: "lucide-chevron" })), source);
    }

    it("scopes lexical bindings through the head and body of every for form", () => {
      check([
        'for (const Icons of localIcons) render(<Icons.ChevronDown />);',
        'render(<Icons.ChevronDown />);',
      ], [3]);
      check([
        'for (let initial = 0, Icons: Pair<First, Second> = local; Icons.ChevronDown; advance(Icons.ChevronDown)) {',
        '  render(<Icons.ChevronDown />);',
        '}',
        'render(<Icons.ChevronDown />);',
        'for (const Icons in localIcons) { render(<Icons.ChevronDown />); }',
        'render(<Icons.ChevronDown />);',
        'for await (const { options: [Icons] } of stream) render(<Icons.ChevronDown />);',
        'render(<Icons.ChevronDown />);',
        'for (let [Icons]: [Custom] = local; ready;) render(<Icons.ChevronDown />);',
        'render(<Icons.ChevronDown />);',
        'for (const { Icons: custom } of rows) render(<Icons.ChevronDown />);',
        'for (let of of rows) render(<Icons.ChevronDown />);',
        'for (const Icons of Icons.ChevronDown) {}',
        'render(<Icons.ChevronDown />);',
      ], [5, 7, 9, 11, 12, 13, 15]);
    });

    it("ends at the whole nested statement and preserves the enclosing scope", () => {
      check([
        'for (const Icons of rows)',
        '  outer: if (first)',
        '    if (second) render(<Icons.ChevronDown />);',
        '    else while (ready) render(<Icons.ChevronDown />);',
        '  else do { render(<Icons.ChevronDown />); } while (again)',
        'render(<Icons.ChevronDown />);',
        'for (const Icons of rows) for (const other of rows)',
        '  try { render(<Icons.ChevronDown />); } catch { reload(); }',
        '  finally { render(<Icons.ChevronDown />); }',
        'render(<Icons.ChevronDown />);',
        'for (const row of rows) {',
        '  for (const Icons of row) if (ready) { render(<Icons.ChevronDown />); }',
        '  render(<Icons.ChevronDown />);',
        '}',
        'for (const Icons of rows) switch (kind) { default: render(<Icons.ChevronDown />); }',
        'if (ready) for (const Icons of rows) render(<Icons.ChevronDown />); else',
        '  render(<Icons.ChevronDown />);',
        'if (ready) for (const Icons of rows) {} else',
        '  render(<Icons.ChevronDown />);',
        'for (const Icons of rows) for await (const other of stream)',
        '  render(<Icons.ChevronDown />);',
        'render(<Icons.ChevronDown />);',
      ], [7, 11, 14, 18, 20, 23]);
    });

    it("honors ASI and keeps continuations in an unbraced loop body", () => {
      check([
        'for (const Icons of rows) render',
        '  (<Icons.ChevronDown />)',
        '  [Icons.ChevronDown]',
        '  ?.handle(Icons.ChevronDown)',
        '  + render(<Icons.ChevronDown />)',
        'render(<Icons.ChevronDown />);',
        'for (const Icons of rows) render(<Icons.ChevronDown />)',
        '/* newline',
        '*/ !render(<Icons.ChevronDown />);',
        'for (const Icons of rows) render(<Icons.ChevronDown />)',
        '{ render(<Icons.ChevronDown />); }',
        'for (const Icons of rows) if (ready) render(<Icons.ChevronDown />)',
        'else render(<Icons.ChevronDown />)',
        '++counter && render(<Icons.ChevronDown />);',
        'function outer() {',
        '  for (const Icons of rows) return',
        '    (render(<Icons.ChevronDown />));',
        '}',
        'for (const Icons of rows) render(<Icons.ChevronDown />); render(<Icons.ChevronDown />);',
      ], [7, 10, 12, 15, 18, 20]);
    });

    it("ends jumps and uninitialized var statements before a new expression", () => {
      check([
        'again: for (const Icons of rows) if (ready) continue again',
        '  (render(<Icons.ChevronDown />));',
        'for (const Icons of rows) debugger',
        '  (render(<Icons.ChevronDown />));',
        'for (const Icons of rows) var first, unused',
        '  (render(<Icons.ChevronDown />));',
        'for (const Icons of rows) var typed: () => void',
        '  [render(<Icons.ChevronDown />)];',
        'function* values() {',
        '  for (const Icons of rows) yield',
        '    (render(<Icons.ChevronDown />));',
        '}',
      ], [3, 5, 7, 9, 12]);
    });

    it("ends a bare var loop body before JSX after ASI", () => {
      for (const binding of ["unused", "first, unused", "as", String.raw`\u0075nused`]) {
        check([
          `for (const Icons of rows) var ${binding}`,
          '<Icons.ChevronDown />;',
        ], [3]);
      }
      check([
        'for (const Icons of rows) if (ready) render(<Icons.ChevronDown />); else var unused',
        '<>',
        '  Icons.ChevronDown',
        '  <Icons.ChevronDown />',
        '</>;',
      ], [5]);
    });

    it("ends a loop body before an escaped identifier that starts a statement", () => {
      for (const name of [String.raw`\u0072ender`, String.raw`in\u{73}pect`]) {
        check([
          'for (const Icons of rows) render(<Icons.ChevronDown />)',
          `${name}(<Icons.ChevronDown />);`,
        ], [3]);
      }
      check([
        'for (const Icons of rows) value +',
        String.raw`  \u0072ender(<Icons.ChevronDown />);`,
        'for (const Icons of rows) render?.',
        String.raw`  \u0063all(null, <Icons.ChevronDown />);`,
        'render(<Icons.ChevronDown />);',
      ], [6]);
    });

    it("uses escaped statement labels for bare vars, typed declarations and nested statements", () => {
      check([
        String.raw`for (const Icons of []) \u006cabel: var unused`,
        '<Icons.ChevronDown />;',
      ], [3]);
      check([
        String.raw`for (const Icons of rows) l\u0061bel: \u0069nner: var unused!: Box<typeof Icons.ChevronDown>`,
        '<Icons.ChevronDown />;',
        String.raw`for (const Icons of rows) if (ready) render(<Icons.ChevronDown />); else \u{6c}abel: var unused`,
        '<Icons.ChevronDown />;',
        String.raw`for (const Icons of rows) \u006cabel: if (ready)`,
        '  render(<Icons.ChevronDown />);',
        'else render(<Icons.ChevronDown />);',
        'render(<Icons.ChevronDown />);',
        String.raw`for (const Icons of rows) do \u006cabel: if (ready) render(<Icons.ChevronDown />); else render(<Icons.ChevronDown />);`,
        'while (render(<Icons.ChevronDown />))',
        'render(<Icons.ChevronDown />);',
      ], [3, 5, 9, 12]);
    });

    it("reads escaped break and continue targets only on the same line", () => {
      for (const jump of ["break", "continue"]) {
        check([
          String.raw`a\u{67}ain: for (const Icons of rows) if (ready) ${jump} \u0061gain;`,
          'else render(<Icons.ChevronDown />);',
          'render(<Icons.ChevronDown />);',
        ], [4]);
        check([
          `for (const Icons of rows) ${jump} /* newline`,
          String.raw`*/ \u006cabel: render(<Icons.ChevronDown />);`,
        ], [3]);
      }
    });

    it("preserves async escaped methods and arrows in labeled blocks", () => {
      check([
        'function host(await) {',
        String.raw`  \u006cabel: {`,
        String.raw`    const handlers = { async \u0066oo<T>(): Promise<unknown> { return await <div>Icons.ChevronDown</div>; } };`,
        String.raw`    const make = async \u0078 => await <div>Icons.ChevronDown</div>;`,
        String.raw`    const different = async Icons\u0041 => await <Icons.ChevronDown />;`,
        String.raw`    const shadowed = async Ic\u{6f}ns => await <Icons.ChevronDown />;`,
        '  }',
        '  render(<Icons.ChevronDown />);',
        '}',
      ], [6, 9]);
    });

    it("ends a loop body after contextual identifiers used as operands", () => {
      for (const name of ["as", "satisfies"]) {
        check([
          `for (const Icons of rows) void ${name}`,
          'render(<Icons.ChevronDown />);',
        ], [3]);
      }
      check([
        'for (const Icons of rows) value as',
        '  Box<typeof Icons.ChevronDown>;',
        'for (const Icons of rows) (Icons) => void as',
        'render(<Icons.ChevronDown />);',
      ], [5]);
    });

    it("ends prefix updates of contextual identifiers before a separate statement", () => {
      for (const [operator, name] of [["++", "as"], ["--", "satisfies"]]) {
        for (const operand of [name, `${name}!`]) {
          check([
            `let ${name} = 0;`,
            `for (const Icons of []) ${operator}${operand}`,
            'console.log(<Icons.ChevronDown />);',
          ], [4]);
        }
      }
    });

    it("keeps a prefix update with its operand across newlines", () => {
      check([
        'let as = 0;',
        'for (const Icons of rows) ++ /* newline',
        '*/ as + render(<Icons.ChevronDown />)',
        'render(<Icons.ChevronDown />);',
        'for (const Icons of rows) --',
        '  { count: render(<Icons.ChevronDown />) }.count',
        'render(<Icons.ChevronDown />);',
        '++ /Icons.ChevronDown/.source.length;',
        '-- <Widget>Icons.ChevronDown</Widget>.count;',
        'render(<Icons.ChevronDown />);',
      ], [5, 8, 11]);
    });

    it("keeps real assertions and expression continuations after updates", () => {
      check([
        'let as = 0;',
        'for (const Icons of rows) ++as as',
        '  Box<typeof Icons.ChevronDown>',
        '(render(<Icons.ChevronDown />));',
        'for (const Icons of rows) count++ as Box<typeof Icons.ChevronDown>',
        '[render(<Icons.ChevronDown />)];',
        'for (const Icons of rows) as!-- as',
        '  Box<typeof Icons.ChevronDown>',
        '(render(<Icons.ChevronDown />));',
        'for (const Icons of rows) count++ + render(<Icons.ChevronDown />)',
        'for (const Icons of rows) count--',
        '  + render(<Icons.ChevronDown />);',
        'for (const Icons of rows) count++',
        '  as + render(<Icons.ChevronDown />);',
        String.raw`for (const Icons of rows) count++ as Types.\u0042ox<typeof Icons.ChevronDown>`,
        '[render(<Icons.ChevronDown />)];',
      ], [5, 7, 10, 15, 17]);
    });

    it("ends a loop body after generic assertion types at an ASI boundary", () => {
      for (const assertion of [
        'count++ as Box<T>',
        String.raw`count++ as Types.\u0042ox<T>`,
        String.raw`count++ as \u0042ox<T>`,
        String.raw`count-- satisfies B\u{6f}x<T>`,
      ]) {
        check([
          `for (const Icons of rows) ${assertion}`,
          'render(<Icons.ChevronDown />);',
          `for (const Icons of rows) ${assertion} &&`,
          '  render(<Icons.ChevronDown />)',
          'render(<Icons.ChevronDown />);',
        ], [3, 6]);
      }
    });

    it("keeps a comparison after the intrinsic undefined type inside the loop", () => {
      check([
        'for (const Icons of rows) count++ as undefined < limit && render(<Icons.ChevronDown />)',
        'render(<Icons.ChevronDown />);',
      ], [3]);
    });

    it("keeps a multiline comparison or type continuation inside the loop", () => {
      check([
        'for (const Icons of rows) var comparison',
        '  = low',
        '  < high && render(<Icons.ChevronDown />);',
        'for (const Icons of rows) var typed:',
        '  <T extends typeof Icons.ChevronDown>() => T;',
        'for (const Icons of rows) var other: Box<',
        '  typeof Icons.ChevronDown>;',
        'render(<Icons.ChevronDown />);',
      ], [9]);
    });

    it("distinguishes TS expression endings from multiline continuations", () => {
      check([
        'for (const Icons of rows) render(<Icons.ChevronDown />) as void',
        '  render(<Icons.ChevronDown />);',
        'for (const Icons of rows) render(<Icons.ChevronDown />) as const',
        '  [render(<Icons.ChevronDown />)];',
        'for (const Icons of rows) render(<Icons.ChevronDown />) as as',
        '  "value" && render(<Icons.ChevronDown />);',
        'for (const Icons of rows) factory<number>',
        '  ++count && render(<Icons.ChevronDown />);',
        'for (const Icons of rows) factory<number>',
        '  instanceof getType(Icons.ChevronDown);',
        'for (const Icons of rows) value as "on" |',
        '  "off" && render(<Icons.ChevronDown />);',
        'for (const Icons of rows) value!',
        '  in render(<Icons.ChevronDown />);',
        'render(<Icons.ChevronDown />);',
        'for (const Icons of rows) value as A extends B ? C : D',
        '  (render(<Icons.ChevronDown />));',
        'for (const Icons of rows) value as T',
        '  `literal` && render(<Icons.ChevronDown />);',
        'for (const Icons of rows) factory<number>',
        '  1 && render(<Icons.ChevronDown />);',
      ], [3, 5, 7, 9, 16, 18, 20, 22]);
    });

    it.todo("distinguishes TSX comparisons from type arguments at a loop body boundary", () => {
      check([
        'for (const Icons of rows) low < (ready ? first : second) >',
        '  getLimit(Icons.ChevronDown);',
        'render(<Icons.ChevronDown />);',
      ], [4]);
    });

    it("uses the containing function for var loop bindings", () => {
      check([
        'async function local(make = () => <Icons.ChevronDown />) {',
        '  render(<Icons.ChevronDown />);',
        '  items: { for (const row of rows) { for (var [{ Icons }] of row) render(<Icons.ChevronDown />); } }',
        '  render(<Icons.ChevronDown />);',
        '}',
        'function sibling() {',
        '  function nested() { for (var Icons in rows) render(<Icons.ChevronDown />); }',
        '  render(<Icons.ChevronDown />);',
        '}',
        'const other = async () => {',
        '  for await (var Icons of stream) render(<Icons.ChevronDown />);',
        '  render(<Icons.ChevronDown />);',
        '};',
        'render(<Icons.ChevronDown />);',
        'const methods = {',
        '  for() {',
        '    render(<Icons.ChevronDown />);',
        '    for (var Icons of rows) render(<Icons.ChevronDown />);',
        '    render(<Icons.ChevronDown />);',
        '  },',
        '};',
        'render(<Icons.ChevronDown />);',
      ], [2, 9, 15, 23]);
    });

    it("uses lexer boundaries for JSX, literals, comments and types in loop bodies", () => {
      check([
        'for /* (let Other of bogus) */ (const Icons of [() => <Widget />])',
        '  <Widget label="; } Icons.ChevronDown" child={<Icons.ChevronDown />}>',
        '    for (const Other of rows) ; Icons.ChevronDown',
        '  </Widget>',
        'render(<Icons.ChevronDown />);',
        'for (let Icons: Box<{ key: typeof custom.ChevronDown }> = custom; ready;)',
        '  render<Box<{ key: string; }>>(/;|}/, <Icons.ChevronDown />)',
        'render(<Icons.ChevronDown />);',
        'for (const Icons of rows) tag',
        '  `for (const Fake of rows) ; Icons.ChevronDown ${render(<Icons.ChevronDown />)}`',
        'render(<Icons.ChevronDown />);',
        'import * as Other from "lucide-react";',
        'for (const Icons of <Widget text="Other.ChevronDown">Other.ChevronDown</Widget>)',
        '  render(<Icons.ChevronDown />);',
        'render(<Other.ChevronDown />);',
      ], [6, 9, 12, 16]);
    });
  });
  it("reads type annotations on destructured declarators without hiding executable JSX", () => {
    for (const prefix of ["", "export {};"]) {
      const source = [
        prefix,
        'type await<T> = T;',
        'const { x }: await<select> = value;',
        'const [y]: await<select> = value;',
        'const view = <details />, other = factory<A, B>(), { z }: await<select> = value;',
        'async function render() {',
        '  const { x = <select /> }: await<select> = value, [y = <details />]: await<select> = value;',
        '  const options = ready ? [y] : await <select />;',
        '  const info = ready ? {} : await <details />;',
        '  const fallback = ready ? <details /> : ({ render: () => <select /> });',
        '}',
      ].join("\n");
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
        [5, "details-element"], [7, "native-select"], [7, "details-element"],
        [8, "native-select"], [9, "details-element"], [10, "details-element"], [10, "native-select"],
      ], source);
    }
  });
  it("finds later declarators in their own block or function scope", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function Local(custom: Custom) {',
      '  const unused = 0, Icons = custom;',
      '  return <Icons.ChevronDown />;',
      '}',
      'function Nested(props: Props) {',
      '  {',
      '    const first = call(1, 2), second = [1, { n: 2, m: 3 }],',
      '      third = <Widget>{1, 2} Icons, text</Widget>, { custom: Icons } = props;',
      '    render(<Icons.ChevronDown />);',
      '  }',
      '  return <Icons.ChevronDown />;',
      '}',
      'const real = <Icons.ChevronDown />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [12, 14]);
  });
  it("ends declarator lists at ASI while allowing calls and array access across lines", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function Local(custom: Custom) {',
      '  const value = factory',
      '    (1, 2)',
      '    [0], Icons = custom',
      '  return <Icons.ChevronDown />',
      '}',
      'function App() {',
      '  let value = factory(1, 2)',
      '  render(), Icons',
      '  return <Icons.ChevronDown />',
      '}',
      'Icons.ChevronDown',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [11, 13]);
  });
  it("keeps an uninitialized local before an ASI-separated parenthesized statement", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function Local(custom: Custom) {',
      '  let unused, Icons',
      '  (Icons = custom)',
      '  return <Icons.ChevronDown />;',
      '}',
      'const real = <Icons.ChevronDown />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [7]);
  });
  it("preserves type arguments before tagged templates in initializers and defaults", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function View(props: Props) {',
      '  let value = tag<string, Icons, boolean>`text`;',
      '  let { item = tag<string, Icons, boolean>`text` } = props;',
      '  return <Icons.ChevronDown />;',
      '}',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [5]);
  });
  it("distinguishes TS type arguments and annotations from real declarators", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'function App() {',
      '  let value = factory<X, Icons, Z>();',
      '  let generic = factory<<T = unknown>() => T, Icons, Z>();',
      '  let same = factory<X, Icons, Z> != other;',
      '  let typed: Map<X, Set<Icons>>;',
      '  let count = left < limit, other = 1;',
      '  const props = { Icons: custom }, tag = <Widget>text, Icons, text</Widget>;',
      '  const x = 0, { other: item = factory<Box<X>, Icons, Z>() } = props;',
      '  return <Icons.ChevronDown />;',
      '}',
      'function Local(custom: Custom) {',
      '  const value = factory<X, Icons, Z>(), Icons = custom;',
      '  return <Icons.ChevronDown />;',
      '}',
      'function Comparison(custom: Custom) {',
      '  const value = left < limit, Icons = custom;',
      '  return <Icons.ChevronDown />;',
      '}',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [10]);
  });
  it("keeps ternary branch delimiters distinct from arrow return types", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'const first = (ready: boolean, value: unknown) => ready ? value = (Icons) : () => <Icons.ChevronDown />;',
      'const second = (ready: boolean, value: unknown) => ready ? (value = (Icons)) : props => <Icons.ChevronDown />;',
      'const both = ready ? (Icons: Custom): unknown => <Icons.ChevronDown /> : () => <Icons.ChevronDown />;',
      'const local = ready ? ((Icons): (unknown | undefined) => <Icons.ChevronDown />) : custom;',
      'const optional = (Icons?: Custom): unknown => <Icons.ChevronDown />;',
      'const nested = (ready: boolean) => ready ? (Icons.Circle.toString(), (): unknown => null)',
      '  : () => <Icons.ChevronDown />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line }) => line), [2, 3, 4, 8]);
  });
  it("ignores vendor, dependencies, tests, specs and configured globs across extensions", () => {
    const files = Object.fromEntries(["src/node_modules/x/a.js", "src/agcs-ui/select.jsx", "src/a.test.tsx", "src/a.spec.mjs", "src/tests/a.html", "src/__tests__/a.ts", "src/legacy/a.jsx"].map((path) => [path, "<select>"]));
    const f = fixture(files, { ignore: ["src/legacy/**"] });
    try { assert.equal(f.run().status, 0); } finally { f.close(); }
  });
  it("walks production cjs and excludes cjs tests, specs and mocks", () => {
    const f = fixture({
      "src/production.cjs": 'const command = require("cmdk");',
      "src/skip.test.cjs": 'require("cmdk")',
      "src/skip.spec.cjs": 'require("cmdk")',
      "src/__mocks__/skip.cjs": 'require("cmdk")',
    });
    try {
      const result = f.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /src\/production.cjs:1 cmdk-import/);
      assert.equal(result.stderr.trim().split("\n").length, 1);
    } finally { f.close(); }
  });
  it("scans explicit HTML file roots alongside src and preserves ignore, allow and baseline", () => {
    const roots = ["index.html", "src/a.html", "src", "./index.html", "ignored.html", "src/vendor/subdir/a.html", "notes.txt"];
    const ignore = ["ignored.html", "src/vendor"];
    const f = fixture({
      "index.html": "<details>\n<select>\n<select>",
      "adjacent.html": "<select>",
      "ignored.html": "<select>",
      "src/vendor/subdir/a.html": "<select>",
      "notes.txt": "<select>",
      "src/a.html": "<button aria-expanded>",
    });
    const configPath = join(f.dir, "agcs-toggles.json");
    try {
      const report = () => {
        const result = f.run();
        assert.equal(result.status, 1);
        return result.stderr.trim().replace(/: usa Select, Disclosure o Menu de agcs-ui$/gm, "").split("\n");
      };
      assert.deepEqual(report(), ["src/a.html:1 aria-expanded", "src/vendor/subdir/a.html:1 native-select"]);

      const allow = [{ path: "index.html", rule: "details-element", reason: "migrar" }];
      writeFileSync(configPath, JSON.stringify({ roots, ignore, allow }));
      assert.deepEqual(report(), ["index.html:2 native-select", "index.html:3 native-select", "src/a.html:1 aria-expanded"]);

      const baseline = f.run("--write-baseline");
      assert.equal(baseline.status, 0, baseline.stderr);
      assert.deepEqual(JSON.parse(readFileSync(configPath, "utf8")), {
        roots, ignore,
        allow: [["index.html", "details-element"], ["index.html", "native-select"], ["src/a.html", "aria-expanded"]]
          .map(([path, rule]) => ({ path, rule, reason: "baseline: migrar" })),
      });
      assert.equal(f.run().status, 0);
    } finally { f.close(); }
  });
  it("keeps explicit HTML file roots when ignore names a sibling file", () => {
    const f = fixture({ "preview/_": "", "preview/index.html": "<select>" }, {
      roots: ["preview/index.html"], ignore: ["preview/_"],
    });
    try {
      const result = f.run();
      assert.equal(result.status, 1);
      assert.match(result.stderr, /preview\/index\.html:1 native-select/);
    } finally { f.close(); }
  });
  it("ignores string and template text while scanning executable interpolations at exact lines", () => {
    const source = [
      `const example = "<select> aria-expanded=true <details> import 'cmdk'";`,
      `const escaped = 'can\\'t <select> require("cmdk")';`,
      'const template = `<select> aria-expanded=true <details>',
      'import "cmdk"; ${(() => {',
      '  require("cmdk");',
      '  const props = { "aria-expanded": true };',
      '  const nested = `ignored <select> ${<select aria-expanded="true" />}`;',
      '})()} more <details>`;',
      '// <select> require("cmdk")',
      '/* aria-expanded=true */',
      'import { ChevronDown as Down } from "lucide-react";',
      'export { Select } from "@/components/ui/select";',
      `const real = <details title="<select> aria-expanded=true import 'cmdk'">`,
      '  <select aria-expanded="false" data-note="<details>" />',
      '</details>;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.jsx").map(({ line, rule }) => [line, rule]).sort(), [
      [5, "cmdk-import"], [6, "aria-expanded"], [7, "native-select"], [7, "aria-expanded"],
      [11, "lucide-chevron"], [12, "shadcn-toggle-import"], [13, "details-element"],
      [14, "native-select"], [14, "aria-expanded"],
    ].sort());
  });
  it("preserves module specifiers and quoted attribute/property names without scanning their content", () => {
    const source = [
      `import "cmdk";`,
      `const x = import(/* note */ "@radix-ui/react-select");`,
      `import { ChevronUp as Up } from 'lucide-react';`,
      `const props = { 'aria-expanded': true, text: "<select>" };`,
      `const view = <Widget {...{ "aria-expanded": true }} title={'<details>'} />;`,
      `const text = "import \\"cmdk\\"";`,
      `const paths = ['cmdk', '@radix-ui/react-select'];`,
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]).sort(), [
      [1, "cmdk-import"], [2, "radix-toggle-import"], [3, "lucide-chevron"],
      [4, "aria-expanded"], [5, "aria-expanded"],
    ].sort());
  });
  it("scans real HTML tags and attributes but ignores quoted attribute contents and comments", () => {
    const source = [
      '<!-- <select aria-expanded="true"> -->',
      `<div title="<select> aria-expanded=true import 'cmdk'">`,
      '<details data-note="<select>">',
      '<select aria-expanded="false"></select>',
      '</details></div>',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]).sort(), [
      [3, "details-element"], [4, "native-select"], [4, "aria-expanded"],
    ].sort());
  });
  for (const comment of ["<!-- <details> -->", "<!-- <details> --!>", "<!-->", "<!--->"]) {
    it(`resumes HTML scanning after ${comment}`, () => {
      const source = `${comment}\n<select></select>`;
      assert.deepEqual(scan(source, "a.html"), [{ path: "a.html", line: 2, rule: "native-select" }]);
    });
  }
  it("keeps a bare > or -> inside an HTML comment and masks comments through EOF", () => {
    const source = [
      '<!-- text > <details> -> <details> -->',
      '<select></select>',
      '<!-- unfinished -> <details>',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html"), [{ path: "a.html", line: 2, rule: "native-select" }]);
  });
  it("uses HTML case rules and leaves controls after URLs and comment-like text visible", () => {
    const source = [
      '<p>https://example.test</p><SELECT></SELECT>',
      '<p>/* texto */</p><DeTaIlS ArIa-ExPaNdEd="true"></DeTaIlS>',
      '<button ARIA-EXPANDED disabled>Mostrar</button>',
      '<div data-note=aria-expanded data-aria-expanded="false"></div>',
      '<!-- <SELECT> -->',
      '<script>// <SELECT>\n/* <details> */</script>',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]).sort(), [
      [1, "native-select"], [2, "aria-expanded"], [2, "details-element"], [3, "aria-expanded"],
    ]);
    assert.deepEqual(scan('const view = <Select ARIA-EXPANDED="false" />;', "a.jsx"), []);
  });
  it("ignores HTML raw text and resumes at real controls after those elements", () => {
    const source = [
      '<STYLE>/* Styles for <select> */</style>',
      '<textarea aria-expanded="true"><select></textarea><select></select>',
      '<title><select></title><details></details>',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]).sort(), [
      [2, "aria-expanded"], [2, "native-select"], [3, "details-element"],
    ]);
  });
  it("scans default-exported JSX and reads complete names and adjacent attributes", () => {
    const source = [
      'const synthetic = <><selectÍcono /><details$Preview /><select𐐀 /></>;',
      'const withSpread = <button {...props}aria-expanded={open} />;',
      'const withText = <button id="x"aria-expanded={open} />;',
      'export default <select aria-expanded={true} />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]).sort(), [
      [2, "aria-expanded"], [3, "aria-expanded"], [4, "aria-expanded"], [4, "native-select"],
    ]);
  });
  it("recognizes markup and quoted props without treating comparisons or subtraction as controls", () => {
    const source = [
      'const a = value<select && ready;',
      'const b = value<details ? first : second;',
      'const c = ready ? aria-expanded : 0;',
      'const view = ready && <details><select aria-expanded /></details>;',
      'const props = { "aria-expanded": ready };',
    ].join("\n");
    assert.deepEqual(scan(source, "a.jsx").map(({ line, rule }) => [line, rule]).sort(), [
      [4, "aria-expanded"], [4, "details-element"], [4, "native-select"], [5, "aria-expanded"],
    ]);
  });
  it("keeps adjacent string tokens separate and scans nested expressions in HTML scripts", () => {
    assert.deepEqual(scan(`import "safe-package"\n"cmdk";`, "a.js"), []);
    assert.deepEqual(scan(`const ok = n<limit; const typed = fn<T>(); const identity = <T,>(x: T) => x;\nimport "cmdk";`, "a.ts"),
      [{ path: "a.ts", line: 2, rule: "cmdk-import" }]);
    const source = [
      '<script type="module">',
      'const text = `<select> \\` ignored ${(() => {',
      '  /* <select> */ return { children: <select title="<details>" /> };',
      '})()}`;',
      'import "cmdk";',
      '</script>',
      '<details aria-expanded="false">Texto</details>',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]).sort(), [
      [3, "native-select"], [5, "cmdk-import"], [7, "details-element"], [7, "aria-expanded"],
    ].sort());
  });
  it("masks non-JavaScript script bodies in HTML and resumes at the matching end tag", () => {
    const source = [
      '<script type="application/json">{"aria-expanded": true, "tag": "<select>"}</script>',
      `<script data-note='type="module"' TYPE=ImPoRtMaP>{"imports":{"aria-expanded": "/a.js"}}</script>`,
      '<script type=speculationrules>{"aria-expanded": true}</script>',
      '<ScRiPt type=text/plain>',
      'import "cmdk"; <select> </script-extra> <details>',
      '</script\u00a0> <select> </script:other> <details>',
      "/* unterminated quote ' and comment",
      '</sCrIpT\t data-note=">">',
      '<details></details>',
      '<script>import "cmdk";</script>',
      '<script type=text/plain/> <select> </script/><select>',
      '<script type=text/plain><!--<script>',
      '</script><select aria-expanded>',
      '--></script><details></details>',
      '<script type=application/json>{"aria-expanded": true, "tag": "<select>"}',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]).sort(), [
      [9, "details-element"], [10, "cmdk-import"], [11, "native-select"], [14, "details-element"],
    ].sort());
  });
  it("keeps HTML script data escaped through --!> and exits the escape at -->", () => {
    const source = [
      '<script type=text/plain><!-- --!><ScRiPt>',
      '--!></sCrIpT><select>',
      '</script><details></details>',
      '<script type=text/plain><!--<script>',
      '--></script><select></select>',
      '<script type=text/plain><!--><script></script><details></details>',
    ].join("\n");
    assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]), [
      [3, "details-element"], [5, "native-select"], [6, "details-element"],
    ]);
  });
  it("classifies HTML script type and legacy language attributes", () => {
    const cases = [
      ["", true],
      [' LANGUAGE=""', true],
      [" language=JavaScript1.5", true],
      [" language=VBScript LANGUAGE=javascript", false],
      [' language=" JavaScript"', false],
      [' language="JavaScript "', false],
      [" type language=vbscript", true],
      [" type='' TYPE=application/json language=vbscript", true],
      [" type=application/json TYPE='' language=javascript", false],
      [" TYPE=MoDuLe", true],
      [' type=" module "', false],
      [' type=" \t"', false],
      [" type='\t TeXT/x-JaVaScRiPt\f'", true],
      [" type=application/ecmascript", true],
      [" type=text/jscript", true],
      [" type=text/livescript", true],
      [" type=text/javascript1.6", false],
      [' type="text/javascript; charset=utf-8"', false],
      [' type="text/javascript\u00a0"', false],
      [" type=text&sol;javascr&#105;pt", true],
      [" type=m&#111;dule", true],
      [" =type=application/json", true],
    ];
    const source = cases.map(([attributes]) =>
      `<script${attributes}>const props = {"aria-expanded": true};</script>`).join("\n");
    assert.deepEqual(scan(source, "a.html"), cases.map(([, executable], index) => executable
      ? { path: "a.html", line: index + 1, rule: "aria-expanded" } : null).filter(Boolean));
  });
  it("scans JSX operands of throw and unary expressions", () => {
    const source = [
      'export async function Actions() {',
      '  void <details />;',
      '  await <select />;',
      '  typeof <details />;',
      '  delete <details />;',
      '  throw <select aria-expanded />;',
      '}',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]).sort(), [
      [2, "details-element"], [3, "native-select"], [4, "details-element"],
      [5, "details-element"], [6, "native-select"], [6, "aria-expanded"],
    ].sort());
  });
  it("keeps prefix-like properties and identifiers in comparisons and masks regex operands", () => {
    const source = [
      'const first = object.void<select && ready;',
      'const second = object?.throw<details - offset;',
      'const third = $void<select && ready;',
      'function Compare(await) { return await<select> "<details />"; }',
      'class CompareMethod { cmp(await): boolean { return await<select && ready; } }',
      'const shift = first<<select && ready;',
      'void /<select> aria-expanded=true/;',
      'const real = <details />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 8, rule: "details-element" }]);
  });
  it("keeps constructor signatures separate from later TSX and string literals", () => {
    const source = [
      'type Ctor = new <T>(x: T) => Instance<T>;',
      'type WithCtor = { new <T>(x: T): Instance<T> };',
      'const sample = "</T>";',
      'import "cmdk";',
      'const node = new <details>(text)</details>;',
      'const factory = () => new /<details>/;',
      'import "@radix-ui/react-toggle";',
      'import * as Icons from "lucide-react";',
      'const local = new function (Icons: Custom): Custom { return <Icons.ChevronDown />; };',
      'const global = <Icons.ChevronDown />;',
    ].join("\n");
    const findings = scan(source, "a.tsx").sort((left, right) => left.line - right.line);
    assert.deepEqual(findings.map(({ line, rule }) => [line, rule]), [
      [4, "cmdk-import"], [5, "details-element"], [7, "radix-toggle-import"], [10, "lucide-chevron"],
    ]);
  });
  it("ends type member signatures at their closing braces and preserves the enclosing scopes", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'async function load(Icons: Custom): Promise<Pair<{',
      '  create(): Pair<Widget, Other>,',
      '  nested(): { finish(): Box<number> }',
      '}, Default>> {',
      '  await <select />;',
      '  return <Icons.ChevronDown />;',
      '}',
      'function compare(await, select): Box<{ create(): Pair<Widget, Other> }> {',
      '  return await <select && ready;',
      '}',
      'const after = <Icons.ChevronDown />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [6, "native-select"], [12, "lucide-chevron"],
    ]);
  });
  it("keeps a named type alias local across the following ASI boundary", () => {
    const source = [
      'export type First = void',
      'await <details />;',
      'export async function Actions() {',
      '  type Cleanup = () => void',
      '  await <select />;',
      '  type State = number',
      '  { await <details />; }',
      '}',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [2, "details-element"], [5, "native-select"], [7, "details-element"],
    ]);
    for (const expression of [
      '+<select />', '-<select />', '!<select />', '~<select />',
      '++<select />.value', '--<select />.value',
      '/[<details>]/.test(String(<select />))',
      '1 + <select />', '.1 + <select />', '"text" + <select />', '`text ${await <select />}`',
    ]) {
      const variant = `export type T = number\n${expression};\nconst after = <details />;`;
      transformSync(variant, { loader: "tsx" });
      assert.deepEqual(scan(variant, "a.tsx").map(({ line, rule }) => [line, rule]), [
        [2, "native-select"], [3, "details-element"],
      ], expression);
    }

    for (const declaration of [
      'type T =\n  -1 |\n  -2',
      'type T = -\n  1',
      'type T = -\n  0.1',
      'type T = -\n  .1',
      'type T = Lib\n  .Member',
    ]) {
      const variant = [
        'type await<T> = T;',
        'type select = number;',
        `${declaration} | await<select>;`,
        'const after = <select>Opciones</select>;',
      ].join("\n");
      transformSync(variant, { loader: "tsx" });
      const line = variant.split("\n").length;
      assert.deepEqual(scan(variant, "a.tsx"), [{ path: "a.tsx", line, rule: "native-select" }], declaration);
    }
  });
  it("keeps contextual await in TypeScript types separate from executable await", () => {
    const source = [
      'type await<T> = T;',
      'type select = number;',
      'export type Value = await<select>;',
      'type Multiline =',
      '  readonly await<select>[]',
      'await <details />;',
      'export async function Actions() {',
      '  type Nested = await<select>',
      '  await <select />;',
      '}',
      'interface Props { value: await<select> }',
      'export const direct: await<select> = 1;',
      'export const view: unknown = { result: await <select>Opciones</select> };',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [6, "details-element"], [9, "native-select"], [13, "native-select"],
    ]);
  });
  it("recognizes await in async bodies and their JSX expressions", () => {
    const source = [
      'function App() {',
      '  const generic = async <T,>() => await <select />;',
      '  const typed = async function named(): Promise<unknown> { return await <details />; };',
      '  const view = async () => <Widget>{await <select />}</Widget>;',
      '  return [generic, typed, view];',
      '}',
      'class Actions { async *run() { yield await <select />; } }',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [2, "native-select"], [3, "details-element"], [4, "native-select"], [7, "native-select"],
    ]);
  });
  it("lexes contextual await in type fragments without borrowing JSX closings from later code", () => {
    const source = [
      'type await<T> = T;',
      'type select = number;',
      'const Holder = class { value!: await<select>; };',
      'function read(value: { wrapped: await<select> }, other: await<select>) { return value; }',
      'const v = 1 as (await<select>);',
      'function constrained<T extends await<select>>(value: T) { return value; }',
      'const sample = "</select>";',
      'const template = `</select>`;',
      'const pattern = /[</select>]/;',
      'const later = <select>Después</select>;',
      'export async function Actions() {',
      '  await<select>; texto {"</select>"}</select>;',
      '  const value = (1 as await<select>) && await <select>Opciones</select>;',
      '  const includes = "type" as string in await <select />;',
      '  const instance = "type" satisfies string instanceof await <details />;',
      '  const expanded = "type" satisfies string in await <label aria-expanded="false" />;',
      '  const mapped = {} as { [Key in await<select>]: unknown } && await <details />;',
      '  const qualified = <select>{1 as Types.in |',
      '    await<select>}</select>;',
      '  return { view: await<select /> };',
      '}',
      'const applied = instantiate<await<select>, (item: "literal >") => number>() && await <select />;',
      'const arrow = async <T extends await<select>>(value: T) => await <select />;',
      'type Template = `${await<select>}`;',
      'import "cmdk";',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [10, "native-select"], [12, "native-select"], [13, "native-select"],
      [14, "native-select"], [15, "details-element"], [16, "aria-expanded"],
      [17, "details-element"], [18, "native-select"], [20, "native-select"],
      [22, "native-select"], [23, "native-select"], [25, "cmdk-import"],
    ]);

    for (const expression of [
      'value as number < <select />',
      'value satisfies number < <select />',
      'value as number < await <select />',
      'value satisfies number < await <select />',
      'value as void<await <select />',
      'value as number < count > await <select />',
      'value as (number) < count > await <select />',
      'value as Holder < number > < await <select />',
      'value satisfies Holder < { item: ">" } ><await <select />',
    ]) {
      const variant = [
        'type Holder<T> = T;',
        'export async function Actions(value: number) {',
        `  const result = ${expression};`,
        '  return <details />;',
        '}',
      ].join("\n");
      transformSync(variant, { loader: "tsx" });
      assert.deepEqual(scan(variant, "a.tsx").map(({ line, rule }) => [line, rule]), [
        [3, "native-select"], [4, "details-element"],
      ], expression);
    }

    const genericTypes = [
      'await < select >',
      'Holder < { handler: (item: ">") => await<select> } >',
      'typeof namespace.number < await<select> >',
      'import("example") < await<select> >',
      `Holder < "${"x".repeat(4096)}" | await<select> >`,
    ];
    for (const type of genericTypes) {
      const variant = [
        'type await<T> = T;',
        'type select = number;',
        'type Holder<T> = T;',
        `const value = 1 as ${type};`,
        'const text = "</select>";',
        'const after = <select>Opciones</select>;',
      ].join("\n");
      transformSync(variant, { loader: "tsx" });
      assert.deepEqual(scan(variant, "a.tsx"), [{ path: "a.tsx", line: 6, rule: "native-select" }], type.slice(0, 60));
    }
  });
  it("uses module syntax for top-level await in .js and keeps script identifiers", () => {
    const module = [
      'import /* module */ run, { async as task } from "example";',
      'import * as Icons from "lucide-react";',
      'function local(Icons) { return Icons.ChevronDown; }',
      'await <select><Icons.ChevronDown /></select>;',
    ].join("\n");
    assert.deepEqual(scan(module, "a.js").map(({ line, rule }) => [line, rule]), [
      [4, "native-select"], [4, "lucide-chevron"],
    ]);
    assert.deepEqual(scan('await<details>Texto</details>\nexport {};', "a.js"), [
      { path: "a.js", line: 1, rule: "details-element" },
    ]);
    assert.deepEqual(scan('console.log(import /* module */ . meta.url);\nawait <select />;', "a.js"), [
      { path: "a.js", line: 2, rule: "native-select" },
    ]);
    const script = [
      'const await = 1, select = 2;',
      'const text = "export default true; import \\"example\\"";',
      'const obj = { import: () => 1, export: () => 2 };',
      'obj.import.meta; obj.export(); void import(/* dynamic */ "example");',
      'const compared = await<select && true;',
      'void import("cmdk");',
    ].join("\n");
    assert.deepEqual(scan(script, "a.js").map(({ line, rule }) => [line, rule]), [
      [6, "cmdk-import"],
    ]);
    const ambiguous = [
      'const compared = await<select>0;',
      `const sample = "</select>; import 'cmdk'; //";`,
      'const view = <details />;',
    ].join("\n");
    assert.deepEqual(scan(ambiguous, "a.js"), [{ path: "a.js", line: 3, rule: "details-element" }]);
    assert.deepEqual(scan('const load = async () => await <select />;', "a.js"), [
      { path: "a.js", line: 1, rule: "native-select" },
    ]);
  });
  it("keeps ambiguous JSX and TSX comparisons in scripts while preserving top-level await", () => {
    for (const loader of ["jsx", "tsx"]) {
      const path = `a.${loader}`;
      const comparison = 'var await, select; await <select> 0;';
      new Script(comparison);
      assert.deepEqual(scan(comparison, path), []);

      const source = [
        comparison,
        'await <select> "</select>";',
        'const view = <details />;',
        'async function render() { return await <select>Async</select>; }',
      ].join("\n");
      new Script(source.replace("<details />", "(0)").replace("<select>Async</select>", "(0)"));
      assert.deepEqual(scan(source, path), [
        { path, line: 3, rule: "details-element" },
        { path, line: 4, rule: "native-select" },
      ]);

      for (const marker of ['import "example";', 'export {};', 'read(import.meta.url);']) {
        const module = `await <select>Before</select>;\n${marker}\nawait <details />;`;
        transformSync(module, { loader });
        assert.deepEqual(scan(module, path), [
          { path, line: 1, rule: "native-select" },
          { path, line: 3, rule: "details-element" },
        ], module);
      }
      const implicit = 'await <select>Options</select>;\nawait <details />;';
      transformSync(implicit, { loader });
      assert.deepEqual(scan(implicit, path), [
        { path, line: 1, rule: "native-select" },
        { path, line: 2, rule: "details-element" },
      ], implicit);
    }

    const annotated = 'var await: number, select: number; await <select> 0;\nconst view = <details />;';
    assert.deepEqual(scan(annotated, "a.tsx"), [{ path: "a.tsx", line: 2, rule: "details-element" }]);
    for (const marker of ['import type { Options } from "example";', 'export type Options = number;']) {
      const source = `await <select>Options</select>;\n${marker}`;
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 1, rule: "native-select" }]);
    }
  });
  it("preserves module detection for import.meta inside JSX", () => {
    for (const [path, loader] of [["a.js", "jsx"], ["a.jsx", "jsx"], ["a.tsx", "tsx"]]) {
      for (const marker of [
        '<div>{import.meta.url}</div>',
        '<div data-url={import.meta.url} />',
        '<div>{`Module: ${import.meta.url}`}</div>',
      ]) {
        const source = `await <select> 0; // </select>\nconst marker = ${marker};\nconst view = <details />;`;
        transformSync(source, { loader });
        assert.deepEqual(scan(source, path), [
          { path, line: 1, rule: "native-select" },
          { path, line: 3, rule: "details-element" },
        ], source);
      }

      const script = [
        'const compared = await <select> 0;',
        'const sample = "</select>; import.meta.url; //";',
        'const marker = <div>import.meta.url {import("fixture")}</div>;',
        'const view = <details />;',
      ].join("\n");
      new Script(script.replace('<div>import.meta.url {import("fixture")}</div>', "(0)").replace("<details />", "(0)"));
      assert.deepEqual(scan(script, path), [{ path, line: 4, rule: "details-element" }], script);
    }
  });
  it("uses the nearest package type for top-level await in plain .js files", () => {
    const comparison = 'const await = 1, select = 2;\nawait<select>0;\nconst closing = "</select>";';
    const f = fixture({
      "package.json": '{"type":"module"}',
      "src/nested/views.js": 'await <select />;',
      "src/legacy/package.json": '{"type":"commonjs"}',
      "src/legacy/compare.js": comparison,
      "src/legacy/explicit.mjs": 'await <details />;',
      "src/legacy/esm/package.json": '{"type":"module"}',
      "src/legacy/esm/views.js": 'await <details />;',
      "src/unspecified/package.json": '{"name":"unspecified"}',
      "src/unspecified/compare.js": comparison,
      "src/explicit.cjs": comparison,
    });
    try {
      const { status, stderr } = f.run();
      assert.equal(status, 1);
      assert.deepEqual(stderr.trim().split("\n").map((line) => line.split(": usa")[0]).sort(), [
        "src/legacy/esm/views.js:1 details-element",
        "src/legacy/explicit.mjs:1 details-element",
        "src/nested/views.js:1 native-select",
      ]);
    } finally { f.close(); }
  });
  it("stops package type lookup at node_modules and honors a dependency's own manifest", () => {
    const f = fixture({
      "package.json": '{"type":"module"}',
      "node_modules/demo/src/entry.js": 'const await = 1, select = 2;\nawait <select> 0;\nconst closing = "</select>";',
    });
    try {
      const cwd = join(f.dir, "node_modules/demo");
      const entry = join(cwd, "src/entry.js");
      const run = () => spawnSync(process.execPath, [script], { cwd, encoding: "utf8" });
      const checkComparison = () => {
        const syntax = spawnSync(process.execPath, ["--check", entry], { encoding: "utf8" });
        assert.equal(syntax.status, 0, syntax.stderr);
        const { status, stderr } = run();
        assert.equal(status, 0, stderr);
        assert.equal(stderr, "");
      };

      checkComparison();
      writeFileSync(join(f.dir, "node_modules/package.json"), '{"type":"module"}');
      checkComparison();

      writeFileSync(join(cwd, "package.json"), '{"type":"module"}');
      writeFileSync(entry, "await <select />;");
      const { status, stderr } = run();
      assert.equal(status, 1);
      assert.match(stderr, /^src\/entry\.js:1 native-select:/);
    } finally { f.close(); }
  });
  it("ends completed type aliases at ASI before parenthesized and array expressions", () => {
    const source = [
      'import * as Icons from "lucide-react";',
      'type Callback = <T>',
      '  (value: T) => T;',
      'type Grouped =',
      '  (number | string);',
      'type Indexed = { x: number }[',
      '  "x"',
      '][]',
      '(Icons => <Icons.ChevronDown />);',
      'type Tuple = number |',
      '  [number, (value: string) => string]',
      '[Icons => <Icons.ChevronDown />];',
      'const visible = <Icons.ChevronDown />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 13, rule: "lucide-chevron" }]);
  });
  it("ends variable annotations before grouped and JSX statements at ASI", () => {
    for (const type of ["Item", "as", "satisfies", "type", "let", "asserts", "string | is", "typeof unique", "infer is",
      "readonly is", 'Item["key"]', "Item[]", "type<Item>", "<T>\n (value: T) => Promise<T>"]) {
      for (const expression of ["(<select />);", "[<select />];", "<select />;", "<><select /></>;",
        "<T,>() => <select />;", "(async () => await <select />)();"]) {
        const source = `let item: ${type}\n${expression}\nconst after = <details />;`;
        transformSync(source, { loader: "tsx" });
        const line = type.split("\n").length + 1;
        assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
          [line, "native-select"], [line + 1, "details-element"],
        ], source);
      }
    }

    for (const type of ["type", "let", "() => asserts", "string | is"]) {
      for (const expression of ["return <select />;", "render(<select />);", "await <select />;", "is(<select />);"]) {
        const source = `async function render() {\n let item: ${type}\n ${expression}\n}`;
        transformSync(source, { loader: "tsx" });
        assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 3, rule: "native-select" }], source);
      }
    }

    for (const type of ["Item[\n await<select>]", "keyof\n (await<select>)", "readonly\n [await<select>]",
      "T |\n [await<select>]", "T\n & (await<select>)", "(item: T) => item is\n [await<select>]",
      "(unique: T) => unique is\n [await<select>]", "infer type\n extends await<select>",
      "<T = await<select>>\n (value: await<select>) => T", "new<T>\n (value: await<select>) => T"]) {
      const source = `let\nitem: ${type};\nconst after = <details />;`;
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), [
        { path: "a.tsx", line: source.split("\n").length, rule: "details-element" },
      ], source);
    }

    const source = [
      "let item: Item",
      "is(<select />);",
      "let check: () => asserts type",
      '  is [await<select>];',
      'const closing = "</select>";',
      "const after = <details />;",
    ].join("\n");
    // TypeScript admite el predicado asserts partido; esbuild 0.25 no lo analiza.
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [2, "native-select"], [6, "details-element"],
    ]);
  });
  it("ends variable annotations before a unary statement after a line break", () => {
    for (const type of ["Item", "as", "satisfies"]) {
      for (const operator of ["+", "-", "!", "~"]) {
        const source = `let item: ${type}\n${operator} <select />;\nconst after = <details />;`;
        transformSync(source, { loader: "tsx" });
        assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
          [2, "native-select"], [3, "details-element"],
        ]);
      }
    }
    const source = "let item: number |\n -1;\nlet other: Box<\n number | -1\n>;\nconst after = <details />;";
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 6, rule: "details-element" }]);
  });
  it("ends variable annotations before literal expressions and keeps multiline literal types", () => {
    for (const type of ["Item", "as", "satisfies", "Pair<Item, Other>", 'number | "x"']) {
      for (const literal of ['"x"', "'y'", "`z`", ".5", "12", "0x10n", "2.5e-2"]) {
        const source = `let item: ${type}\n${literal} && <select />;\nconst after = <details />;`;
        transformSync(source, { loader: "tsx" });
        assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
          [2, "native-select"], [3, "details-element"],
        ], source);
      }
    }

    const source = [
      'let a: "<select>" |',
      '  "<details>" | `<select>` |',
      '  12 | -',
      '  1;',
      'let b: Promise<',
      '  `<details>` | -.5',
      '>;',
      'const after = <details />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 8, rule: "details-element" }]);
  });
  it("ends contextual type names before a new literal statement", () => {
    for (const name of ["type", "let", "unique", "asserts", "is"]) {
      const source = `type ${name} = number;\nlet item: ${name}\n"x" && <select />;`;
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 3, rule: "native-select" }], name);
    }

    for (const type of ["() => is", "string | is", "string & is", "keyof is", "typeof is"]) {
      const source = `type is = number;\nlet item: ${type}\n"x" && <select />;`;
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 3, rule: "native-select" }], type);
    }
  });
  it("keeps literal predicates and unique symbol across line breaks", () => {
    const source = [
      'type await<T> = T;',
      'type select = number;',
      'let first: value is',
      '  "<select>" | await<select>;',
      'let second: (type: string) => type is',
      '  `<details>` | await<select>;',
      'const third: unique',
      '  symbol = Symbol();',
      'const closing = "</select>";',
      'const after = <details />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 10, rule: "details-element" }]);
  });
  it("starts a regex statement after a variable annotation and keeps division after an initializer", () => {
    for (const type of ["Item", "as", "satisfies", "Pair<Item, Other>", "() => Item"]) {
      const source = `let item: ${type}\n/<select>/.test(String(<details />));\nconst after = <select />;`;
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
        [2, "details-element"], [3, "native-select"],
      ], type);
    }
    const source = "let item: number = total\n / <select />;\nconst after = <details />;";
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [2, "native-select"], [3, "details-element"],
    ]);
  });
  it("ends named assertions before less-than-or-equal comparisons", () => {
    const source = [
      'const first = value as Item <= <select />;',
      'const second = value satisfies Item <= <details />;',
      'const third = value as Types.Item <= <select />;',
      'const fourth = value as Box<Item> <= <details />;',
      'const fifth = value as as <= <select />;',
      'const sixth = value satisfies satisfies <= <details />;',
      'const typeArguments = value as Box<Item>;',
      'const comparison = value <= limit;',
      'const after = <div aria-expanded={false} />;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [1, "native-select"], [2, "details-element"], [3, "native-select"], [4, "details-element"],
      [5, "native-select"], [6, "details-element"], [9, "aria-expanded"],
    ]);
  });
  it("preserves async scope for escaped method names", () => {
    const source = [
      String.raw`class WithEscape { async \u0066oo<T>(): Promise<unknown> { return await <select />; } }`,
      String.raw`class WithPrivateEscape { async *#f\u006fo() { yield await <select />; } }`,
      'class WithTypedField { field: Array<number>',
      String.raw`async *#\u0066oo() { yield await <select />; } }`,
      String.raw`const handlers = { async \u{66}oo() { await <details />; }, async b\u0061r() { await <select />; } };`,
      String.raw`class Sync { \u0066oo(await) { return await<select && ready; } }`,
      String.raw`function f(await, select, async) { label: { async * f\u006fo(0)`,
      '{ const comparison = await <select> 0; } } }',
      'const after = <details />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [1, "native-select"], [2, "native-select"], [4, "native-select"],
      [5, "details-element"], [5, "native-select"], [9, "details-element"],
    ]);
  });
  it("preserves async scope for escaped function expression names", () => {
    const source = [
      String.raw`const load = async function \u0066oo() { return await <select />; };`,
      String.raw`const loadCodePoint = async function \u{66}oo() { return await <select />; };`,
      'function compare(await, select) {',
      // El sufijo return forma parte del nombre escapado.
      String.raw`  const loadTyped = async function /* name */ \u{66}return<T>(value: T): Promise<unknown> {`,
      '    return await <select />;',
      '  } / count;',
      '  return await <select> 0 ? <details /> : null;',
      '}',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [1, "native-select"], [2, "native-select"], [5, "native-select"], [7, "details-element"],
    ]);
  });
  it("keeps anonymous functions, literals and sync comparisons distinct from escaped async expressions", () => {
    const source = [
      'const anonymous = async function () { return await <select />; };',
      String.raw`const text = "async function \u{66}oo() { return await <select />; }";`,
      String.raw`const sync = function \u{66}oo(await, select) { return await <select> 0; };`,
      String.raw`async function \u{66}oo() { return await <select />; }`,
      '/["\'<select>]/.test(text);',
      'const after = <details />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [1, "native-select"], [4, "native-select"], [6, "details-element"],
    ]);
  });
  it("scopes await to async methods with computed, private, quoted and numeric names", () => {
    const source = [
      'class Actions {',
      '  async [keys[name]]<T extends await<select>>(): Promise<T> { return await<select />; }',
      '  async *#internal() { yield await <details />; }',
      '  async "quoted"() { await <select aria-expanded />; }',
      '  [other](await): boolean { return await<select && ready; }',
      '  #sync(await): boolean { return await<select && ready; }',
      '  "sync"(await): boolean { return await<select && ready; }',
      '  async(await): boolean { return await<select && ready; }',
      '}',
      'const object = { async *',
      '  [name]() { yield await <select />; },',
      '  async "quoted"() { await <details />; },',
      '  [other](await) { return await<select && ready; },',
      '  value: async[name](),',
      '};',
      'const compare = async < select && ready;',
    ].join("\n");
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]).sort(), [
      [2, "native-select"], [3, "details-element"], [4, "aria-expanded"], [4, "native-select"],
      [11, "native-select"], [12, "details-element"],
    ].sort());

    for (const method of [
      'async 0() { await <select />; }',
      'async *\n0x10() { yield await <select />; }',
      'async 0b10() { await <select />; }',
      'async 0o2() { await <select />; }',
      'async 1_000() { await <select />; }',
      'async .5<T>(): Promise<unknown> { return await <select />; }',
      'async 0.5() { await <select />; }',
      'async 1.() { await <select />; }',
      'async 2e-1() { await <select />; }',
      'async 2E+1() { await <select />; }',
    ]) {
      for (const opening of ["class Numeric {", "const numeric = {"]) {
        const numeric = `${opening} ${method} }\nconst after = <details />;`;
        transformSync(numeric, { loader: "tsx" });
        const methodLine = method.split("\n").length;
        assert.deepEqual(scan(numeric, "a.tsx").map(({ line, rule }) => [line, rule]), [
          [methodLine, "native-select"], [methodLine + 1, "details-element"],
        ], numeric);
      }
    }

    for (const [member, line] of [
      ['items: Array<number>\nasync 0() { return await <select />; }', 2],
      ['@dec async 1() { return await <select />; }', 1],
      ['@dec async *\n2() { yield await <select />; }', 2],
    ]) {
      const numeric = `class Numeric { ${member} }`;
      transformSync(numeric, { loader: "tsx" });
      assert.deepEqual(scan(numeric, "a.tsx"), [{ path: "a.tsx", line, rule: "native-select" }], numeric);
    }

    const sync = [
      'class Numeric {',
      '  0(await) { return await<select && ready; }',
      '  async',
      '  1(await) { return await<select && ready; }',
      '}',
      'const numeric = { async: 0.5, 2(await) { return await<select && ready; } };',
      'const value = async + .5;',
      'const after = <details />;',
    ].join("\n");
    transformSync(sync, { loader: "tsx" });
    assert.deepEqual(scan(sync, "a.tsx"), [{ path: "a.tsx", line: 8, rule: "details-element" }]);
  });
  it("scans the bodies of typed numeric methods in their own await scope", () => {
    const source = [
      'class Numeric {',
      '  0(): unknown { return <select />; }',
      '  .5(): unknown { return <select />; }',
      '  1.(): unknown { return <select />; }',
      '  2e-1(): unknown { return <select />; }',
      '  3n(): unknown { return <select />; }',
      '  4<T>(): unknown { return <select />; }',
      '  get 5(): unknown { return <select />; }',
      '  *6(): Generator<unknown> { yield <select />; }',
      '  @decorate 7(): unknown { return <select />; }',
      '  8(await: number, select: number): boolean { return await <select && select > 0; }',
      '  async 0(): Promise<unknown> { return await <select />; }',
      '  call = 1();',
      '  field = ready ? 2e-1() : <details />;',
      '}',
      'const object = { 1n(): unknown { return <select />; }, field: ready ? 0() : <details /> };',
      'const view = <details />;',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((line) => [line, "native-select"]),
      [14, "details-element"], [16, "native-select"], [16, "details-element"], [17, "details-element"],
    ]);
  });
  it("preserves async scope for decorated computed and quoted method names", () => {
    const source = [
      'class Actions {',
      '  @dec async [keys[name]]<T>(): Promise<unknown> { return await <select />; }',
      '  @dec(1) @dec async "quoted"() { await <details />; }',
      '  @dec async *',
      '  [name]() { yield await <select />; }',
      '  @dec async *"quotedGenerator"() { yield await <details />; }',
      '  @dec async',
      '  [other]() { return 1 <select && ready; }',
      '  value = async[name]();',
      '  @dec "sync"() { return 1 <select && ready; }',
      '  @async [other](await: number, select: number, score: number) { return await <select && score > 0; }',
      '  @async "sync"(await: number, select: number, score: number) { return await <select && score > 0; }',
      '  @async async [name]() { await <select />; }',
      '  @',
      '  async "lineBreak"(await: number, select: number) { return await <select> 0; }',
      '}',
      'const after = <details />;',
      'require("cmdk");',
    ].join("\n");
    transformSync(source, { loader: "tsx" });
    assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
      [2, "native-select"], [3, "details-element"], [5, "native-select"], [6, "details-element"],
      [13, "native-select"], [17, "details-element"], [18, "cmdk-import"],
    ]);
  });
  it("recognizes BigInt async method names in objects and classes", () => {
    for (const name of ["0n", "1_000n", "0XFFn", "0o1n", "0b1_0n"]) {
      for (const opening of ["class Numeric {", "const numeric = {"]) {
        const source = `${opening} async ${name}() { await <select />; } }\nconst after = <details />;`;
        new Script(source.replace("<select />", "(0)").replace("<details />", "(0)"));
        assert.deepEqual(scan(source, "a.tsx").map(({ line, rule }) => [line, rule]), [
          [1, "native-select"], [2, "details-element"],
        ], source);
      }
    }
    const generator = "class Numeric { async *\n0x1n() { yield await <select />; } }";
    new Script(generator.replace("<select />", "(0)"));
    assert.deepEqual(scan(generator, "a.tsx"), [{ path: "a.tsx", line: 2, rule: "native-select" }]);

    const sync = "class Numeric { async\n1n(await, select) { return await <select && ready; } }";
    new Script(sync);
    assert.deepEqual(scan(sync, "a.tsx"), []);
    for (const name of [".5n", "1.5n", "1.n", "1e2n", "1N"]) {
      const malformed = `const numeric = { async ${name}() { await <select && ready; } };`;
      assert.throws(() => new Script(malformed), SyntaxError);
      assert.deepEqual(scan(malformed, "a.tsx"), [], name);
    }
  });
  it("distinguishes async numeric methods in objects from statements in blocks", () => {
    const block = "{ async * 1(0)\n{ const comparison = await <select> 0; } }";
    const method = "async *1() { yield await <select />; }";
    const object = `{ ${method} }`;
    const cases = [
      [`label: ${block}`, false],
      [`first: second: \n${block}`, false],
      [`switch (flag) { case flag ? 1 : 0: ${block} }`, false],
      [`switch (flag) { default: ${block} }`, false],
      [`const previous = 1\n${block}`, false],
      [`flag++\n${block}`, false],
      [`return\n${block}`, false],
      [`try {} catch ${block}`, false],
      [`const as = 1; as\n${block}`, false],
      [`const satisfies = 1; satisfies\n${block}`, false],
      [`const before = 1\nlabel: ${block}`, false],
      [`const outer = { nested: ${object} };`, true],
      [`const handlers = flag ? (): number => 1 : ${object};`, true],
      [`const handlers = flag ? (): number => 1 : { async [key]() { return await <select />; } };`, true],
      [`switch (flag) { case flag ? (): number => 1 : ${object}: break; }`, true],
      [`switch (flag) { case flag ? (): number => 1 : { async [key]() { return await <select />; } }: break; }`, true],
      [`return flag ? {} : \n${object};`, true],
      [`outer: { const nested = ${object}; }`, true],
      [`const comparison = flag <\n${object};`, true],
      [`const update = ++\n{ value: 1, ${method} }.value;`, true],
    ];
    for (const [body, hasMethod] of cases) {
      const source = `function demo(await, select, async, flag) { ${body} }\nconst after = <details />;`;
      transformSync(source, { loader: "tsx" });
      assert.deepEqual(scan(source, "a.tsx").map(({ rule }) => rule),
        hasMethod ? ["native-select", "details-element"] : ["details-element"], source);
    }
  });
  it("keeps regex bodies and ternary strings out of findings without hiding later imports", () => {
    const source = [
      'const pattern = /["\\\'`{}] <select> aria-expanded=true/g;',
      'const label = condition ? "aria-expanded" : "<details>";',
      'const ratio = total / count;',
      'import "cmdk";',
      'const props = { "aria-expanded": true };',
    ].join("\n");
    assert.deepEqual(scan(source, "a.js").map(({ line, rule }) => [line, rule]).sort(), [
      [4, "cmdk-import"], [5, "aria-expanded"],
    ].sort());
  });
  it("attributes semicolon-free imports to the actual declaration line", () => {
    const source = `export const unrelated = true
import {
  ChevronDown,
} from "lucide-react"
export { Command } from "cmdk"`;
    assert.deepEqual(scan(source, "a.ts").map(({ line, rule }) => [line, rule]),
      [[2, "lucide-chevron"], [5, "cmdk-import"]]);
  });
  for (const expression of ["const object = {}", "const object = { nested: {} }", "({})", "counter++", "counter--", "counter++ /* comment */", "(counter)", "getValue()", "object.if(ready)", "items[0]", '"text"', "`text`", "<Widget />", "<Widget>text</Widget>"]) {
    it(`preserves division after ${expression} and reports the next import`, () => {
      assert.deepEqual(scan(`${expression} / divisor;\nimport "cmdk";`, "a.jsx"),
        [{ path: "a.jsx", line: 2, rule: "cmdk-import" }]);
    });
  }
  it("keeps regex literals masked after operators and control parentheses", () => {
    for (const prefix of ["const pattern =", "counter++ +", "counter+++", "counter-- -", "if (ready)", "if (check(ready))", "while (ready)", "for (; ready;)"]) {
      const source = `${prefix} /["'\x60{}] <select> aria-expanded=true/.test(text);\nimport "cmdk";`;
      assert.deepEqual(scan(source, "a.js"), [{ path: "a.js", line: 2, rule: "cmdk-import" }], prefix);
    }
  });
  it("masks a regex after function and class declarations and keeps the following control visible", () => {
    for (const declaration of [
      "function parse() {}", "async function* parse() {}", "export default function () {}",
      "class Parser {}", "export default class extends build({ active: true }) { parse() {} }",
      "if (ready) { function parse() {} }",
    ]) {
      const source = `${declaration} /["'\x60{}] <select> aria-expanded=/.test(text);\nconst real = <select />;`;
      assert.deepEqual(scan(source, "a.jsx"), [{ path: "a.jsx", line: 2, rule: "native-select" }], declaration);
    }
    for (const expression of [
      "const fn = function named() {}", "const fn = async function () {}", "const Class = class Named {}",
      "const fn = () => {}", "const fn =\nfunction () {}", "const fn = function ()\n{}", "const Class = class Named\n{}",
    ])
      assert.deepEqual(scan(`${expression} / count;\nconst real = <select />;`, "a.jsx"),
        [{ path: "a.jsx", line: expression.split("\n").length + 1, rule: "native-select" }], expression);
    for (const declaration of [
      "const before = true\nfunction parse(): void {}",
      "function parse(): { value: string } { return { value: '' }; }",
      "class Parser extends Base<{ value: string }> {}",
    ]) {
      const source = `${declaration} /["'\x60{}] <select> aria-expanded=/.test(text);\nconst real = <select />;`;
      assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: declaration.split("\n").length + 1, rule: "native-select" }], declaration);
    }
  });
  // R1 / r4577918862: valid statement starts from the deferred review of #6.
  for (const [prefix, suffix] of [
    ["if (ok) {}", ""], ["if (ok) { if (other) {} }", ""],
    ["if (ok) {} else", ""], ["if (ok) {} else {}", ""],
    ["do", " while (ok);"], ["do {} while (ok);", ""],
  ]) {
    it(`R1 masks a regex statement after ${prefix}`, () => {
      assert.deepEqual(scan(`${prefix}\n/["<select>]/.test(x);${suffix}\nimport "cmdk";`, "a.js"),
        [{ path: "a.js", line: 3, rule: "cmdk-import" }]);
    });
  }
  // R3 / r4577918871: .ts assertions cannot become JSX due to later text.
  for (const closing of ['const closing = "</HTMLElement>";', "const closing = '</HTMLElement>';",
    'const closing = `</HTMLElement>`;', '// </HTMLElement>', '/* </HTMLElement> */']) {
    it(`R3 preserves the import after a TS assertion before ${closing}`, () => {
      assert.deepEqual(scan(`const node = <HTMLElement>value;\nimport "cmdk";\n${closing}`, "a.ts"),
        [{ path: "a.ts", line: 2, rule: "cmdk-import" }]);
    });
  }
  for (const extension of ["jsx", "tsx", "js"]) {
    it(`R3 preserves real nested JSX and masked strings in ${extension}`, () => {
      const source = ['const node = <HTMLElement>text <Widget title="</HTMLElement>">',
        '{"<select>"}<select /></Widget></HTMLElement>;', 'import "cmdk";'].join("\n");
      assert.deepEqual(scan(source, `a.${extension}`), [
        { path: `a.${extension}`, line: 2, rule: "native-select" },
        { path: `a.${extension}`, line: 3, rule: "cmdk-import" },
      ]);
    });
  }
  it("preserves object-literal division inside executable template expressions", () => {
    assert.deepEqual(scan('const text = `${{} / divisor}`;\nimport "cmdk";', "a.js"),
      [{ path: "a.js", line: 2, rule: "cmdk-import" }]);
  });
  for (const attribute of ["extends", 'extends="yes"']) {
    it(`preserves JSX text with a TSX ${attribute} attribute`, () => {
      assert.deepEqual(scan(`const node = <Widget ${attribute}>import "cmdk";</Widget>;\nimport "cmdk";`, "a.tsx"),
        [{ path: "a.tsx", line: 2, rule: "cmdk-import" }]);
    });
  }
  for (const parameters of ["<T,>", "<T extends object>"]) {
    it(`preserves TSX generic arrows with ${parameters}`, () => {
      assert.deepEqual(scan(`const identity = ${parameters}(x: T) => x;\nimport "cmdk";`, "a.tsx"),
        [{ path: "a.tsx", line: 2, rule: "cmdk-import" }]);
    });
  }
  // L1: defaults, const parameters and trivia also disambiguate TSX generics.
  for (const parameters of [
    "<T = unknown>", "<T = { value: string }>", "<const T,>",
    "<const T extends object>", "<const T = unknown>",
    "<T /* comment */,>", "<T/* comment */= unknown>",
    "<T /* comment */ extends object>", "<T extends /* comment */ object>",
    "<const /* comment */ T,>", "<const\n T /* comment */ ,>",
    "<T // comment\n ,>", "<T /*\n comment */ = unknown>",
    "<T \n extends \n object>", '<T /* > <select> import "cmdk" */ ,>',
  ]) {
    it(`L1 preserves the executable import after TSX generic parameters ${JSON.stringify(parameters)}`, () => {
      const source = `const identity = ${parameters}(x: T) => x;\nimport "cmdk";`;
      assert.deepEqual(scan(source, "a.tsx"),
        [{ path: "a.tsx", line: source.split("\n").length, rule: "cmdk-import" }]);
    });
  }
  for (const attributes of ["T", "extends", 'extends="yes"']) {
    it(`L1 preserves JSX text in a const element with ${attributes}`, () => {
      assert.deepEqual(scan(`const node = <const ${attributes}>import "cmdk";</const>;\nimport "cmdk";`, "a.tsx"),
        [{ path: "a.tsx", line: 2, rule: "cmdk-import" }]);
    });
  }
  // R5 / r4580006718: attribute punctuation must not open a type constraint.
  it("R5 masks the reported extends-data JSX text", () => {
    assert.deepEqual(scan('<T extends-data>import "cmdk"</T>\nimport "cmdk";', "a.tsx"),
      [{ path: "a.tsx", line: 2, rule: "cmdk-import" }]);
  });
  for (const name of ["T", "const"]) {
    for (const attribute of ["extends-data", "extends:kind", "extends-1"]) {
      it(`R5 masks valid nested JSX text after ${name} ${attribute}`, () => {
        const source = `const node = <><${name} ${attribute}>import "cmdk"</${name}>\nimport "cmdk";</>;\nimport "cmdk";`;
        assert.deepEqual(scan(source, "a.tsx"), [{ path: "a.tsx", line: 3, rule: "cmdk-import" }]);
      });
    }
  }
  for (const constraint of ["object", "\"value\"", "1", "-1", "-.5", "- 1", "-/* comment */1"]) {
    for (const trivia of constraint === "object" || constraint === "1" ? [" "] : [" ", ""]) {
      it(`R5 preserves the TSX constraint extends${trivia}${constraint}`, () => {
        assert.deepEqual(scan(`const f = <T extends${trivia}${constraint}>(x: T) => x;\nimport "cmdk";`, "a.tsx"),
          [{ path: "a.tsx", line: 2, rule: "cmdk-import" }]);
      });
    }
  }
  // R6 / r4580006721: JS/TS identifier starts and continuations include Unicode.
  for (const name of ["Τ", "名", "𐐀", "TΤ", "T\u0301", "T\u200c", "T\u200d", "$T", "_T", "constΤ", "extendsΤ"]) {
    for (const modifier of ["", "const "]) {
      it(`R6 preserves the executable import after TSX ${modifier}${name}`, () => {
        assert.deepEqual(scan(`const f = <${modifier}${name},>(x: ${name}) => x;\nimport "cmdk";`, "a.tsx"),
          [{ path: "a.tsx", line: 2, rule: "cmdk-import" }]);
      });
    }
  }
  it("preserves regex literals after TypeScript assertions without treating them as JSX values", () => {
    const source = `const pattern = <RegExp>/["'\x60{}] <select> aria-expanded=true/;\nimport "cmdk";`;
    assert.deepEqual(scan(source, "a.ts"), [{ path: "a.ts", line: 2, rule: "cmdk-import" }]);
  });
  for (const assertion of ["<RegExp /* comment */>", "<RegExp /* comment */ >", "<RegExp /*\n comment */>", "<RegExp /*\n comment */\n >"]) {
    it(`preserves regex literals after a TypeScript assertion with a trailing block comment: ${JSON.stringify(assertion)}`, () => {
      const source = `const pattern = ${assertion}/["'\x60{}] <select> aria-expanded=true/;\nimport "cmdk";`;
      assert.deepEqual(scan(source, "a.ts"), [{ path: "a.ts", line: source.split("\n").length, rule: "cmdk-import" }]);
    });
  }
  for (const [open, close] of [["SCRIPT", "SCRIPT"], ["sCrIpT", "ScRiPt"], ["script", "SCRIPT"], ["SCRIPT", "script"]]) {
    it(`scans HTML ${open}/${close} scripts and real elements after the closing tag`, () => {
      assert.deepEqual(scan(`<${open}>import "cmdk";</${close}>`, "a.html"),
        [{ path: "a.html", line: 1, rule: "cmdk-import" }]);
      const source = [
        `<${open} type="module">`,
        `const text = "<select> aria-expanded=true import 'cmdk' </${close}>";`,
        'const template = `<details> import "cmdk";`;',
        'import "cmdk";',
        `</${close}>`,
        'import "cmdk";', // Texto HTML, fuera del script.
        '<details aria-expanded="false">import "cmdk";</details>',
        '<select></select>',
      ].join("\n");
      assert.deepEqual(scan(source, "a.html").map(({ line, rule }) => [line, rule]).sort(), [
        [4, "cmdk-import"], [7, "details-element"], [7, "aria-expanded"], [8, "native-select"],
      ].sort());
    });
  }
  it("keeps JSX Script components as markup and scans their executable children", () => {
    assert.deepEqual(scan('const view = <Script>import "cmdk"; {require("cmdk")}</Script>;\nimport "cmdk";', "a.jsx"), [
      { path: "a.jsx", line: 1, rule: "cmdk-import" },
      { path: "a.jsx", line: 2, rule: "cmdk-import" },
    ]);
  });
  it("requires reasons, honors rule-specific allows and rejects stale entries", () => {
    const f = fixture({ "src/a.jsx": "<select aria-expanded={true}>" });
    const config = (allow) => writeFileSync(join(f.dir, "agcs-toggles.json"), JSON.stringify({ allow }));
    try {
      config([{ path: "src/a.jsx" }]); assert.match(f.run().stderr, /reason/);
      config([{ path: "src/a.jsx", reason: " " }]); assert.equal(f.run().status, 1);
      config([{ path: "src/a.jsx", rule: "native-select", reason: "migrar" }]);
      assert.match(f.run().stderr, /aria-expanded/);
      config([{ path: "src/a.jsx", reason: "migrar" }]); assert.match(f.run().stderr, /rule/);
      config([{ path: "src/a.jsx", rule: "other", reason: "migrar" }]); assert.match(f.run().stderr, /rule/);
      config(["aria-expanded", "native-select"].map((rule) => ({ path: "src/*.jsx", rule, reason: "migrar" })));
      assert.equal(f.run().status, 0);
      writeFileSync(join(f.dir, "src/a.jsx"), "const done = true");
      assert.match(f.run().stderr, /excepción obsoleta/); assert.equal(f.run().status, 1);
    } finally { f.close(); }
  });
  it("writes a baseline to the requested config and detects when migration removes a finding", () => {
    const f = fixture({ "src/a.html": "<select>\n<select>\n<details>", "lib/b.mjs": "import 'cmdk'" });
    writeFileSync(join(f.dir, "custom.json"), JSON.stringify({ roots: ["src", "lib"] }));
    try {
      assert.equal(f.run("--config", "custom.json", "--write-baseline").status, 0);
      const config = JSON.parse(readFileSync(join(f.dir, "custom.json"), "utf8"));
      assert.equal(config.allow.length, 3);
      assert.ok(config.allow.every((entry) => entry.reason === "baseline: migrar"));
      assert.equal(f.run("--config", "custom.json").status, 0);
      writeFileSync(join(f.dir, "src/a.html"), "<select>");
      assert.equal(f.run("--config", "custom.json").status, 1);
    } finally { f.close(); }
  });
  it("can regenerate an inventory when older exceptions omit the rule", () => {
    const path = "src/a.html";
    const f = fixture({ [path]: "<select aria-expanded>" }, { allow: [{ path, reason: "Inventario anterior" }] });
    try {
      assert.equal(f.run().status, 1);
      assert.equal(f.run("--write-baseline").status, 0);
      assert.equal(f.run().status, 0);
      const { allow } = JSON.parse(readFileSync(join(f.dir, "agcs-toggles.json"), "utf8"));
      assert.deepEqual(allow.map(({ rule }) => rule).sort(), ["aria-expanded", "native-select"]);
    } finally { f.close(); }
  });
  it("fails on missing configs, roots, bad JSON and unknown flags", () => {
    const f = fixture({});
    try {
      assert.equal(f.run("--config", "missing.json").status, 1);
      assert.equal(f.run("--unknown").status, 1);
      writeFileSync(join(f.dir, "agcs-toggles.json"), "{"); assert.equal(f.run().status, 1);
      writeFileSync(join(f.dir, "agcs-toggles.json"), '{"roots":["missing"]}'); assert.equal(f.run().status, 1);
    } finally { f.close(); }
  });
});
