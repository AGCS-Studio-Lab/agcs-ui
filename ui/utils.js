// AGCS UI — utilidades de los componentes. Sin dependencias.
// Copiado por el registro (@agcs/utils) junto a cada componente que lo usa.

/**
 * Une clases y descarta las vacías.
 * @param {Array<string | false | null | undefined>} parts
 */
export function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

/**
 * La clase de un componente de Base UI: la nuestra primero y después la de la
 * app, que puede ser texto o una función del estado.
 * @template S
 * @param {string} base
 * @param {string | ((state: S) => string | undefined) | undefined} className
 * @returns {string | ((state: S) => string)}
 */
export function withClass(base, className) {
  if (typeof className === "function") return (state) => cx(base, className(state));
  return cx(base, className);
}
