# AGCS · Apps

Repo `agcs-ui` · en Claude Design: **AGCS · Apps**.


La capa de interfaz de las apps de AGCS | Studio + Lab |: los tokens, las
reglas y los primitivos de marca que usan `agcs-management-system`,
`agcs-dris-system` y las apps que vengan.

La marca vive en [`agcs-design-system`](https://github.com/AGCS-Studio-Lab/agcs-design-system)
(en Claude Design: **AGCS · Decks y documentos**) y manda sobre este repo. Ese repo está hecho para decks y documentos, con
tokens a 4K y herramientas de export. Este agrega lo que una pantalla necesita
y un deck no: grises, estados con su texto, colores de series, personalización
y reglas de UX. Donde algo de aquí choque con la marca, se corrige aquí.

## Qué hay

| Ruta | Qué es |
|---|---|
| `tokens/colors.css` | Los colores: primitivos `--agcs-*` y roles (`--surface`, `--ink`, `--state-*`, `--series-*`) para modo claro y oscuro. |
| `tokens/shadcn.css` | Lleva los roles de shadcn/ui a los de AGCS. Radio 0, botón principal en negro. |
| `tokens/tailwind-v4.css` | `@theme` para Tailwind v4 (management). |
| `tokens/tailwind-v3.cjs` | Preset para Tailwind v3 (DRIS). |
| `tokens/fonts.css` | Carga las caras de la marca desde `fonts/` (N27, IBM Plex Mono, Crimson Pro SemiBold Italic). Sin CDN. |
| `tokens/grid.css` | El grid de construcción para apps: 16px, 1px, clase `.agcs-grid`. |
| `tokens/spacing.css` | La escala de espaciado (4 a 96 px, en rem) y los roles `--space-page`, `--space-section`, `--space-group` y `--space-related`. Ver `docs/espaciado.md`. |
| `src/palette.js` | La misma paleta en JavaScript, para gráficos. |
| `src/series.js` | Colores de series, asignación por entidad y revisión de lo que elige el usuario. |
| `src/grid-chart.js` | Geometría de un gráfico de barras alineado con el grid. |
| `src/color-math.js` | Distancia entre colores, simulación de daltonismo, contraste WCAG y APCA. |
| `tools/check-palette.mjs` | Prueba toda la paleta. Ningún color cambia sin pasarla. |
| `tools/check-motion.mjs` | Marca hover, transición y duración hechos a mano fuera de los componentes. Cada app lo copia para su CI. |
| `tools/check-spacing.mjs` | Marca padding, margin y gap fuera de la escala y los valores arbitrarios. Va junto a `check-motion.mjs`. |
| `tests/` | Pruebas de cada componente de `ui/` con React 18 y 19, de las reglas de su CSS (`ui-css-rules.test.mjs`), del registro y del catálogo, del tema BPMN (`ui/bpmn/`) y de los checkers (`npm test`). |
| `.github/workflows/pruebas.yml` | Corre `npm test` y `npm run check` en cada PR a `main` y en cada push a `main`. |
| `registry.json` | El registro `@agcs` para el CLI de shadcn: un ítem por componente, con sus archivos. |
| `public/r/` | El registro armado: un JSON por ítem con los archivos adentro. Lo genera `npm run registry`; no se edita a mano. |
| `tools/build-registry.mjs` | Arma `public/r/` y `ui/index.css` desde `registry.json`, con las dependencias que lee de los imports. |
| `catalog/` | El catálogo: una muestra viva por componente, en claro y oscuro. `npm run catalog` lo arma en `catalog/dist/index.html`. |
| `docs/libreria.md` | Cómo instalar la librería en una app, lo que no está y qué usar en su lugar, y cómo sumar un componente. |
| `blocks/` | Las pantallas base: marco de la app, dashboard, lista, detalle, formulario, ajustes, acceso y estados, armadas solo con `ui/`. Se instalan una por una (`@agcs/list`) y se copian a las rutas. |
| `docs/pantallas.md` | Qué resuelve cada pantalla base, cómo se instala y cambia, y las piezas de maquetación (`ui/page.jsx`, `ui/stat.jsx`, `ui/filter-chips.jsx`, `ui/description-list.jsx`). |
| `docs/color.md` | Las reglas de color y las decisiones del 24 de septiembre de 2026. |
| `docs/grid.md` | Dónde va el grid en una app y las condiciones para ponerlo detrás de un gráfico. |
| `ux-rules.md` | Reglas de UX y accesibilidad para apps. |
| `SKILL.md` | Instrucciones para agentes: reglas duras y archivos clave. |
| `preview/` | Tarjetas del panel del design system en Claude Design. |
| `fonts/` | Las cinco caras que usan las apps, copiadas de agcs-design-system. |
| `ui/` | La librería de componentes: el catálogo de shadcn/ui con la marca, sobre Base UI y CSS plano, más los primitivos de marca: chevron, footer, stamp de Lab, ícono, el menú y disclosure (`disclosure.jsx` con `disclosure.css`), Select (`select.jsx` con `select.css`), el campo de fecha (`date-field.jsx` con `date-field.css`), el interruptor (`switch.jsx` con `switch.css`), el selector de vista (`segmented.css`), la fila o tarjeta que abre algo (`open.css`), los botones (`button.css`), los enlaces (`link.css`) y el tema BPMN (`bpmn/`). |
| `reference/paleta-dashboards.html` | La página con la que se decidió la paleta: dashboard de muestra, simulación de daltonismo y pruebas. Se abre en el navegador. |
| `reference/grid-apps.html` | La página con la que se decidió el grid: los cuatro lugares, tres densidades y el gráfico alineado. |
| `reference/menu-disclosure.html` | La página con la que se decidió el menú y el disclosure: cuándo es cada uno, sus estados y el móvil. |
| `reference/links.html` | La página con la que se decidieron los enlaces en tinta: cómo eran, sus estados en claro y oscuro, el contraste y la regla del lime. |
| `ui/bpmn/` | Tema de AGCS para bpmn-js 18.31.1: `agcs-bpmn.css` viste el lienzo, la paleta, el context pad y el menú; `agcs-bpmn.js` dibuja con los roles, deja las esquinas rectas y pinta el único lime. |
| `reference/bpmn.html` | Todos los elementos BPMN en estado normal, seleccionado y error, y el proceso «Apertura de cuenta digital», en claro y oscuro. Se sirve por HTTP. |
| `docs/bpmn.md` | Cómo copiar el tema BPMN a una app, cómo marcar el lime y el error, y qué no se cambia. |
| `docs/capturas/` | Capturas del menú y el disclosure con React 19 y 18, y de los enlaces antes del cambio (`links/antes/`). |

## Cómo se usa

En una app con Next y Tailwind v4 (management), en el CSS global:

```css
@import "tailwindcss";
@import "../agcs-ui/tokens/colors.css";
@import "../agcs-ui/tokens/shadcn.css";
@import "../agcs-ui/tokens/tailwind-v4.css";
@import "../agcs-ui/tokens/grid.css";
```

En una app con Tailwind v3 (DRIS), en `tailwind.config.js`:

```js
presets: [require("./agcs-ui/tokens/tailwind-v3.cjs")],
```

y `tokens/colors.css`, `tokens/shadcn.css` y `tokens/grid.css` en el CSS de entrada.

Los componentes se instalan con el CLI de shadcn desde el registro `@agcs`:
`npx shadcn add @agcs/button`, o `@agcs/all` para todo. Cada app recibe los
archivos en `src/agcs-ui/` y los importa desde ahí. Todo lo que trae se puede
usar: lo que va contra las reglas no está. Cómo configurarlo, qué usar en
lugar de lo que no está y cómo sumar un componente:
[`docs/libreria.md`](docs/libreria.md).

## Menú y disclosure

`ui/disclosure.jsx` reúne los toggles de contenido y navegación de las apps.
Cada app lo copia con `ui/disclosure.css`, sin editarlo, y no arma toggles propios. Es React sin
dependencias y sirve en React 18 y 19 (DRIs y management usan 19). Los tipos van en
JSDoc: management los lee con `allowJs` y DRIS revisa el archivo con `checkJs`.
El CSS es plano y usa los roles de `tokens/colors.css`, así que no depende de
la versión de Tailwind ni de que Tailwind escanee `agcs-ui/`.

### Cuándo es cada uno

- **Menú anclado** (`Menu`). Se abre sobre la pantalla, pegado a su botón.
  Lleva solo enlaces y acciones de cuenta: el menú de cuenta y workspace del
  lateral y el menú de la barra en móvil. Nunca lleva contenido, formularios,
  ayuda ni el detalle de un registro, porque management no permite popups para
  contenido (AGENTS.md, 11 de septiembre de 2026).
- **Disclosure** (`Disclosure`). Se abre dentro de la página y empuja hacia
  abajo lo que sigue. Sirve para todo lo demás: los grupos del menú lateral,
  las secciones de una página, el detalle de un registro y los filtros. Una
  lista dentro de un menú, como «Cambiar workspace», también es un disclosure.

### Comportamiento

| | Menú | Disclosure |
|---|---|---|
| Cierra | Su botón, clic afuera, Escape, salir con Tab o elegir una opción | Solo su botón |
| Foco | Con Escape o al elegir una opción, vuelve al botón | Se queda en el botón |
| Accesibilidad | `aria-expanded` y `aria-controls` en el botón; las opciones se recorren con Tab | `aria-expanded` y `aria-controls`; el panel cerrado lleva `hidden` |

Los dos miden 44 px de alto y llevan el chevron a 16 px del borde y a 12 px del
texto. Radio 0 y sombra 0. El foco es un contorno de 2 px en tinta. El chevron
gira en 160 ms y, con `prefers-reduced-motion`, cambia sin girar. El componente
no usa lime: el lime del grupo lo pone la app.

El disclosure no se cierra con clic afuera ni con Escape: es contenido de la
página y cerrarlo solo haría perder lo que la persona leía o escribía.

### Variantes del botón

| `variant` | Qué es | Dónde |
|---|---|---|
| `row` | Ancho completo, con una línea fina abajo. Es la del disclosure. | Secciones de una página, listas dentro de un menú |
| `field` | Ancho completo, con borde. Es la del menú. | Menú de cuenta y workspace |
| `inline` | Texto y chevron, del ancho del texto | Botón «Menú» de la barra móvil |
| `icon` | Solo el chevron, 44 × 44. Necesita `aria-label`. | Grupos del lateral donde el título es un enlace |

### Cómo se usa

En el CSS global, después de los tokens:

```css
@import "../agcs-ui/ui/disclosure.css";
```

```jsx
import {
  Disclosure, DisclosureTrigger, DisclosurePanel,
  Menu, MenuTrigger, MenuPanel, MenuItem, MenuLabel, MenuSeparator,
} from "@/agcs-ui/ui/disclosure"; // en DRIS: "@agcs-ui/ui/disclosure"

// Menú de cuenta al pie del lateral: abre hacia arriba, del ancho del botón.
<Menu placement="top" align="stretch">
  <MenuTrigger>{workspaceName}</MenuTrigger>
  <MenuPanel aria-label="Cuenta">
    <Disclosure>
      <DisclosureTrigger>Cambiar workspace</DisclosureTrigger>
      <DisclosurePanel>
        {clients.map((c) => (
          <MenuItem key={c.id} aria-current={c.id === activeId ? "true" : undefined} onSelect={() => switchTo(c.id)}>
            {c.nombre}
          </MenuItem>
        ))}
      </DisclosurePanel>
    </Disclosure>
    <MenuSeparator />
    <MenuItem as={Link} href="/legal/terminos">Términos</MenuItem>
    <MenuItem onSelect={signOut}>Cerrar sesión</MenuItem>
  </MenuPanel>
</Menu>

// Menú de la barra móvil: el panel toma el ancho de la barra, que va con position: relative.
<Menu anchor="parent">
  <MenuTrigger variant="inline">Menú</MenuTrigger>
  <MenuPanel aria-label="Navegación principal móvil">
    <MenuLabel>Forward System</MenuLabel>
    <MenuItem as={Link} href="/monitor">Monitor</MenuItem>
  </MenuPanel>
</Menu>

// Sección en el flujo de la página.
<Disclosure>
  <DisclosureTrigger>Añadir persona</DisclosureTrigger>
  <DisclosurePanel>{/* campos */}</DisclosurePanel>
</Disclosure>
```

- `Menu` y `Disclosure` aceptan `open` y `onOpenChange` para controlarlos
  desde afuera, o `defaultOpen`. Para cerrar el menú al cambiar de ruta,
  contrólalo o dale a `Menu` un `key` con la ruta.
- `Menu`: `placement` es `bottom` (por defecto) o `top`; `align` es `start`,
  `end` o `stretch`; `anchor="parent"` posiciona el panel contra el elemento
  posicionado más cercano de la app.
- `MenuItem` es un botón; con `as` puede ser un enlace o el `Link` de Next o
  de react-router. Al elegirlo cierra el menú, salvo que `onSelect` llame a
  `event.preventDefault()`. Con `aria-current` lleva una franja de tinta.

### Antes de cambiarlo

```bash
npm install
npm test
```

Las pruebas corren cada caso con React 19 y con React 18, y revisan las reglas
duras en el CSS: radio 0, sombra 0, 44 px, colores por rol y movimiento
reducido.

## Select

Usa `Select` para todos los campos de elección: siempre permite escribir y
filtrar sin distinguir mayúsculas ni acentos. Sustituye los `<select>` nativos,
Radix Select/Popover/Combobox y los dropdowns propios de las apps. La lista es
parte del campo y, junto con `Menu`, es el único popup anclado permitido.

Copia `ui/select.jsx`, `ui/select.css` y `ui/disclosure.jsx` a la carpeta
vendorizada de la app. Copia `tools/check-toggles.mjs` a `tools/` para CI.
Conserva la ruta relativa entre los dos JSX. Añade a cada copia la cabecera
con el SHA que estás copiando (en CSS, usa comentario `/* … */`; en el checker,
colócala después del shebang):

```js
// Copiado de AGCS-Studio-Lab/agcs-ui@<sha> (ui/select.jsx). No editar aquí: el cambio va en agcs-ui.
```

Importa `select.css` después de `tokens/colors.css`. `ToggleIcon` viene de
`disclosure.jsx`; el CSS de Select incluye su aspecto. El modo oscuro hereda
los roles del contenedor con `data-mode="dark"`, también al abrir la lista.
No necesita `darkMode` ni un portal.

```jsx
import { Select } from "@/agcs-ui/ui/select"; // DRIs: "@agcs-ui/ui/select"

<label htmlFor="area">Área</label>
<Select id="area" name="area" value={area} onChange={(value, option) => setArea(value)}
  options={[{ value: "ops", label: "Operaciones", hint: "Equipo regional" }]}
  placeholder="Seleccionar" emptyLabel="Sin área" required />
```

- Usa `value` y `onChange(value, option)` para controlarlo, o `defaultValue`
  para dejar el estado al campo. Los valores se normalizan a string.
  `emptyLabel` añade la opción de limpiar: devuelve `""` y `option=null`.
  `name` genera un input oculto para `FormData`; disabled no se envía.
- Cada opción lleva `value`, `label` de texto y, si hace falta, `disabled` y
  `hint`. Para migrar `SearchSelect`, convierte `description` en `hint`.
  No hay grupos.
- `multiple` elige varias opciones (Participantes de un Proyecto en DRIs,
  #957): `value` es una lista y `onChange(values, options)` llega en cada
  marca, en el orden de la lista. La lista queda abierta para marcar la
  siguiente, y una búsqueda escrita se limpia después de marcar. Cada opción
  lleva una casilla de 16 px que, marcada, va en tinta. El campo resume lo
  elegido en el orden de la lista («Ana, Beto y 2 más»); `summary(chosen, values)`
  cambia ese texto. `name` envía un input oculto por valor. Sin `emptyLabel`
  ni `freeText`. Guardar al marcar o con un botón lo decide la app.
- `onCreate(text)` ofrece `Crear «texto»` cuando no existe esa etiqueta;
  `createLabel(text)` cambia el texto. La app guarda la entidad y actualiza
  `options` y `value`. Para CTG, convierte `{id,name}` a `{value:id,label:name}`;
  al crear conserva `{id:null,name:text}` en la app y añade una opción temporal
  para mostrarlo. Al limpiar, adapta `""` a `null` si tu modelo lo necesita.
- `freeText` guarda cada edición con `onChange(text, null)` y conserva el
  texto al salir; también permite elegir una sugerencia. Sirve para nombres
  de organización que aún no están en la lista.
- `id`, `required`, los atributos `aria-*` y el ref llegan al input. El ref
  ahora es `HTMLInputElement`: cambia los tipos de los antiguos refs a botón.
  Usa `onOpenChange` para observar la lista y `className` para el contenedor.
  La app conserva sus acciones de invitar personas y sus efectos al elegir.

Flechas abren y recorren las opciones habilitadas; Inicio/Fin van a los
extremos. Enter elige. Escape, Tab y clic afuera cierran sin elegir y
restauran la etiqueta seleccionada; con `freeText`, conservan el texto.
El foco se queda en el input. Con Popover API, la lista usa la capa superior
sin salir del subárbol del diálogo: evita recortes y transformaciones,
se ajusta al scroll y gira hacia arriba si cabe mejor. Sin esa API usa
posición absoluta y z-index 50; los recortes de ancestros afectan al fallback.

### Checker de toggles

Ejecuta `node tools/check-toggles.mjs` en CI. Escanea `src` por defecto y detecta
`aria-expanded`, `<details>`, `<select>`, imports de toggles Radix/shadcn,
`cmdk` y chevrons de Lucide. Cada hallazgo indica archivo, línea, regla y
cómo migrarlo. Ignora dependencias, la carpeta `agcs-ui` y tests/specs.
Para otra ubicación vendorizada, añádela a `ignore`. En `roots` puedes listar
directorios y archivos individuales, como `index.html`.

```json
{
  "roots": ["src", "index.html"],
  "ignore": ["src/vendor/agcs/**"],
  "allow": [
    {"path": "src/legacy.jsx", "rule": "native-select", "reason": "Migrar el formulario de alta"}
  ]
}
```

El archivo por defecto es `agcs-toggles.json`. Puedes elegirlo con
`--config ruta.json`. Los globs admiten `*`, `**`, `?` y `{a,b}`. Cada
excepción exige `path`, una sola `rule` válida y un `reason` no vacío.
Al actualizar una copia anterior, desglosa las excepciones generales por regla.
Si una excepción deja de coincidir, elimina su entrada al migrar.
`--write-baseline` reemplaza `allow` por los hallazgos actuales con motivo
`baseline: migrar`; revísalos antes de incorporarlos. El checker es estático:
no sustituye la revisión de wrappers ni de imports construidos dinámicamente.
El [mapa de migración](docs/select-migration.md) enumera cada uso de los
checkouts de DRIs y Forward y las adaptaciones que conserva cada app.

### Checker de movimiento

El hover, la transición y la duración viven en los componentes de agcs-ui
(`Button`, `.agcs-open`, `.agcs-link`, `Switch`, el selector segmentado) y en
los pocos componentes únicos de cada app. Copia `tools/check-motion.mjs` a
`tools/` y ejecútalo en CI con `node tools/check-motion.mjs`. Revisa las
clases de Tailwind en cadenas, plantillas y `class` de HTML, fuera de
comentarios, regex y texto JSX, con tres reglas:

| Regla | Marca |
|---|---|
| `hover-class` | Cualquier clase con la variante `hover:`, `group-hover:` o `peer-hover:`. |
| `transition-class` | `transition`, `transition-*` y `[transition:…]`. |
| `duration-class` | `duration-*`, `ease-*`, `delay-*` y sus formas arbitrarias. |

```json
{
  "roots": ["src", "index.html"],
  "components": ["src/components/ui/button.jsx", "src/components/shell/NavItem.jsx"],
  "allow": [
    {"path": "src/pages/Ajustes.jsx", "rule": "hover-class", "max": 3, "reason": "Migrar en 1b"}
  ]
}
```

- `components` lista los archivos de los componentes únicos: ahí el
  movimiento está permitido.
- Cada excepción de `allow` lleva `path`, una `rule`, `max` y `reason`. `max`
  es el número de usos que quedan en ese archivo: uno más hace fallar CI, y uno
  menos también, para que bajes `max` al migrar. Con cero usos, borra la entrada.
- `--write-baseline` escribe `allow` con el conteo actual por archivo y regla.
- Una palabra suelta en una cadena («transition», «ease-out») no cuenta: suele
  ser texto o un valor de CSS. Los estilos en línea (`style={{ transition }}`)
  y los archivos `.css` quedan fuera; se revisan en el PR.

### Checker de espaciado

El espacio sale de la escala de `tokens/spacing.css`: en Tailwind, los pasos
0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20 y 24 y los roles `px-page`, `py-section`,
`gap-group` y `gap-related` (detalle en `docs/espaciado.md`). Copia
`tools/check-spacing.mjs` junto a `tools/check-motion.mjs`, cuyo lector de
clases usa, y ejecútalo en CI con `node tools/check-spacing.mjs`. Revisa
padding, margin, gap y space con dos reglas:

| Regla | Marca |
|---|---|
| `spacing-step` | Un paso fuera de la escala: `p-5`, `gap-2.5`, `mt-7`. |
| `spacing-arbitrary` | Un valor arbitrario: `p-[13px]`, `gap-(--otro)`. `p-[var(--space-4)]` sí vale. |

La config va en `agcs-spacing.json`, con la misma forma que
`agcs-motion.json` (`roots`, `ignore`, `components`, `allow` y
`--write-baseline`). Una clase suelta en una cadena («p-4») solo cuenta en un
contexto de clases: `className`, `class`, `cn`, `clsx`, `cva`.

## Fecha

Usa `DateField` para todas las fechas. Se escribe dd/mm/aaaa o se elige en el
calendario: en español, semana desde el lunes, día elegido en tinta y hoy con
borde de tinta. El nombre del mes abre la vista de meses y las flechas cambian
de mes o de año; abajo, «Borrar» y «Hoy». Nunca `<input type="date">` ni el
calendario del navegador. Copia `ui/date-field.jsx` y `ui/date-field.css`;
importa el CSS después de `tokens/colors.css`.

```jsx
import { DateField } from "@/agcs-ui/ui/date-field"; // DRIs: "@agcs-ui/ui/date-field"

<DateField id="plazo" name="plazo" value={plazo} onChange={setPlazo} min="2026-01-01" required />
```

- El valor es `aaaa-mm-dd`, como el input nativo: `value` y `onChange(value)`, o
  `defaultValue` con `name` para un formulario. Una fecha incompleta o que no
  existe vale `""` y deja el campo inválido con su mensaje.
- `min` y `max` deshabilitan los días de fuera y avisan si se escriben.
- El calendario abre en la capa superior, como la lista de Select. Teclado: las
  flechas mueven el día, Re Pág y Av Pág el mes (con Mayús, el año), Inicio y
  Fin la semana, Escape cierra y devuelve el foco al campo. Alt + flecha abajo
  abre desde el campo.
- El ref llega al campo de texto. `className` va en el contenedor e
  `inputClassName` en el campo.

## Interruptor y selector de vista

Un ajuste que se activa o desactiva usa `Switch`: pista de 52 × 28 px con borde
de tinta y un cuadrado de 20 px. Activado, la pista va en tinta y el cuadrado a
la derecha. Sin lime. Lleva escrito su estado, «Activado» o «Desactivado», y el
cuadrado se mueve en 160 ms. Copia `ui/switch.jsx` y `ui/switch.css`.

```jsx
import { Switch } from "@/agcs-ui/ui/switch"; // DRIs: "@agcs-ui/ui/switch"

<Switch checked={semanal} onChange={setSemanal} aria-label="Correo semanal de Pulse" />
```

- Es controlado: `checked` y `onChange(next)`. El nombre va en `aria-label` o
  `aria-labelledby`; el texto del estado está oculto para el lector de
  pantalla, que ya lee `aria-checked`.
- `disabled` lo deja a 0.4. `pending` lo deja sin responder mientras se guarda
  el cambio anterior. `onLabel` y `offLabel` cambian los textos.

Para elegir una vista entre dos y cinco usa el selector de vista de
`ui/segmented.css`. La opción elegida va en tinta con texto en superficie; en
hover, las otras toman fondo gris 100 (`--grid`). Mide 44 px de alto y el
cambio dura 160 ms. Marca la elegida con `aria-selected="true"` (pestañas),
`aria-pressed="true"` (botones) o `aria-current="page"` (enlaces que cambian la
ruta).

```html
<div class="agcs-segmented" role="tablist" aria-label="Vista">
  <button class="agcs-segmented__option" role="tab" aria-selected="true">Labs</button>
  <button class="agcs-segmented__option" role="tab" aria-selected="false">Arquetipos</button>
</div>
```

## Botones

Una acción es un botón, no un enlace. Las clases están en `ui/button.css`:

| Clase | Para qué |
|---|---|
| `.agcs-button` | Secundario: superficie, texto en tinta y borde de campo. Reintentar, Cancelar, Editar, Cambiar. |
| `.agcs-button--primary` | Principal, en tinta con texto en superficie. Uno por grupo. Solo en lime como acción de un estado vacío, dentro de `Empty` (`ui/empty.css`). |
| `.agcs-button--icon` | Botón de ícono de 44 × 44. Anterior, Siguiente, y Editar o Quitar en una fila que se repite. |
| `.agcs-button--ghost` | Sin borde, para un ícono dentro de una fila. |

```html
<button class="agcs-button agcs-button--primary" type="submit">Guardar</button>
<button class="agcs-button" type="button">Cancelar</button>
<button class="agcs-button agcs-button--icon" type="button" aria-label="Página siguiente" data-tip="Página siguiente">›</button>
<a class="agcs-button" href="/labs">← Incubation Labs</a>
```

- Todos miden 44 px de alto; no hay tamaño chico.
- Hover: opacidad 0.7 en 160 ms, solo con puntero fino. Deshabilitado
  (`disabled` o `aria-disabled="true"`): 0.4.
- El botón de ícono lleva `aria-label`. Con `data-tip` (el mismo texto) muestra
  un tooltip en hover y con el foco; `data-tip-align="start"` o `"end"` lo
  alinea al borde cuando el botón está en un extremo.
- Volver lleva la flecha y el nombre corto del destino, porque una flecha sola
  no dice a dónde vuelve. Puede ser un `<a>` con la clase: navega como enlace y
  se ve como botón.

## Fila o tarjeta que abre algo

Una fila de lista o una tarjeta que lleva a otra página lleva `.agcs-open` de
`ui/open.css` en el `<a>`, el Link del router o el `<button>` que la ocupa
entera. En hover y con el foco se invierte entera, como el ítem del menú
lateral: fondo de tinta y texto en superficie (en modo oscuro, fondo Paper y
texto Carbon). El chevron queda quieto a la derecha.

```jsx
<Link to={url} className="agcs-open grid gap-2 px-2 py-3">…</Link>
```

- La inversión cambia los roles dentro del elemento: lo que use `text-ink-2`,
  `border-rule`, `--chart-rest` o un enlace se lee sobre el fondo nuevo sin
  clases extra. Lo que use un gris fijo (`gray-*`) no cambia, así que adentro
  van roles.
- Los estados (On-track, En riesgo) y el lime conservan su color.
- Es instantánea, como el menú: si el fondo se animara, el texto cambiaría antes
  y quedaría un momento sin contraste.
- Deja padding dentro para que el texto no toque el borde invertido. En una
  lista sin padding lateral, `-mx-2 px-2` mantiene el texto alineado.

## Enlaces

Un enlace va en tinta y siempre subrayado. En hover y con el foco usa el lime
de AGCS: en modo claro, una banda lime detrás de la línea del texto con el
texto en negro; en modo oscuro, el texto y el subrayado en lime. La banda entra
en 160 ms. El foco suma el outline de 2 px. Nunca es azul. Las
reglas y el contraste están en `docs/color.md` §4.

Solo un texto que lleva a otra página u objeto es un enlace. Una acción
(Reintentar, Cancelar, Editar) es un botón, y Volver, Anterior y Siguiente son
botones de ícono (`ux-rules.md` §6).

Cada app copia `ui/link.css` sin editarlo y lo importa en el CSS global,
después de los tokens:

```css
@import "../agcs-ui/ui/link.css";
```

La clase `agcs-link` va en el `<a>` o en el `Link` de Next o de react-router.
Reemplaza a `text-link underline` y a
`hover:opacity-70`: no se combina con ellos ni con utilidades de color. El
tamaño, el peso y el espaciado sí van con las utilidades de la app: `link.css`
no los toca.

```jsx
<Link href="/login" className="agcs-link">Iniciar sesión</Link>
<a className="agcs-link inline-flex min-h-11 items-center" href={url}>Abrir fuente</a>
```

- La banda pinta la línea del texto, no la caja: un enlace de 44 px de alto
  no se vuelve un bloque, y un enlace que corta línea lleva una banda por línea.
  Eso vale para un enlace en línea o `inline-flex`. En un elemento de bloque o
  `flex` la banda cruza todo su ancho: el diseño de bloque va en un contenedor
  y el enlace adentro.
- El hover solo aparece con mouse o trackpad (`hover: hover`); en pantallas
  táctiles no se queda pegado después del toque.
- El rol `--text-link` (la clase `text-link` de los presets de Tailwind) ya es
  tinta, así que un enlace que todavía no usa `agcs-link` no sale azul, pero
  tampoco tiene el hover lime.

## Antes de cambiar un color

```bash
node tools/check-palette.mjs
```

Revisa también el grid. Si algo falla, el cambio no entra.

## Estado

- **v0.1 (24 sep 2026):** color. Grises, lime uno por grupo, estados con ámbar
  y rojo de fondo, texto con color, siete series, personalización de países y
  áreas, tema Alto contraste guardado.
- **v0.2 (24 sep 2026):** grid. 16px y 1px con la transparencia de la marca,
  en la entrada de módulo, los estados vacíos, los diagramas y los gráficos de
  barras que lo usan como escala. En una app el dato no se redondea.
- **v0.4 (11 oct 2026):** menú y disclosure en `ui/disclosure.jsx`, el
  toggle común de management y DRIS (U2.1 del plan del 10 de octubre).
- **v0.5 (15 oct 2026):** enlaces en tinta con el lime en hover y foco,
  `ui/link.css` (U7.3 del plan del 15 de octubre). `--text-link` deja de ser
  azul.
- **v0.6 (11 nov 2026):** Select compartido con búsqueda, creación y texto libre;
  lista en la capa superior y checker de toggles para CI.
- **v0.7 (18 nov 2026):** tema BPMN para bpmn-js 18.31.1 en `ui/bpmn/`:
  roles, esquinas rectas, trazo de 1,5 px, un solo lime por diagrama y el
  logo de bpmn.io visible (agcs-ui#10).
- **v0.8 (9 dic 2026):** la banda lime de los enlaces entra en 160 ms. Solo
  un texto que lleva a otra página es un enlace: las acciones son botones y
  Volver, Anterior y Siguiente, botones de ícono (#957 de DRIs).
- **v0.9 (9 dic 2026):** `DateField`, un solo campo de fecha con calendario
  para todas las apps (#957 de DRIs).
- **v0.10 (9 dic 2026):** `Switch`, el interruptor en tinta con su estado
  escrito, y el selector de vista con gris 100 en hover (#957 de DRIs).
- **v0.11 (9 dic 2026):** `.agcs-open`, la fila o tarjeta que abre algo, que
  se invierte entera en hover y foco (#957 de DRIs).
- **v0.12 (9 dic 2026):** `ui/button.css`, el botón principal, el secundario y
  el de ícono con tooltip (#957 de DRIs).
- **v0.13 (9 dic 2026):** `tools/check-motion.mjs`, el checker que marca
  hover, transición y duración hechos a mano fuera de los componentes (#957 de DRIs).
- **v0.14 (15 dic 2026):** la librería de componentes. Los componentes de
  shadcn/ui que caben en las reglas de AGCS más los de conversación e IA,
  sobre Base UI, en el registro `@agcs` para el CLI de shadcn. Catálogo en
  `catalog/`. La escala de
  pantalla queda en `ui/typography.css` (12 a 40 px, en rem); el Sidebar se
  abre con «Menú» en móvil; la tarjeta de Attachment que abre se invierte
  como `.agcs-open`. El espaciado queda en `tokens/spacing.css` (4 a 96 px y
  cuatro roles), con `tools/check-spacing.mjs` para las apps.
- **v0.15 (16 dic 2026):** pantallas base en `blocks/`, ocho ítems
  `registry:block` fuera de `@agcs/all`, y las piezas de maquetación con las
  que se arman sin CSS propio: Page, Stat, FilterChips y DescriptionList.
  La librería queda sin excepciones (Max, 16 dic 2026): Dialog, Sheet,
  Drawer, Popover, Hover Card, Context Menu, Menubar, Navigation Menu,
  Command, Toast y Native Select salen; `docs/libreria.md` dice qué usar en
  su lugar.
  Guía en `docs/pantallas.md`.
- **v0.15.1 (16 dic 2026):** Switch lleva `"use client"` y sirve en Next;
  la prueba del registro lo exige a todo componente con un handler propio.
  `docs/libreria.md` y el aviso del CLI dan la ruta del CSS para Next y para
  Vite, y explican el `overrides` de date-fns que pide Base UI. Salió de
  instalar la librería en DRIs (DRIs #1143).
- **Pendiente:** el sitio de documentación.
