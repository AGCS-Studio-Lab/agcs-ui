"use client";
// Pantalla base · Formulario (16.12.2026). Crear o editar un registro.
//
// - Una columna de 720 px como mucho, en grupos con leyenda (FieldSet).
// - Cada campo con etiqueta visible; los obligatorios lo dicen. La ayuda va
//   debajo del campo, enlazada con aria-describedby.
// - El botón de enviar nunca se deshabilita: al enviar con datos que faltan,
//   arriba aparece un resumen que dice cuántos faltan y enlaza a cada campo,
//   y recibe el foco. Desde ahí, cada campo valida al cambiar (ux-rules.md §5).
//   El error dice qué falta y cómo resolverlo, no solo «inválido».
// - Fechas con DateField y opciones con Select, nunca los del navegador.
// - Cancelar vuelve sin guardar; Crear es el principal, en tinta.
//
// Los datos son de ejemplo. Conecta `onSubmit` con tu API.
import { useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert.jsx";
import { Button } from "../ui/button.jsx";
import { DateField } from "../ui/date-field.jsx";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "../ui/field.jsx";
import { Input } from "../ui/input.jsx";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../ui/input-group.jsx";
import { PageActions, PageBack, PageBody, PageEyebrow, PageHeader, PageHeaderContent, PageTitle } from "../ui/page.jsx";
import { Select } from "../ui/select.jsx";
import { Textarea } from "../ui/textarea.jsx";

export const PEOPLE = ["Ana Torres", "Diego Paz", "Luis Méndez", "Sofía Ruiz"].map((name) => ({ value: name, label: name }));
export const STAGES = ["Prototype", "Experiment", "Validate", "Escalamiento"].map((stage) => ({ value: stage, label: stage }));
export const MARKETS = ["México", "Colombia", "Chile"].map((market) => ({ value: market, label: market }));

const EMPTY = { name: "", hypothesis: "", stage: "Prototype", dri: "", market: "", start: "", end: "", guardrail: "", budget: "" };

// En el orden de la pantalla: el resumen de errores lo sigue.
const FIELDS = {
  name: "Nombre del bet",
  hypothesis: "Hipótesis",
  guardrail: "Guardrail",
  dri: "DRI",
  market: "Mercado",
  start: "Inicio",
  end: "Cierre previsto",
  budget: "Inversión",
};

/** Lo que falta o está mal, campo por campo. */
export function validate(values) {
  /** @type {Record<string, string>} */
  const errors = {};
  if (!values.name.trim()) errors.name = "Escribe el nombre del bet.";
  else if (values.name.trim().length > 80) errors.name = `Usa 80 caracteres como mucho; hoy tiene ${values.name.trim().length}.`;
  if (!values.hypothesis.trim()) errors.hypothesis = "Escribe la hipótesis: qué cambia, cuánto y con qué límite.";
  if (!values.guardrail.trim()) errors.guardrail = "Escribe el límite que no se puede cruzar.";
  if (!values.dri) errors.dri = "Elige a la persona responsable.";
  if (!values.market) errors.market = "Elige el mercado del bet.";
  if (!values.start) errors.start = "Escribe la fecha de inicio como dd/mm/aaaa.";
  if (values.end && values.start && values.end < values.start) errors.end = "El cierre va después del inicio.";
  if (values.budget && !/^\d+(\.\d{1,2})?$/.test(values.budget.replace(/,/g, ""))) {
    errors.budget = "Escribe solo la cifra en pesos, por ejemplo 260,000.";
  }
  return errors;
}

/** @param {{ onSubmit?: (values: typeof EMPTY) => void, initial?: Partial<typeof EMPTY> }} props */
export function FormScreen({ onSubmit, initial }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const summary = useRef(/** @type {HTMLDivElement | null} */ (null));
  const errors = tried ? validate(values) : {};
  const missing = Object.keys(errors);

  const set = (key) => (value) => { setSaved(false); setValues((all) => ({ ...all, [key]: value })); };
  const text = (key) => (event) => set(key)(event.target.value);
  /** Props de error y ayuda de un campo. */
  const field = (key, help) => ({
    id: `bet-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": [help && `bet-${key}-ayuda`, errors[key] && `bet-${key}-error`].filter(Boolean).join(" ") || undefined,
  });
  const error = (key) => <FieldError id={`bet-${key}-error`} role={undefined}>{errors[key]}</FieldError>;

  function submit(event) {
    event.preventDefault();
    setTried(true);
    const found = validate(values);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setSaved(true);
    onSubmit?.(values);
  }

  return (
    <PageBody width="narrow">
      <PageHeader>
        <PageHeaderContent>
          <PageBack href="/bets">Bets</PageBack>
          <PageEyebrow>Portafolio · Nuevo bet</PageEyebrow>
          <PageTitle>Nuevo bet</PageTitle>
        </PageHeaderContent>
      </PageHeader>

      {missing.length ? (
        <Alert variant="destructive" ref={summary} tabIndex={-1}>
          <AlertTitle>{missing.length === 1 ? "Falta un dato para crear el bet" : `Faltan ${missing.length} datos para crear el bet`}</AlertTitle>
          <AlertDescription>
            <ul className="agcs-list">
              {missing.map((key) => (
                <li key={key}><a className="agcs-link" href={`#bet-${key}`}>{FIELDS[key]}</a>: {errors[key]}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : saved ? (
        <Alert variant="info">
          <AlertTitle>«{values.name.trim()}» quedó creado</AlertTitle>
          <AlertDescription>Está en {values.stage}, con {values.dri} como DRI. El primer check-in es la próxima semana.</AlertDescription>
        </Alert>
      ) : null}

      <form noValidate onSubmit={submit} aria-label="Nuevo bet">
        <FieldGroup>
          <FieldSet>
            <FieldLegend>La apuesta</FieldLegend>
            <Field data-invalid={errors.name ? true : undefined}>
              <FieldLabel htmlFor="bet-name" required>Nombre del bet</FieldLabel>
              <Input {...field("name", true)} required value={values.name} onChange={text("name")} autoComplete="off" />
              <FieldDescription id="bet-name-ayuda">Corto y concreto: lo que cambia, no el área.</FieldDescription>
              {error("name")}
            </Field>
            <Field data-invalid={errors.hypothesis ? true : undefined}>
              <FieldLabel htmlFor="bet-hypothesis" required>Hipótesis</FieldLabel>
              <Textarea {...field("hypothesis", true)} required value={values.hypothesis} onChange={text("hypothesis")} />
              <FieldDescription id="bet-hypothesis-ayuda">«Si …, entonces … sin que …». Con cifras.</FieldDescription>
              {error("hypothesis")}
            </Field>
            <Field data-invalid={errors.guardrail ? true : undefined}>
              <FieldLabel htmlFor="bet-guardrail" required>Guardrail</FieldLabel>
              <Input {...field("guardrail", true)} required value={values.guardrail} onChange={text("guardrail")} />
              <FieldDescription id="bet-guardrail-ayuda">El límite que, si se cruza, obliga a decidir. Por ejemplo: costo de adquisición menor a $600.</FieldDescription>
              {error("guardrail")}
            </Field>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Responsable y fechas</FieldLegend>
            <Field>
              <FieldLabel htmlFor="bet-stage">Etapa</FieldLabel>
              <Select id="bet-stage" options={STAGES} value={values.stage} onChange={(value) => set("stage")(value ?? "Prototype")} />
            </Field>
            <Field data-invalid={errors.dri ? true : undefined}>
              <FieldLabel htmlFor="bet-dri" required>DRI</FieldLabel>
              <Select {...field("dri")} required options={PEOPLE} placeholder="Elige a una persona" value={values.dri}
                onChange={(value) => set("dri")(value ?? "")} />
              {error("dri")}
            </Field>
            <Field data-invalid={errors.market ? true : undefined}>
              <FieldLabel htmlFor="bet-market" required>Mercado</FieldLabel>
              <Select {...field("market")} required options={MARKETS} placeholder="Elige un mercado" value={values.market}
                onChange={(value) => set("market")(value ?? "")} />
              {error("market")}
            </Field>
            <Field data-invalid={errors.start ? true : undefined}>
              <FieldLabel htmlFor="bet-start" required>Inicio</FieldLabel>
              <DateField {...field("start")} required value={values.start} onChange={set("start")} />
              {error("start")}
            </Field>
            <Field data-invalid={errors.end ? true : undefined}>
              <FieldLabel htmlFor="bet-end">Cierre previsto</FieldLabel>
              <DateField {...field("end", true)} min={values.start || undefined} value={values.end} onChange={set("end")} />
              <FieldDescription id="bet-end-ayuda">Opcional. Sin fecha, el bet sigue hasta que un check-in lo cierre.</FieldDescription>
              {error("end")}
            </Field>
            <Field data-invalid={errors.budget ? true : undefined}>
              <FieldLabel htmlFor="bet-budget">Inversión</FieldLabel>
              <InputGroup>
                <InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
                <InputGroupInput {...field("budget", true)} inputMode="decimal" value={values.budget} onChange={text("budget")} />
                <InputGroupAddon align="inline-end"><InputGroupText>MXN</InputGroupText></InputGroupAddon>
              </InputGroup>
              <FieldDescription id="bet-budget-ayuda">Opcional. Lo aprobado para este trimestre.</FieldDescription>
              {error("budget")}
            </Field>
          </FieldSet>

          <PageActions>
            <Button variant="primary" type="submit">Crear bet</Button>
            <Button href="/bets">Cancelar</Button>
          </PageActions>
        </FieldGroup>
      </form>
    </PageBody>
  );
}
