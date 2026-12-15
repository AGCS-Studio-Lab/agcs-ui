"use client";
// AGCS UI — Toast v0.1. Avisos breves que aparecen en una esquina y se van
// solos, sobre Toast de Base UI (@base-ui/react). Equivale a Sonner en
// shadcn: monta <Toaster /> una vez y llama `toast("Guardado")` desde
// cualquier parte, también fuera de React.
//
// EXCEPCIÓN A LAS REGLAS: en las apps de AGCS el resultado de una acción se
// muestra donde ocurrió (en línea, junto al control o en la fila), y un aviso
// que desaparece solo se pierde si la persona mira a otro lado (ux-rules.md
// §6). Nunca lleva lo único que dice que algo falló: el error queda también
// en pantalla. Este componente existe para que la librería cubra el catálogo
// de shadcn; usarlo en una app pide una entrada en `allow` de
// agcs-toggles.json con su motivo (regla `agcs-exception`).
//
// Cada aviso es un bloque de tinta con texto en superficie, radio 0 y sin
// sombra; el de error usa los roles de riesgo. El tipo va escrito en mono
// (Información, Hecho, Error), nunca solo por color. Se apilan abajo a la
// derecha, de a tres como máximo, y entran y salen por opacidad en 160 ms.
// F6 lleva el foco a la región de avisos. Importa ui/toast.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { Toast as Base } from "@base-ui/react/toast";
import { withClass } from "./utils.js";

const manager = Base.createToastManager();

const LABELS = { info: "Información", success: "Hecho", error: "Error" };

/**
 * @typedef {{
 *   description?: import("react").ReactNode,
 *   type?: "info" | "success" | "error",
 *   timeout?: number,
 *   id?: string,
 *   action?: { label: import("react").ReactNode, onClick: (event: import("react").MouseEvent<HTMLButtonElement>) => void },
 *   onClose?: () => void,
 * }} ToastOptions
 */

/**
 * Muestra un aviso y devuelve su id. `timeout` en ms (0 lo deja hasta que se
 * cierra); un error se anuncia con prioridad alta y no se va solo.
 * @param {import("react").ReactNode} title @param {ToastOptions} [options] @returns {string}
 */
export function toast(title, options = {}) {
  const { description, type = "info", timeout, id, action, onClose } = options;
  return manager.add({
    id,
    title,
    description,
    type,
    timeout: timeout ?? (type === "error" ? 0 : undefined),
    priority: type === "error" ? "high" : "low",
    onClose,
    actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
  });
}
/** @param {import("react").ReactNode} title @param {Omit<ToastOptions, "type">} [options] */
toast.info = (title, options) => toast(title, { ...options, type: "info" });
/** @param {import("react").ReactNode} title @param {Omit<ToastOptions, "type">} [options] */
toast.success = (title, options) => toast(title, { ...options, type: "success" });
/** @param {import("react").ReactNode} title @param {Omit<ToastOptions, "type">} [options] */
toast.error = (title, options) => toast(title, { ...options, type: "error" });
/** Cierra un aviso por su id. @param {string} id */
toast.dismiss = (id) => manager.close(id);

function ToastList() {
  const { toasts } = Base.useToastManager();
  return toasts.map((item) => (
    <Base.Root key={item.id} toast={item} className="agcs-toast">
      <Base.Content className="agcs-toast__content">
        <span className="agcs-toast__type">{LABELS[item.type] ?? LABELS.info}</span>
        {item.title ? <Base.Title className="agcs-toast__title" /> : null}
        {item.description ? <Base.Description className="agcs-toast__description" /> : null}
        {item.actionProps ? <Base.Action className="agcs-toast__action" /> : null}
      </Base.Content>
      <Base.Close className="agcs-toast__close" aria-label="Cerrar">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="square" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </Base.Close>
    </Base.Root>
  ));
}

/**
 * La región donde aparecen los avisos. Móntala una vez, cerca de la raíz.
 * @typedef {import("@base-ui/react/toast").Toast.Viewport.Props & {
 *   limit?: number,
 *   timeout?: number,
 *   container?: import("@base-ui/react/toast").Toast.Portal.Props["container"],
 * }} ToasterProps
 */
export const Toaster = forwardRef(
  /** @param {ToasterProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Toaster({ className, limit = 3, timeout = 5000, container, ...props }, ref) {
    return (
      <Base.Provider toastManager={manager} limit={limit} timeout={timeout}>
        <Base.Portal container={container}>
          <Base.Viewport aria-label="Avisos" {...props} ref={ref} className={withClass("agcs-toaster", className)}>
            <ToastList />
          </Base.Viewport>
        </Base.Portal>
      </Base.Provider>
    );
  },
);
