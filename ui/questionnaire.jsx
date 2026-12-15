"use client";
// AGCS UI — Questionnaire v0.1. Preguntas de a una: elección única, varias,
// texto libre y preguntas que se pueden omitir. Es un <form>: cada pregunta
// es un <fieldset> con su <legend>, y todas quedan en el formulario (las
// otras, con `hidden`), así FormData trae todas las respuestas al enviar.
// Guardar, persistir y ramificar lo decide la app en `onSubmit`.
//
// Elección única: casilla cuadrada con un cuadro de tinta adentro (radio,
// sin círculos: radio 0). Varias: casilla como la de ui/checkbox.css. Filas de
// 44 px con hairline; la elegida, con borde de tinta. «Siguiente» valida la
// pregunta: si es obligatoria y no tiene respuesta, el error lo dice en
// texto (--text-error). Anterior es botón de ícono con tooltip y queda
// deshabilitado en la primera; Siguiente y Enviar son el botón principal,
// nunca a la vez. Sin lime. Importa ui/questionnaire.css y ui/button.css
// después de tokens/colors.css.
import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
} from "react";
import { cx } from "./utils.js";

/**
 * @typedef {{ name: string, required?: boolean, multiple?: boolean } & Record<string, unknown>} QuestionnaireItemConfig
 *
 * @typedef {object} QuestionnaireState
 * @property {string[]} order
 * @property {number} index
 * @property {Record<string, string[]>} answers
 * @property {Record<string, string>} texts
 * @property {Record<string, string>} errors
 * @property {import("react").MutableRefObject<Map<string, HTMLFieldSetElement | null>>} nodes
 * @property {(name: string) => { required: boolean, multiple: boolean }} config
 * @property {(name: string) => Partial<QuestionnaireItemConfig>} itemConfig
 * @property {(name: string, own: { required?: boolean, multiple?: boolean } | null) => void} register
 * @property {(name: string, value: string, multiple: boolean, checked: boolean) => void} choose
 * @property {(name: string, text: string, multiple: boolean) => void} setText
 * @property {() => void} next
 * @property {() => void} previous
 * @property {() => void} skip
 */

/** @type {import("react").Context<QuestionnaireState | null>} */
const QuestionnaireContext = createContext(/** @type {QuestionnaireState | null} */ (null));
/** @type {import("react").Context<{ name: string, required: boolean, multiple: boolean, descriptionId: string, errorId: string } | null>} */
const ItemContext = createContext(/** @type {any} */ (null));

/** @param {string} part */
function useQuestionnaire(part) {
  const state = useContext(QuestionnaireContext);
  if (!state) throw new Error(`${part} va dentro de <Questionnaire>.`);
  return state;
}

/** @param {string} part */
function useItem(part) {
  const item = useContext(ItemContext);
  if (!item) throw new Error(`${part} va dentro de <QuestionnaireItem>.`);
  return item;
}

/**
 * @typedef {Omit<import("react").FormHTMLAttributes<HTMLFormElement>, "onSubmit"> & {
 *   items: QuestionnaireItemConfig[],
 *   onSubmit?: (event: import("react").FormEvent<HTMLFormElement>) => void,
 *   index?: number,
 *   defaultIndex?: number,
 *   onIndexChange?: (index: number) => void,
 *   requiredMessage?: string,
 * }} QuestionnaireProps
 */

/**
 * El cuestionario. `items` da el orden y, si quieres, `required` y
 * `multiple` de cada pregunta. `index` y `onIndexChange` lo controlan desde
 * afuera; si no, `defaultIndex`. `onSubmit` llega solo cuando todas las
 * obligatorias tienen respuesta.
 */
