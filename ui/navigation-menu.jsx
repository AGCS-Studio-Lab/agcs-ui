"use client";
// AGCS UI — NavigationMenu v0.1. Navegación de sitio con paneles que se abren
// al pasar o al hacer clic sobre cada entrada, sobre NavigationMenu de Base UI
// (@base-ui/react).
//
// EXCEPCIÓN A LAS REGLAS: las apps navegan con enlaces visibles (barra
// lateral, pestañas, migas) y el único panel anclado es Menu de
// ui/disclosure.jsx (ux-rules.md §6); un panel que se abre al pasar el mouse
// esconde destinos y en pantallas táctiles depende del toque. Sirve para el
// sitio público, no para las apps. Este componente existe para que la
// librería cubra el catálogo de shadcn; usarlo en una app pide una entrada en
// `allow` de agcs-toggles.json con su motivo (regla `agcs-exception`).
//
// La barra lleva entradas de 44 px que se invierten en hover, con el foco y
// con su panel abierto (fondo de tinta, texto en superficie) en 160 ms. El
// panel es superficie con línea de tinta de 1 px, sin sombra ni flecha, y
// entra con opacidad en 160 ms; no anima su tamaño. Para un enlace del router
// pasa `render={<Link href="/x" />}` a NavigationMenuLink. Importa
// ui/navigation-menu.css después de tokens/colors.css.
import { forwardRef } from "react";
import { NavigationMenu as Base } from "@base-ui/react/navigation-menu";
import { withClass } from "./utils.js";

/**
 * La raíz (<nav>). Monta su propio panel salvo con `viewport={false}`, para
 * colocar NavigationMenuViewport en otro sitio.
 * @typedef {import("@base-ui/react/navigation-menu").NavigationMenu.Root.Props & { viewport?: boolean }} NavigationMenuProps
 */
export const NavigationMenu = forwardRef(
  /** @param {NavigationMenuProps} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function NavigationMenu({ className, viewport = true, children, ...props }, ref) {
    return (
      <Base.Root {...props} ref={ref} className={withClass("agcs-navigation-menu", className)}>
        {children}
        {viewport ? <NavigationMenuViewport /> : null}
      </Base.Root>
    );
  },
);

export const NavigationMenuList = forwardRef(
  /** @param {import("@base-ui/react/navigation-menu").NavigationMenu.List.Props} props @param {import("react").ForwardedRef<HTMLUListElement>} ref */
  function NavigationMenuList({ className, ...props }, ref) {
    return <Base.List {...props} ref={ref} className={withClass("agcs-navigation-menu__list", className)} />;
  },
);

export const NavigationMenuItem = forwardRef(
  /** @param {import("@base-ui/react/navigation-menu").NavigationMenu.Item.Props} props @param {import("react").ForwardedRef<HTMLLIElement>} ref */
  function NavigationMenuItem({ className, ...props }, ref) {
    return <Base.Item {...props} ref={ref} className={withClass("agcs-navigation-menu__item", className)} />;
  },
);

/** La clase de una entrada de la barra, para un NavigationMenuLink suelto en la lista. */
export function navigationMenuTriggerStyle() {
  return "agcs-navigation-menu__trigger";
}

/** La entrada que abre un panel, con su chevrón que gira al abrirse. */
export const NavigationMenuTrigger = forwardRef(
  /** @param {import("@base-ui/react/navigation-menu").NavigationMenu.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function NavigationMenuTrigger({ className, children, ...props }, ref) {
    return (
      <Base.Trigger {...props} ref={ref} className={withClass("agcs-navigation-menu__trigger", className)}>
        {children}
        <Base.Icon className="agcs-navigation-menu__icon">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="square" aria-hidden="true" focusable="false">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </Base.Icon>
      </Base.Trigger>
    );
  },
);

/** El contenido de una entrada; se muestra dentro del panel. */
export const NavigationMenuContent = forwardRef(
  /** @param {import("@base-ui/react/navigation-menu").NavigationMenu.Content.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function NavigationMenuContent({ className, ...props }, ref) {
    return <Base.Content {...props} ref={ref} className={withClass("agcs-navigation-menu__content", className)} />;
  },
);

/** Un enlace. `active` marca la página actual (aria-current="page"). */
export const NavigationMenuLink = forwardRef(
  /** @param {import("@base-ui/react/navigation-menu").NavigationMenu.Link.Props} props @param {import("react").ForwardedRef<HTMLAnchorElement>} ref */
  function NavigationMenuLink({ className, ...props }, ref) {
    return <Base.Link {...props} ref={ref} className={withClass("agcs-navigation-menu__link", className)} />;
  },
);

/**
 * El panel donde se muestra el contenido de la entrada abierta, debajo de la
 * barra y alineado con su entrada.
 * @typedef {import("@base-ui/react/navigation-menu").NavigationMenu.Viewport.Props & {
 *   side?: "top" | "bottom" | "left" | "right",
 *   align?: "start" | "center" | "end",
 *   sideOffset?: number,
 *   alignOffset?: number,
 *   container?: import("@base-ui/react/navigation-menu").NavigationMenu.Portal.Props["container"],
 * }} NavigationMenuViewportProps
 */
export const NavigationMenuViewport = forwardRef(
  /** @param {NavigationMenuViewportProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function NavigationMenuViewport(
    { className, side = "bottom", align = "start", sideOffset = 8, alignOffset = 0, container, ...props },
    ref,
  ) {
    return (
      <Base.Portal container={container}>
        <Base.Positioner
          className="agcs-navigation-menu-positioner"
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
        >
          <Base.Popup className="agcs-navigation-menu__popup">
            <Base.Viewport {...props} ref={ref} className={withClass("agcs-navigation-menu__viewport", className)} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    );
  },
);
