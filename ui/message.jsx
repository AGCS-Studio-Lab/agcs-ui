// AGCS UI — Message v0.1. Un mensaje de una conversación: la fila con su
// avatar, su encabezado (quién y cuándo, en mono) y su pie (estado o
// acciones). La superficie del mensaje es Bubble (ui/bubble.jsx); el avatar
// lo pone la app. `align="end"` lo lleva a la derecha, para los mensajes de
// la persona. Sin lime, radio 0. Importa ui/message.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement>} DivProps
 * @typedef {DivProps & { align?: "start" | "end" }} MessageProps
 */

export const Message = forwardRef(
  /** @param {MessageProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Message({ align = "start", className, ...props }, ref) {
    return <div {...props} ref={ref} data-align={align} className={cx("agcs-message", className)} />;
  },
);

/** Mensajes seguidos de quien escribe: van juntos, con menos aire entre ellos. */
export const MessageGroup = forwardRef(
  /** @param {DivProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageGroup({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-message-group", className)} />;
  },
);

/** La ranura del avatar, abajo del mensaje. */
export const MessageAvatar = forwardRef(
  /** @param {DivProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageAvatar({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-message__avatar", className)} />;
  },
);

/** Encabezado, superficie y pie del mensaje. */
export const MessageContent = forwardRef(
  /** @param {DivProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageContent({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-message__content", className)} />;
  },
);

/** Sobre el mensaje: quién lo escribe y cuándo. */
export const MessageHeader = forwardRef(
  /** @param {DivProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageHeader({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-message__header", className)} />;
  },
);

/** Bajo el mensaje: estado o acciones. */
export const MessageFooter = forwardRef(
  /** @param {DivProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MessageFooter({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-message__footer", className)} />;
  },
);
