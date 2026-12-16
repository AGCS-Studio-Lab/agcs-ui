"use client";
// Pantalla base · Ajustes (16.12.2026). Los ajustes de la cuenta en
// secciones, de lo frecuente a lo irreversible.
//
// - Una columna de 720 px como mucho; cada sección con su título y una línea
//   que dice para qué sirve.
// - Los datos que se escriben se guardan con su botón; el resultado se dice
//   junto al botón, donde ocurrió (nada de avisos que se van solos).
// - Un interruptor aplica el cambio al momento y lleva escrito su estado
//   («Activado» o «Desactivado»).
// - Opciones excluyentes con RadioGroup; zona horaria con Select.
// - Lo irreversible va al final y pide confirmación con AlertDialog, que dice
//   la consecuencia (ux-rules.md §5).
//
// Los datos son de ejemplo. Conecta cada cambio con tu API.
import { useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../ui/alert-dialog.jsx";
import { Button } from "../ui/button.jsx";
import {
  Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldTitle,
} from "../ui/field.jsx";
import { Input } from "../ui/input.jsx";
import {
  PageActions, PageBody, PageEyebrow, PageHeader, PageHeaderContent, PageSection, PageSectionDescription,
  PageSectionHeader, PageSectionTitle, PageTitle,
} from "../ui/page.jsx";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group.jsx";
import { Select } from "../ui/select.jsx";
import { Switch } from "../ui/switch.jsx";

export const TIME_ZONES = [
  { value: "America/Mexico_City", label: "Ciudad de México (GMT−6)" },
  { value: "America/Bogota", label: "Bogotá (GMT−5)" },
  { value: "America/Santiago", label: "Santiago (GMT−3)" },
];

export const NOTIFICATIONS = [
  { key: "guardrail", label: "Aviso cuando un guardrail se cruza", description: "Llega al momento, por correo y en la app." },
  { key: "checkin", label: "Recordatorio de check-in", description: "El día anterior a cada check-in de tus bets." },
  { key: "weekly", label: "Resumen semanal", description: "Los lunes a las 8:00, con lo que cambió en el portafolio." },
];

/**
 * @param {{
 *   profile?: { name: string, email: string, timeZone: string, start: string },
 *   onLeave?: () => void,
 * }} props
 */
export function SettingsScreen({
  profile = { name: "Ana Torres", email: "ana.torres@ejemplo.com", timeZone: "America/Mexico_City", start: "inicio" },
  onLeave,
}) {
  const [name, setName] = useState(profile.name);
  const [timeZone, setTimeZone] = useState(profile.timeZone);
  const [start, setStart] = useState(profile.start);
  const [saved, setSaved] = useState("");
  const [nameError, setNameError] = useState("");
  const [notify, setNotify] = useState({ guardrail: true, checkin: true, weekly: false });
  const [left, setLeft] = useState(false);

  function saveProfile(event) {
    event.preventDefault();
    if (!name.trim()) {
      setNameError("Escribe tu nombre: así te ven en los bets y los check-ins.");
      setSaved("");
      return;
    }
    setNameError("");
    setSaved(`Guardado: ${name.trim()}, ${TIME_ZONES.find((zone) => zone.value === timeZone)?.label}.`);
  }

  return (
    <PageBody width="narrow">
      <PageHeader>
        <PageHeaderContent>
          <PageEyebrow>Cuenta · {profile.email}</PageEyebrow>
          <PageTitle>Ajustes</PageTitle>
        </PageHeaderContent>
      </PageHeader>

      <PageSection>
        <PageSectionHeader>
          <PageSectionTitle>Perfil</PageSectionTitle>
          <PageSectionDescription>Cómo te ven las demás personas del workspace.</PageSectionDescription>
        </PageSectionHeader>
        <form noValidate onSubmit={saveProfile} aria-label="Perfil">
          <FieldGroup>
            <Field data-invalid={nameError ? true : undefined}>
              <FieldLabel htmlFor="ajustes-nombre" required>Nombre</FieldLabel>
              <Input id="ajustes-nombre" required autoComplete="name" value={name}
                aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? "ajustes-nombre-error" : undefined}
                onChange={(event) => { setName(event.target.value); setSaved(""); }} />
              <FieldError id="ajustes-nombre-error">{nameError}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="ajustes-correo">Correo</FieldLabel>
              <Input id="ajustes-correo" value={profile.email} readOnly aria-describedby="ajustes-correo-ayuda" />
              <FieldDescription id="ajustes-correo-ayuda">Lo cambia la administración del workspace.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="ajustes-zona">Zona horaria</FieldLabel>
              <Select id="ajustes-zona" options={TIME_ZONES} value={timeZone}
                onChange={(value) => { setTimeZone(value ?? profile.timeZone); setSaved(""); }} />
            </Field>
            <PageActions>
              <Button variant="primary" type="submit">Guardar perfil</Button>
              <p className="agcs-muted" role="status">{saved}</p>
            </PageActions>
          </FieldGroup>
        </form>
      </PageSection>

      <PageSection>
        <PageSectionHeader>
          <PageSectionTitle>Avisos</PageSectionTitle>
          <PageSectionDescription>Se aplican al momento.</PageSectionDescription>
        </PageSectionHeader>
        <FieldGroup>
          {NOTIFICATIONS.map((item) => (
            <Field key={item.key} orientation="horizontal">
              <FieldContent>
                <FieldTitle id={`ajustes-aviso-${item.key}`}>{item.label}</FieldTitle>
                <FieldDescription id={`ajustes-aviso-${item.key}-ayuda`}>{item.description}</FieldDescription>
              </FieldContent>
              <Switch checked={notify[item.key]} aria-labelledby={`ajustes-aviso-${item.key}`}
                aria-describedby={`ajustes-aviso-${item.key}-ayuda`}
                onChange={(next) => setNotify((all) => ({ ...all, [item.key]: next }))} />
            </Field>
          ))}
        </FieldGroup>
      </PageSection>

      <PageSection>
        <PageSectionHeader>
          <PageSectionTitle>Al entrar</PageSectionTitle>
          <PageSectionDescription>La pantalla que abre la app cuando inicias sesión.</PageSectionDescription>
        </PageSectionHeader>
        <RadioGroup aria-label="Pantalla al entrar" value={start} onValueChange={setStart}>
          <RadioGroupItem value="inicio">Inicio, con los indicadores del portafolio</RadioGroupItem>
          <RadioGroupItem value="bets">La lista de bets</RadioGroupItem>
          <RadioGroupItem value="check-ins">Mis check-ins de la semana</RadioGroupItem>
        </RadioGroup>
      </PageSection>

      <PageSection>
        <PageSectionHeader>
          <PageSectionTitle>Salir del workspace</PageSectionTitle>
          <PageSectionDescription>
            Dejas de ver el portafolio de Studio. Tus bets quedan con su DRI hasta que alguien los reasigne.
          </PageSectionDescription>
        </PageSectionHeader>
        {left ? (
          <p className="agcs-p" role="status">Saliste de Studio. Para volver, pide una invitación a la administración.</p>
        ) : (
          <PageActions>
            <AlertDialog>
              <AlertDialogTrigger>Salir de Studio</AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Salir del workspace Studio?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Dejas de ver su portafolio y sus check-ins. Para volver, alguien de la administración tiene que invitarte.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel />
                  <AlertDialogAction variant="destructive" onClick={() => { setLeft(true); onLeave?.(); }}>
                    Salir de Studio
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </PageActions>
        )}
      </PageSection>
    </PageBody>
  );
}
