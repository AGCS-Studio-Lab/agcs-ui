"use client";
// AGCS UI — Switch v0.1. Interruptor de encendido (role="switch") para un
// ajuste que se activa o desactiva. Pista de 52 × 28 con borde de tinta y un
// cuadrado de 20 px; activado, la pista en tinta y el cuadrado a la derecha.
// Sin lime. Lleva escrito su estado. Importa ui/switch.css después de
// tokens/colors.css. Decisión de Max del 09.12.2026 (DRIs #957).
import { forwardRef } from "react";

/**
 * @typedef {Omit<import("react").ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & {
 *   checked: boolean,
 *   onChange?: (next: boolean) => void,
 *   pending?: boolean,
 *   onLabel?: string,
 *   offLabel?: string,
 * }} SwitchProps
 */

export const Switch = forwardRef(
  /** @param {SwitchProps} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function Switch({ checked, onChange, pending = false, onLabel = "Activado", offLabel = "Desactivado",
    disabled = false, className = "", onClick, ...props }, ref) {
    return (
      <button {...props} ref={ref} type="button" role="switch" aria-checked={checked} disabled={disabled}
        aria-disabled={pending || undefined} className={`agcs-switch ${className}`.trim()}
        onClick={(event) => {
          onClick?.(event);
          // Mientras se guarda el cambio anterior, el interruptor no responde.
          if (event.defaultPrevented || pending) return;
          onChange?.(!checked);
        }}>
        <span className="agcs-switch__track" aria-hidden="true"><span className="agcs-switch__thumb" /></span>
        {/* El estado ya lo dice aria-checked; el texto es para quien mira. */}
        <span className="agcs-switch__state" aria-hidden="true">{checked ? onLabel : offLabel}</span>
      </button>
    );
  },
);
