# Librería de componentes

agcs-ui es la librería de componentes de las apps de AGCS: el catálogo de
shadcn/ui con la marca y las reglas de este repo. Se instala con el CLI de
shadcn, desde el registro `@agcs`, y cada app recibe los archivos en su propio
código, igual que con shadcn.

- Los componentes con comportamiento (foco, teclado, ARIA, capas) se arman
  sobre [Base UI](https://base-ui.com) (`@base-ui/react` 1.9). Base UI no trae
  estilos: el aspecto es el CSS de `ui/`, con los roles de
  `tokens/colors.css`. Sirve en React 18 (DRIs) y 19 (management).
- Select, Menu y Disclosure, DateField y Switch siguen siendo los de siempre,
  sin dependencias.
- El CSS es plano y no depende de la versión de Tailwind.

## Configurar una app

Una vez por app. En `components.json`, agrega el registro:

```json
{
  "registries": {
    "@agcs": "https://raw.githubusercontent.com/AGCS-Studio-Lab/agcs-ui/main/public/r/{name}.json"
  }
}
```

Si la app no tiene `components.json`, créalo con `npx shadcn@latest init` y
después agrega `registries`.

## Instalar

```bash
npx shadcn@latest add @agcs/button @agcs/dialog   # componentes sueltos
npx shadcn@latest add @agcs/all                   # toda la librería
npx shadcn@latest view @agcs/dialog               # ver un ítem antes de instalarlo
```

- Cada archivo llega a `src/agcs-ui/` con la misma ruta que tiene en este repo
  (`src/agcs-ui/ui/dialog.jsx`, `src/agcs-ui/tokens/colors.css`), con una
  cabecera que dice de dónde viene. Se importa como hasta ahora:
  `@/agcs-ui/ui/dialog` en management y `@agcs-ui/ui/dialog` en DRIs.
- El CLI instala las dependencias de npm (`@base-ui/react`, `recharts` para
  Chart) y los ítems de los que depende cada componente, incluido
  `@agcs/tokens`.
- El CSS se importa en el CSS global, después de los tokens. Con `@agcs/all`
  basta una línea:

  ```css
  @import "../agcs-ui/tokens/colors.css";
  @import "../agcs-ui/tokens/shadcn.css";
  @import "../agcs-ui/ui/index.css";
  ```

  Con componentes sueltos, uno por componente (`../agcs-ui/ui/dialog.css`). El
  CLI muestra la línea al instalar.
- Las fuentes son binarias y el registro no las lleva: copia `fonts/` a
  `src/agcs-ui/fonts/` una vez.
- Para actualizar un componente: `npx shadcn@latest add @agcs/<nombre> --overwrite`.
  No se edita en la app: el cambio va en agcs-ui.
- Las pantallas base (`@agcs/app-shell`, `@agcs/list`…) se piden una por
  una y no vienen en `@agcs/all`: llegan a `src/agcs-ui/blocks/` y se copian
  a las rutas de la app. Ver `docs/pantallas.md`.
- Los checkers de CI también se instalan desde el registro:
  `npx shadcn@latest add @agcs/checks` deja `tools/check-toggles.mjs`,
  `tools/check-motion.mjs` y `tools/check-spacing.mjs`.

## Lo que no está

La librería no tiene excepciones: todo lo que trae se puede usar en las apps
(Max, 16 de diciembre de 2026). Lo que shadcn ofrece y va contra las reglas
de AGCS no está. En su lugar:

| En shadcn | En AGCS | Por qué |
|---|---|---|
| Dialog | La página, una ruta propia o un `Disclosure` en el flujo. Para confirmar una decisión, `AlertDialog`. | Las apps no abren modales para contenido (ux-rules.md §6). |
| Sheet, Drawer | El contenido en la página; los filtros en `PageToolbar`. | Un panel superpuesto tapa la página y el arrastre del Drawer no se ve. |
| Popover | `Disclosure` en el flujo. Para un nombre corto, `Tooltip`. | El único panel anclado es `Menu`, para enlaces y acciones de cuenta. |
| Hover Card | El dato a la vista, o un enlace a su página. | Lo que solo aparece con el puntero no llega a pantallas táctiles. |
| Context Menu, Menubar | Botones visibles; en una fila que se repite, botones de ícono con `aria-label`. | Un menú escondido guarda acciones que nadie sabe que existen. |
| Navigation Menu | `Sidebar` y enlaces. | Un panel que abre al pasar el mouse esconde destinos. |
| Toast | `Alert` o un texto con `role="status"` donde ocurrió la acción. | Un aviso que se va solo se pierde. |
| Command | `Select`, con búsqueda; cada acción, como botón. | Una paleta que solo abre con un atajo esconde lo que se puede hacer. |
| Native Select | `Select`. | Su lista abierta la dibuja el sistema, no el design system. |

`npx shadcn add @agcs/dialog` falla porque el ítem no existe. Si una app
necesita algo de esta tabla, la decisión va en agcs-ui, no en la app.

## Mantener la librería

```bash
npm test               # pruebas con React 18 y 19, reglas de CSS y registro
npm run registry       # rearma public/r/ y ui/index.css después de cualquier cambio
npm run catalog        # arma catalog/dist/index.html, el catálogo con todos los componentes
```

- Un componente nuevo son tres archivos: `ui/<nombre>.jsx`, `ui/<nombre>.css`
  y `tests/<nombre>.test.mjs`, más su ítem en `registry.json` (nombre, tipo,
  título, descripción y archivos) y su muestra en `catalog/demos/`. Las dependencias no se escriben: el builder
  las saca de los imports. Un componente que va contra las reglas no entra:
  se ajusta a ellas o se queda fuera.
- `tests/ui-css-rules.test.mjs` revisa todos los CSS de `ui/`: colores por rol,
  radio 0, sin sombra, movimiento de 160 o 240 ms con la curva de marca y
  bloque de movimiento reducido, y el lime con su marca negra.
- `tests/registry.test.mjs` falla si `public/r/` quedó desactualizado o si un
  archivo de `ui/` no está en ningún ítem.
- `tests/catalog.test.mjs` falla si un ítem del registro no tiene muestra en
  el catálogo o si una muestra no monta.
