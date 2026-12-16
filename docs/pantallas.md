# Pantallas base de AGCS

Versión 0.1 · 16 de diciembre de 2026. Pantallas completas de una app de
AGCS (management, DRIs) armadas solo con los componentes de `ui/`: el
equivalente a los blocks de shadcn. Son el punto de partida de una pantalla
nueva, no una pieza que se importa: se copian a las rutas de la app y se
cambian ahí.

---

## 1 · Qué hay

| Ítem | Archivo | Qué resuelve |
|---|---|---|
| `@agcs/app-shell` | `blocks/app-shell.jsx` | `AppShell`: el lateral con el ítem de navegación y, a su pie, el menú de cuenta y workspace; la barra de arriba con el nombre de la sección. |
| `@agcs/dashboard` | `blocks/dashboard.jsx` | `DashboardScreen`: entrada de módulo sobre el grid, cuatro cifras, gráfico con su conclusión, últimos check-ins y la columna de lo que requiere atención. |
| `@agcs/list` | `blocks/list.jsx` | `ListScreen`: búsqueda y filtros, chips de filtros activos, conteo, tabla paginada y los dos vacíos (sin registros, sin coincidencias). |
| `@agcs/detail` | `blocks/detail.jsx` | `DetailScreen`: volver, encabezado con estado, Editar y Archivar con confirmación, alerta de guardrail, métricas, check-ins y datos del registro. |
| `@agcs/form` | `blocks/form.jsx` | `FormScreen`: formulario angosto con resumen de errores arriba, error en línea por campo y aviso al crear. |
| `@agcs/settings` | `blocks/settings.jsx` | `SettingsScreen`: perfil, avisos, preferencia de inicio y salir del workspace. |
| `@agcs/sign-in` | `blocks/sign-in.jsx` | `SignInScreen`: acceso fuera del marco, con errores por campo, error del servidor y estado de envío. |
| `@agcs/states` | `blocks/states.jsx` | `EmptyStage`, `SectionLoading`, `SectionError` y `NotFoundScreen`. |

Todas usan los datos de un portafolio de bets (etapas Prototype, Experiment,
Validate y Escalamiento; DRIs; mercados). Cada archivo exporta sus datos de
ejemplo (`BETS`, `DASHBOARD`, `BET`…) para que se vea qué forma esperan.

Se ven vivas en el catálogo, grupo «Pantallas base».

---

## 2 · Instalar

```bash
npx shadcn@latest add @agcs/app-shell @agcs/list
```

- Llegan a `src/agcs-ui/blocks/` con los componentes de `ui/` que usan. No
  forman parte de `@agcs/all`: se piden una por una.
- Cópiala a tu ruta (`app/(app)/bets/page.jsx` en management) y cámbiala ahí:
  los datos de ejemplo por los tuyos y los `<a>` por el `Link` del router.
  `AppShell` recibe el `Link` en `linkAs` y cada ruta en el `href` de `NAV`.
- Una vez en tus rutas, la revisan `check-toggles`, `check-motion` y
  `check-spacing` como al resto de la app. La copia de `src/agcs-ui/blocks/`
  no se edita: bórrala o déjala de referencia.
- Las pantallas llevan `"use client"`. En management, trae los datos en la
  página del servidor y pásalos por props (`rows`, `data`, `bet`).

---

## 3 · Las piezas de maquetación

Una pantalla no escribe CSS. El espacio y la disposición salen de estas
piezas de `ui/`, que aplican los roles de `tokens/spacing.css`:

- `ui/page.jsx`: `PageBar` y `PageBarTitle` (la barra de arriba);
  `PageBody` (bordes con `--space-page`, bloques separados por
  `--space-section`; `width="narrow"` corta a 720 px para formularios y
  texto); `PageHeader` con el patrón fijo de `ux-rules.md` §2 (`PageEyebrow`,
  `PageTitle`, `PageSubtitle`, `PageMeta`, `PageActions`; `PageEyebrow
  highlight` pone el texto sobre lime con borde negro, solo en una pantalla
  sin otro lime, como el acceso); `ModuleEntry`
  (el mismo encabezado sobre el grid, `docs/grid.md` §2); `PageBack`;
  `PageSection` con su `h2`; `PageToolbar` (búsqueda y filtros);
  `PageColumns` y `PageAside`; `PageCentered` (acceso, 404).
- `ui/stat.jsx`: `StatGroup` y `Stat` para las cifras de arriba, con el
  formato de México (`formatStat`).
- `ui/filter-chips.jsx`: los filtros activos como chips que se quitan.
- `ui/description-list.jsx`: los datos de un registro en pares término y
  valor.

`PageBody` es un contenedor de container queries: las columnas se abren
cuando el contenido mide 960 px o más, no la ventana, así que responden
igual con el lateral abierto o contraído. Bajo 480 px se apilan los
encabezados de sección y los pares de datos.

Si a una pantalla le falta algo que no sale de estas piezas, la pieza se
agrega en agcs-ui, no en la app.

---

## 4 · Qué ya cumplen

- Un `h1` por pantalla (`PageTitle`); cada sección con su `h2` y
  `aria-labelledby`.
- Los números en el formato de México.
- El formulario nunca deshabilita su botón. Al enviar con errores, un resumen
  arriba con un enlace a cada campo, en el orden del formulario, y el foco en
  el resumen; cada campo lleva su error en línea.
- La lista busca sin distinguir acentos, muestra el conteo en `role="status"`
  y, sin coincidencias, ofrece quitar los filtros. Al quitar un chip, el foco
  pasa al siguiente; al quitar el último, vuelve a la búsqueda.
- Archivar y salir del workspace piden confirmación con el nombre del objeto
  y la consecuencia.
- Un lime al menos en cada pantalla: el destino del lateral, el dato del
  gráfico, la acción de un vacío o, en el acceso, el eyebrow (Max,
  16.12.2026).
- Los cuatro estados: vacío con una sola acción, en lime (Max, 16.12.2026),
  cargando con esqueleto y `aria-busy`, error con Reintentar, y página no
  encontrada sin el «404». Sin registros, la lista quita su «Nuevo bet» de
  arriba: la acción es la del vacío.
- Controles y enlaces sueltos de 44 px.
- Revisadas en Chromium a 390, 900 y 1440 px: sin desborde horizontal ni
  errores en la consola. Las tablas anchas se desplazan dentro de su marco.
