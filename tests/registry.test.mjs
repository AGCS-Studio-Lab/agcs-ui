// El registro de shadcn (registry.json → public/r/) está al día y cubre toda
// la librería: cada archivo de ui/ en un ítem, cada componente con su CSS y
// "use client" donde hay React con estado.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "../tools/build-registry.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
const listed = new Map(registry.items.flatMap((item) => item.files.map((file) => [file.path, item])));

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(join(root, path)).isDirectory() ? walk(path) : [path];
  });
}

describe("registro @agcs", () => {
  it("public/r/ está al día con registry.json y los archivos", () => {
    const out = build();
    const stale = [...out].filter(([path, text]) => !existsSync(join(root, path)) || readFileSync(join(root, path), "utf8") !== text)
      .map(([path]) => path);
    assert.deepEqual(stale, [], "corre `npm run registry`");
    const extra = readdirSync(join(root, "public/r")).map((name) => `public/r/${name}`).filter((path) => !out.has(path));
    assert.deepEqual(extra, [], "sobran archivos en public/r/");
  });

  it("cada archivo de ui/ está en un ítem", () => {
    const missing = walk("ui").filter((path) => !listed.has(path));
    assert.deepEqual(missing, []);
  });

  it("nombres únicos, en minúscula, con título y descripción", () => {
    const names = registry.items.map((item) => item.name);
    assert.equal(new Set(names).size, names.length);
    for (const item of registry.items) {
      assert.match(item.name, /^[a-z][a-z0-9-]*$/, item.name);
      assert.ok(item.title && item.description, item.name);
      assert.ok(item.files?.length, `${item.name} sin archivos`);
    }
  });

  it("cada componente JSX de ui/ trae su CSS o usa solo clases de otro ítem", () => {
    for (const item of registry.items) {
      const jsx = item.files.filter((file) => /^ui\/[^/]+\.jsx$/.test(file.path));
      if (!jsx.length) continue;
      const source = jsx.map((file) => readFileSync(join(root, file.path), "utf8")).join("\n");
      if (!/className=\{?["'`(]?[^}]*agcs-/.test(source)) continue;
      const hasCss = item.files.some((file) => file.path.endsWith(".css")) || (item.registryDependencies ?? []).length > 0
        || /from "\.\/[\w-]+(?:\.jsx)?"/.test(source) || /@\/lib\/utils/.test(source);
      assert.ok(hasCss, `${item.name} usa clases agcs- sin CSS propio ni dependencia`);
    }
  });

  it("todo JSX con Base UI o estado empieza con \"use client\"", () => {
    for (const path of walk("ui").filter((file) => file.endsWith(".jsx"))) {
      const source = readFileSync(join(root, path), "utf8");
      if (!/@base-ui\/react|\buse(?:State|Effect|Ref|Context|Id|LayoutEffect|Reducer|SyncExternalStore)\b/.test(source)) continue;
      assert.match(source, /^"use client";\n/, `${path} sin "use client"`);
    }
  });

  it("las excepciones a las reglas llevan su motivo", () => {
    for (const item of registry.items.filter((entry) => entry.meta?.exception)) {
      assert.match(item.meta.exception, /\S.{10,}/, item.name);
    }
  });
});
