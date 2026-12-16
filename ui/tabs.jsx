"use client";
// AGCS UI — Tabs v0.1. Pestañas sobre Base UI (@base-ui/react). La lista tiene
// el aspecto del selector de vista de ui/segmented.css: la pestaña elegida en
// tinta con texto en superficie, las otras con gris 100 en hover; 44 px y
// 160 ms. El panel va debajo, con foco visible. Las flechas cambian de
// pestaña. Sin lime.
// Importa ui/segmented.css y ui/tabs.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Tabs as Base } from "@base-ui/react/tabs";
import { withClass } from "./utils.js";

/**
 * `value` y `onValueChange(value)`, o `defaultValue` (el `value` de una
 * pestaña).
 * @typedef {import("@base-ui/react/tabs").Tabs.Root.Props} TabsProps
 */
export const Tabs = forwardRef(
  /** @param {TabsProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Tabs({ className, ...props }, ref) {
    return <Base.Root {...props} ref={ref} className={withClass("agcs-tabs", className)} />;
  },
);

/** La fila de pestañas. Nómbrala con `aria-label` si la página no lo hace. */
export const TabsList = forwardRef(
  /** @param {import("@base-ui/react/tabs").Tabs.List.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function TabsList({ className, ...props }, ref) {
    return <Base.List {...props} ref={ref} className={withClass("agcs-segmented agcs-tabs__list", className)} />;
  },
);

/** Una pestaña. `value` la une con su panel. */
export const TabsTrigger = forwardRef(
  /** @param {import("@base-ui/react/tabs").Tabs.Tab.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function TabsTrigger({ className, ...props }, ref) {
    return <Base.Tab {...props} ref={ref} className={withClass("agcs-segmented__option agcs-tabs__trigger", className)} />;
  },
);

/** El panel de una pestaña. `value` es el de su pestaña. */
export const TabsContent = forwardRef(
  /** @param {import("@base-ui/react/tabs").Tabs.Panel.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function TabsContent({ className, ...props }, ref) {
    return <Base.Panel {...props} ref={ref} className={withClass("agcs-tabs__content", className)} />;
  },
);
