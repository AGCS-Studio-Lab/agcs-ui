"use client";
// AGCS UI — Input OTP v0.1. Código de un solo uso sobre OTP Field de Base UI
// (@base-ui/react). Una casilla de 44 × 44 por carácter, con borde de campo;
// la que tiene el foco, con borde de tinta. Pegar el código lo reparte en las
// casillas. Sin lime, radio 0, sin sombra.
// Importa ui/input-otp.css después de tokens/colors.css.
import { createContext, forwardRef, useContext } from "react";
import { OTPField } from "@base-ui/react/otp-field";
import { cx, withClass } from "./utils.js";

/** @type {import("react").Context<{ length: number }>} */
const OTPContext = createContext({ length: 0 });

/**
 * `maxLength` (o `length`) es el número de caracteres. `value` y
 * `onValueChange(value)`, o `defaultValue`. `onValueComplete(value)` avisa
 * cuando están todos. Con `id`, un `<label htmlFor>` nombra la primera
 * casilla; las demás se nombran solas («Carácter 2 de 6»).
 * @typedef {Omit<import("@base-ui/react/otp-field").OTPField.Root.Props, "length"> & {
 *   maxLength?: number,
 *   length?: number,
 * }} InputOTPProps
 */
export const InputOTP = forwardRef(
  /** @param {InputOTPProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function InputOTP({ className, maxLength, length, ...props }, ref) {
    const total = length ?? maxLength ?? 6;
    return (
      <OTPContext.Provider value={{ length: total }}>
        <OTPField.Root {...props} ref={ref} length={total} className={withClass("agcs-input-otp", className)} />
      </OTPContext.Provider>
    );
  },
);

/** Un bloque de casillas juntas, como «123» en «123-456». */
export const InputOTPGroup = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function InputOTPGroup({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-input-otp__group", className)} />;
  },
);

/**
 * Una casilla. `index` (desde 0) solo sirve para nombrarla; el orden lo da
 * su lugar en el árbol.
 * @typedef {import("@base-ui/react/otp-field").OTPField.Input.Props & { index?: number }} InputOTPSlotProps
 */
export const InputOTPSlot = forwardRef(
  /** @param {InputOTPSlotProps} props @param {import("react").ForwardedRef<HTMLInputElement>} ref */
  function InputOTPSlot({ className, index, ...props }, ref) {
    const { length } = useContext(OTPContext);
    const label = index != null && index > 0 ? `Carácter ${index + 1} de ${length}` : undefined;
    return <OTPField.Input aria-label={label} {...props} ref={ref} className={withClass("agcs-input-otp__slot", className)} />;
  },
);

/** El guion entre bloques. */
export const InputOTPSeparator = forwardRef(
  /** @param {import("@base-ui/react/otp-field").OTPField.Separator.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function InputOTPSeparator({ className, ...props }, ref) {
    return <OTPField.Separator {...props} ref={ref} className={withClass("agcs-input-otp__separator", className)} />;
  },
);
