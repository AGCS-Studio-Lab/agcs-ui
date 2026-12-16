"use client";
// AGCS UI — NativeSelect v0.2 (16.12.2026). Un <select> del navegador con el aspecto del
// campo: 44 px, borde de campo, chevron a 16 px del borde.
//
// EXCEPCIÓN A LAS REGLAS: las apps usan Select (ui/select.jsx), con búsqueda;
// el checker de toggles marca los <select> nativos. Este componente existe
// para que la librería cubra el catálogo de shadcn; el select nativo va solo
// donde Max lo apruebe (p. ej. formularios largos en móvil), con una entrada
// en `allow` de agcs-toggles.json y su motivo (regla `agcs-exception`).
//
// El chevron es el ToggleIcon de ui/disclosure.jsx y gira con la lista
// abierta (`:open`). En Chromium (135 o más), la lista abierta es la del
// design system: `appearance: base-select` le da el borde de tinta, filas de
// 44 px que se invierten y la franja de 4 px en la elegida, como Select. En
// Safari y Firefox la lista la dibuja el sistema; en el teléfono, su rueda.
//
// `className` va en el contenedor, como en Select; el ref y los demás
// atributos llegan al <select>. Importa ui/native-select.css y
// ui/disclosure.css después de tokens/colors.css.
import { forwardRef } from "react";
import { ToggleIcon } from "./disclosure.jsx";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").SelectHTMLAttributes<HTMLSelectElement> & {
 *   selectClassName?: string,
 * }} NativeSelectProps
 */

export const NativeSelect = forwardRef(
  /** @param {NativeSelectProps} props @param {import("react").ForwardedRef<HTMLSelectElement>} ref */
  function NativeSelect({ className, selectClassName, children, ...props }, ref) {
    return (
      <div className={cx("agcs-native-select", className)} data-disabled={props.disabled || undefined}>
        <select {...props} ref={ref} className={cx("agcs-native-select__field", selectClassName)}>
          {children}
        </select>
        <ToggleIcon className="agcs-native-select__icon" />
      </div>
    );
  },
);

/** @param {import("react").OptionHTMLAttributes<HTMLOptionElement>} props */
export function NativeSelectOption(props) {
  return <option {...props} />;
}

/** @param {import("react").OptgroupHTMLAttributes<HTMLOptGroupElement>} props */
export function NativeSelectOptGroup(props) {
  return <optgroup {...props} />;
}
