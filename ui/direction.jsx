"use client";
// AGCS UI — Direction v0.1. Dirección del texto (ltr o rtl) para los
// componentes de Base UI (@base-ui/react): teclado de Slider, Tabs, menús y
// la posición de los popups. Las apps de AGCS van en ltr; este proveedor solo
// hace falta en una vista en árabe o hebreo, junto con `dir="rtl"` en su
// contenedor. Sin CSS.
//
//   <div dir="rtl">
//     <DirectionProvider direction="rtl">…</DirectionProvider>
//   </div>
export { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
