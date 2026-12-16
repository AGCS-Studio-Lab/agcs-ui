# Espaciado en las apps de AGCS

Versión 0.1 · 16 de diciembre de 2026. Una escala para todo el espacio entre y
alrededor de las cosas: padding, margin y gap. Tokens en
`tokens/spacing.css`; en Tailwind, la escala numérica de siempre y cuatro
nombres por rol.

---

## 1 · La escala

Base de 4 px con ritmo de 8. De 16 px en adelante todo es múltiplo de 8, como
pide el grid de construcción (`docs/grid.md`); 4 y 12 son medios pasos para el
interior de los controles chicos y para el texto junto a su ícono.

| Token | px | Tailwind | Uso típico |
|---|---|---|---|
| `--space-1` | 4 | `p-1` | Título y descripción de una fila, padding de un chip |
| `--space-2` | 8 | `p-2` | Ícono y texto, etiqueta y campo, botones de un grupo |
| `--space-3` | 12 | `p-3` | Interior de una alerta, columnas de una tabla |
| `--space-4` | 16 | `p-4` | Interior de un campo y de un botón, borde de página en móvil |
| `--space-6` | 24 | `p-6` | Interior de una tarjeta, entre grupos |
| `--space-8` | 32 | `p-8` | Entre secciones en móvil, borde de página en escritorio |
| `--space-10` | 40 | `p-10` | |
| `--space-12` | 48 | `p-12` | Entre secciones desde 768 px |
| `--space-16` | 64 | `p-16` | |
| `--space-20` | 80 | `p-20` | |
| `--space-24` | 96 | `p-24` | |

- Sin 20, 28 ni 36 px: entre 16 y 32 solo hay 24. Menos pasos es menos
  decisiones, y dos espacios distintos se distinguen a simple vista.
- Los nombres son los de Tailwind: `--space-4` es `p-4`. Una sola forma de
  nombrar el espacio en CSS y en clases.
- En rem, como Tailwind y la escala de texto (`ui/typography.css`): si la
  persona sube el tamaño de letra del navegador, el espacio crece con el texto.

## 2 · Los roles

El espacio se elige por lo que separa, no por cuánto mide.

| Rol | Tailwind | Valor | Separa |
|---|---|---|---|
| `--space-related` | `gap-related` | 8 px | Cosas que van juntas: ícono y texto, etiqueta y campo, botones de un grupo |
| `--space-group` | `gap-group` | 24 px | Grupos dentro de una sección: bloques de un formulario, tarjetas de una grilla |
| `--space-section` | `py-section` | 32 px, 48 px desde 768 px | Secciones de una página |
| `--space-page` | `px-page` | 16 px, 24 px desde 768 px, 32 px desde 1280 px | El contenido del borde lateral de la página |

- **Más cerca es más relacionado.** El espacio dentro de un grupo siempre es
  menor que el espacio entre grupos. Si dos cosas no se relacionan, una
  hairline o más espacio las separa; nunca una sombra.
- Los cortes son los de Tailwind: `md` (768 px) y `xl` (1280 px). El Sidebar
  pasa a «Menú» bajo 768 px.

## 3 · En los componentes

Los componentes de `ui/` fijan su espacio interno en px sobre la misma escala.
`tests/ui-css-rules.test.mjs` lo revisa en cada padding, margin y gap. Valen
además:

- `-1px`: dos hairlines que se traslapan (grupos de botones, paginación).
- `44px`: el ancho que se reserva para un control de 44 px (la X de un
  diálogo, el chevron de un select).
- Geometría: lo que se sale porque lo pide una medida, y lo dice en la misma
  línea con `/* geometría: … */`. Por ejemplo, 14 px de padding junto a un
  borde de 2 px (16 en total), o 10 px a cada lado del slider para que quepa
  medio pulgar de 20 px.

Ningún texto baja de 12 px; la misma prueba lo revisa.

## 4 · En las apps

- **Tailwind.** La escala numérica de Tailwind ya es la de AGCS. Usa los
  pasos 0, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20 y 24, y los roles: `px-page`,
  `py-section`, `gap-group`, `gap-related`. Los roles vienen de
  `tokens/tailwind-v4.css` y de `tokens/tailwind-v3.cjs`, y necesitan
  `tokens/spacing.css` cargado.
- **CSS.** `var(--space-4)`, `var(--space-group)`.
- **Checker.** `tools/check-spacing.mjs` marca, en las clases de padding,
  margin, gap y space, los pasos fuera de la escala (`p-5`, `gap-2.5`) con
  la regla `spacing-step` y los valores arbitrarios (`p-[13px]`) con
  `spacing-arbitrary`. Va junto a `tools/check-motion.mjs`, cuyo lector de
  clases usa. Se configura en `agcs-spacing.json` con la misma forma que
  `agcs-motion.json`: `roots`, `ignore`, `components` y `allow`, con path,
  regla, `max` exacto y motivo por excepción. `--write-baseline` escribe las
  excepciones de una app que recién empieza a migrar.
- Posición y tamaño (`top-*`, `inset-*`, `w-*`, `h-*`) no son espacio: el
  checker no los revisa.

## 5 · Por qué así

| Decisión | Fuente |
|---|---|
| Base 4, ritmo 8 | El grid de 8 pt de Material y Carbon; el grid de construcción de 16 px de los decks (`docs/grid.md`). |
| Nombres de Tailwind | management y DRIs ya escriben `p-4`; los tokens no inventan otra numeración. |
| rem | WCAG 1.4.4 y la escala de texto: el espacio acompaña al texto cuando la persona lo agranda. |
| Roles por relación | Ley de proximidad (Gestalt): agrupar por distancia antes que por cajas. |