export const Questionnaire = forwardRef(
  /** @param {QuestionnaireProps} props @param {import("react").ForwardedRef<HTMLFormElement>} ref */
  function Questionnaire({ items, onSubmit, index: indexProp, defaultIndex = 0, onIndexChange,
    requiredMessage = "Responde esta pregunta para seguir.", className, children, ...props }, ref) {
    const order = useMemo(() => items.map((item) => item.name), [items]);
    const [ownIndex, setOwnIndex] = useState(defaultIndex);
    const index = Math.max(0, Math.min(order.length - 1, indexProp ?? ownIndex));
    const [answers, setAnswers] = useState(/** @type {Record<string, string[]>} */ ({}));
    const [texts, setTexts] = useState(/** @type {Record<string, string>} */ ({}));
    const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
    // Lo que cada QuestionnaireItem dice de sí (required, multiple) manda
    // sobre `items`.
    const [own, setOwn] = useState(/** @type {Record<string, { required?: boolean, multiple?: boolean }>} */ ({}));
    const nodes = useRef(/** @type {Map<string, HTMLFieldSetElement | null>} */ (new Map()));
    const moved = useRef(false);

    const itemConfig = useCallback((/** @type {string} */ name) => items.find((item) => item.name === name) ?? {}, [items]);
    const config = (/** @type {string} */ name) => ({
      required: Boolean(own[name]?.required ?? itemConfig(name).required),
      multiple: Boolean(own[name]?.multiple ?? itemConfig(name).multiple),
    });
    const register = useCallback((/** @type {string} */ name, /** @type {{ required?: boolean, multiple?: boolean } | null} */ entry) => {
      setOwn((prev) => {
        if (!entry) {
          if (!(name in prev)) return prev;
          const { [name]: _gone, ...rest } = prev;
          return rest;
        }
        const current = prev[name];
        if (current && current.required === entry.required && current.multiple === entry.multiple) return prev;
        return { ...prev, [name]: entry };
      });
    }, []);

    const answered = (/** @type {string} */ name) => (answers[name]?.length ?? 0) > 0 || (texts[name] ?? "").trim() !== "";
    const clearError = (/** @type {string} */ name) => setErrors((prev) => {
      if (!(name in prev)) return prev;
      const { [name]: _gone, ...rest } = prev;
      return rest;
    });
    const valid = (/** @type {string} */ name) => {
      if (config(name).required && !answered(name)) {
        setErrors((prev) => ({ ...prev, [name]: requiredMessage }));
        return false;
      }
      clearError(name);
      return true;
    };
    const goTo = (/** @type {number} */ next) => {
      const clamped = Math.max(0, Math.min(order.length - 1, next));
      if (clamped === index) return;
      moved.current = true;
      if (indexProp === undefined) setOwnIndex(clamped);
      onIndexChange?.(clamped);
    };

    // Al cambiar de pregunta, el foco va a la nueva: el lector la anuncia.
    useEffect(() => {
      if (!moved.current) return;
      moved.current = false;
      nodes.current.get(order[index])?.focus();
    }, [index, order]);

    /** @type {QuestionnaireState} */
    const state = {
      order, index, answers, texts, errors, nodes, config, itemConfig, register,
      choose(name, value, multiple, checked) {
        setAnswers((prev) => {
          const current = prev[name] ?? [];
          const next = multiple ? (checked ? [...current.filter((v) => v !== value), value] : current.filter((v) => v !== value)) : [value];
          return { ...prev, [name]: next };
        });
        if (!multiple) setTexts((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
        if (checked) clearError(name);
      },
      setText(name, text, multiple) {
        setTexts((prev) => ({ ...prev, [name]: text }));
        if (!multiple && text) setAnswers((prev) => (prev[name]?.length ? { ...prev, [name]: [] } : prev));
        if (text.trim()) clearError(name);
      },
      next() {
        if (valid(order[index])) goTo(index + 1);
      },
      previous() {
        goTo(index - 1);
      },
      skip() {
        const name = order[index];
        setAnswers((prev) => ({ ...prev, [name]: [] }));
        setTexts((prev) => ({ ...prev, [name]: "" }));
        clearError(name);
        goTo(index + 1);
      },
    };

    return (
      <QuestionnaireContext.Provider value={state}>
        <form {...props} ref={ref} noValidate className={cx("agcs-questionnaire", className)}
          onSubmit={(event) => {
            // Enter antes de la última pregunta avanza en vez de enviar.
            if (index < order.length - 1) {
              event.preventDefault();
              state.next();
              return;
            }
            const missing = order.findIndex((name) => config(name).required && !answered(name));
            if (missing !== -1) {
              event.preventDefault();
              setErrors((prev) => ({ ...prev, [order[missing]]: requiredMessage }));
              goTo(missing);
              return;
            }
            onSubmit?.(event);
          }}>
          {children}
        </form>
      </QuestionnaireContext.Provider>
    );
  },
);

/**
 * Una pregunta. Solo se ve la activa; las otras quedan en el formulario.
 * @typedef {Omit<import("react").FieldsetHTMLAttributes<HTMLFieldSetElement>, "name"> & {
 *   name: string,
 *   required?: boolean,
 *   multiple?: boolean,
 * }} QuestionnaireItemProps
 */
export const QuestionnaireItem = forwardRef(
  /** @param {QuestionnaireItemProps} props @param {import("react").ForwardedRef<HTMLFieldSetElement>} ref */
  function QuestionnaireItem({ name, required, multiple, className, children, ...props }, ref) {
    const q = useQuestionnaire("QuestionnaireItem");
    const base = useId();
    const fromItems = q.itemConfig(name);
    const resolved = {
      required: Boolean(required ?? fromItems.required),
      multiple: Boolean(multiple ?? fromItems.multiple),
    };
    const { register } = q;
    useEffect(() => {
      register(name, { required, multiple });
      return () => register(name, null);
    }, [register, name, required, multiple]);
    const active = q.order[q.index] === name;
    const error = q.errors[name];
    const item = { name, ...resolved, descriptionId: `${base}-description`, errorId: `${base}-error` };
    return (
      <ItemContext.Provider value={item}>
        <fieldset {...props} tabIndex={-1} hidden={!active} data-active={active || undefined}
          aria-describedby={`${item.descriptionId} ${item.errorId}`} aria-invalid={error ? true : undefined}
          ref={(element) => {
            if (element) q.nodes.current.set(name, element);
            else q.nodes.current.delete(name);
            if (typeof ref === "function") ref(element);
            else if (ref) ref.current = element;
          }}
          className={cx("agcs-questionnaire__item", className)}>
          {children}
        </fieldset>
      </ItemContext.Provider>
    );
  },
);

/** La pregunta. Es el <legend>: va primero dentro de QuestionnaireItem. @param {import("react").HTMLAttributes<HTMLLegendElement>} props */
export function QuestionnaireTitle({ className, ...props }) {
  return <legend {...props} className={cx("agcs-questionnaire__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function QuestionnaireDescription({ className, ...props }) {
  const item = useItem("QuestionnaireDescription");
  return <p id={item.descriptionId} {...props} className={cx("agcs-questionnaire__description", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function QuestionnaireChoices({ className, ...props }) {
  return <div {...props} className={cx("agcs-questionnaire__choices", className)} />;
}

/**
 * Una opción. Única: radio; con `multiple`: casilla.
 * @param {{ value: string, disabled?: boolean, className?: string, children?: import("react").ReactNode }} props
 */
export function QuestionnaireChoice({ value, disabled = false, className, children }) {
  const q = useQuestionnaire("QuestionnaireChoice");
  const item = useItem("QuestionnaireChoice");
  const checked = (q.answers[item.name] ?? []).includes(value);
  return (
    <label className={cx("agcs-questionnaire__choice", className)} data-checked={checked || undefined}
      data-disabled={disabled || undefined}>
      <input type={item.multiple ? "checkbox" : "radio"} name={item.name} value={value} checked={checked}
        disabled={disabled} className="agcs-questionnaire__control"
        onChange={(event) => q.choose(item.name, value, item.multiple, event.currentTarget.checked)} />
      <span className="agcs-questionnaire__box" data-kind={item.multiple ? "checkbox" : "radio"} aria-hidden="true" />
      <span className="agcs-questionnaire__label">{children}</span>
    </label>
  );
}

/**
 * Otra respuesta, escrita. En una pregunta de elección única reemplaza a la
 * opción elegida. Necesita nombre: `aria-label`, una etiqueta visible o
 * `aria-labelledby`.
 */
export const QuestionnaireInput = forwardRef(
  /** @param {Omit<import("react").InputHTMLAttributes<HTMLInputElement>, "value" | "name">} props @param {import("react").ForwardedRef<HTMLInputElement>} ref */
  function QuestionnaireInput({ className, onChange, ...props }, ref) {
    const q = useQuestionnaire("QuestionnaireInput");
    const item = useItem("QuestionnaireInput");
    const text = q.texts[item.name] ?? "";
    return (
      <input type="text" {...props} ref={ref} name={text.trim() ? item.name : undefined} value={text}
        className={cx("agcs-questionnaire__input", className)}
        onChange={(event) => {
          onChange?.(event);
          q.setText(item.name, event.currentTarget.value, item.multiple);
        }} />
    );
  },
);

/** Por qué no se puede seguir. Se anuncia al aparecer. @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function QuestionnaireError({ className, children, ...props }) {
  const q = useQuestionnaire("QuestionnaireError");
  const item = useItem("QuestionnaireError");
  return (
    <p {...props} id={item.errorId} aria-live="polite" className={cx("agcs-questionnaire__error", className)}>
      {q.errors[item.name] ? (children ?? q.errors[item.name]) : null}
    </p>
  );
}

/**
 * «Pregunta 2 de 5» y una barra en tinta. `label(posición, total)` cambia
 * el texto.
 * @param {import("react").HTMLAttributes<HTMLDivElement> & { label?: (position: number, total: number) => string }} props
 */
export function QuestionnaireProgress({ label, className, ...props }) {
  const q = useQuestionnaire("QuestionnaireProgress");
  const position = q.index + 1;
  const total = q.order.length;
  return (
    <div {...props} className={cx("agcs-questionnaire__progress", className)}>
      <span className="agcs-questionnaire__count">{label ? label(position, total) : `Pregunta ${position} de ${total}`}</span>
      <span className="agcs-questionnaire__bar" role="progressbar" aria-label="Progreso del cuestionario"
        aria-valuemin={1} aria-valuemax={total} aria-valuenow={position}>
        <span className="agcs-questionnaire__fill" style={{ width: `${(position / total) * 100}%` }} />
      </span>
    </div>
  );
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function QuestionnaireActions({ className, ...props }) {
  return <div {...props} className={cx("agcs-questionnaire__actions", className)} />;
}

/**
 * Botón de ícono con tooltip; deshabilitado en la primera pregunta.
 * `label` cambia su nombre («Pregunta anterior»).
 */
export const QuestionnairePrevious = forwardRef(
  /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement> & { label?: string }} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function QuestionnairePrevious({ label = "Pregunta anterior", className, children, onClick, ...props }, ref) {
    const q = useQuestionnaire("QuestionnairePrevious");
    return (
      <button type="button" {...props} ref={ref} aria-label={label} data-tip={label} data-tip-align="start"
        disabled={props.disabled ?? q.index === 0}
        className={cx("agcs-button agcs-button--icon agcs-questionnaire__previous", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) q.previous();
        }}>
        {children ?? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="square" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        )}
      </button>
    );
  },
);

/** Omitir: solo en preguntas que no son obligatorias ni la última. */
export const QuestionnaireSkip = forwardRef(
  /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function QuestionnaireSkip({ className, children = "Omitir", onClick, ...props }, ref) {
    const q = useQuestionnaire("QuestionnaireSkip");
    const last = q.index === q.order.length - 1;
    const required = q.config(q.order[q.index]).required;
    return (
      <button type="button" {...props} ref={ref} hidden={last || required} className={cx("agcs-button", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) q.skip();
        }}>
        {children}
      </button>
    );
  },
);

/** Siguiente: valida la pregunta y avanza. No aparece en la última. */
export const QuestionnaireNext = forwardRef(
  /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function QuestionnaireNext({ className, children = "Siguiente", onClick, ...props }, ref) {
    const q = useQuestionnaire("QuestionnaireNext");
    return (
      <button type="button" {...props} ref={ref} hidden={q.index === q.order.length - 1}
        className={cx("agcs-button agcs-button--primary", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) q.next();
        }}>
        {children}
      </button>
    );
  },
);

/** Enviar: solo en la última pregunta. */
export const QuestionnaireSubmit = forwardRef(
  /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function QuestionnaireSubmit({ className, children = "Enviar", ...props }, ref) {
    const q = useQuestionnaire("QuestionnaireSubmit");
    return (
      <button type="submit" {...props} ref={ref} hidden={q.index !== q.order.length - 1}
        className={cx("agcs-button agcs-button--primary", className)}>
        {children}
      </button>
    );
  },
);
