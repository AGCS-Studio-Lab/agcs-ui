"use client";
// AGCS UI — Avatar v0.1. Imagen de una persona sobre Base UI (@base-ui/react).
// Cuadrado, sin radio: 32, 40 (por defecto) o 56 px. Mientras la imagen no
// carga, o si falla, las iniciales en mono sobre gris 100. Sin lime.
// Importa ui/avatar.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Avatar as Base } from "@base-ui/react/avatar";
import { cx, withClass } from "./utils.js";

/**
 * `size`: `sm` (32 px), `default` (40 px) o `lg` (56 px).
 * @typedef {import("@base-ui/react/avatar").Avatar.Root.Props & {
 *   size?: "sm" | "default" | "lg",
 * }} AvatarProps
 */
export const Avatar = forwardRef(
  /** @param {AvatarProps} props @param {import("react").ForwardedRef<HTMLSpanElement>} ref */
  function Avatar({ className, size = "default", ...props }, ref) {
    const base = cx("agcs-avatar", size !== "default" && `agcs-avatar--${size}`);
    return <Base.Root {...props} ref={ref} className={withClass(base, className)} />;
  },
);

/** La foto. Lleva `alt` con el nombre, o `alt=""` si el nombre ya está al lado. */
export const AvatarImage = forwardRef(
  /** @param {import("@base-ui/react/avatar").Avatar.Image.Props} props @param {import("react").ForwardedRef<HTMLImageElement>} ref */
  function AvatarImage({ className, ...props }, ref) {
    return <Base.Image {...props} ref={ref} className={withClass("agcs-avatar__image", className)} />;
  },
);

/** Las iniciales, hasta que la foto carga o si no hay foto. */
export const AvatarFallback = forwardRef(
  /** @param {import("@base-ui/react/avatar").Avatar.Fallback.Props} props @param {import("react").ForwardedRef<HTMLSpanElement>} ref */
  function AvatarFallback({ className, ...props }, ref) {
    return <Base.Fallback {...props} ref={ref} className={withClass("agcs-avatar__fallback", className)} />;
  },
);
