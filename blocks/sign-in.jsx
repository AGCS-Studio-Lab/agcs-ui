"use client";
// Pantalla base · Acceso (16.12.2026). Entrar a una app de AGCS, fuera del
// marco de la app.
//
// - Una columna de 400 px al centro, con el nombre de la app en el eyebrow.
// - Correo y contraseña con etiqueta visible y el autocompletado del
//   navegador (autoComplete). «Mostrar» deja ver la contraseña.
// - Lo que falta se dice en el campo. Si los datos no coinciden, el aviso
//   dice qué pasó y qué hacer, sin decir cuál de los dos falló.
// - Mientras entra, el botón dice «Entrando» con Spinner y no se puede
//   volver a enviar.
//
// `onSignIn` recibe { email, password } y devuelve una promesa: con un texto,
// ese es el error que se muestra; sin nada, la app sigue a su inicio.
import { useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert.jsx";
import { Button } from "../ui/button.jsx";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field.jsx";
import { Input } from "../ui/input.jsx";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "../ui/input-group.jsx";
import { PageActions, PageCentered, PageEyebrow, PageHeader, PageHeaderContent, PageTitle } from "../ui/page.jsx";
import { Spinner } from "../ui/spinner.jsx";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @param {{
 *   app?: string,
 *   onSignIn?: (values: { email: string, password: string }) => Promise<string | void> | string | void,
 * }} props
 */
export function SignInScreen({ app = "Management", onSignIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState(/** @type {{ email?: string, password?: string }} */ ({}));
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);
  const emailRef = useRef(/** @type {HTMLInputElement | null} */ (null));
  const passwordRef = useRef(/** @type {HTMLInputElement | null} */ (null));

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const found = {};
    if (!email.trim()) found.email = "Escribe tu correo.";
    else if (!EMAIL.test(email.trim())) found.email = "Escribe el correo completo, como nombre@empresa.com.";
    if (!password) found.password = "Escribe tu contraseña.";
    setErrors(found);
    setFailure("");
    if (found.email) { emailRef.current?.focus(); return; }
    if (found.password) { passwordRef.current?.focus(); return; }
    setPending(true);
    try {
      const message = await onSignIn?.({ email: email.trim(), password });
      if (message) {
        setFailure(message);
        setPassword("");
        passwordRef.current?.focus();
      }
    } catch {
      setFailure("No pudimos conectar con el servidor. Revisa tu conexión y vuelve a intentarlo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <PageCentered screen as="main">
      <PageHeader>
        <PageHeaderContent>
          <PageEyebrow highlight>AGCS · {app}</PageEyebrow>
          <PageTitle>Entrar</PageTitle>
        </PageHeaderContent>
      </PageHeader>

      {failure ? (
        <Alert variant="destructive">
          <AlertTitle>No pudimos entrar con esos datos</AlertTitle>
          <AlertDescription>{failure}</AlertDescription>
        </Alert>
      ) : null}

      <form noValidate onSubmit={submit} aria-label={`Entrar a ${app}`}>
        <FieldGroup>
          <Field data-invalid={errors.email ? true : undefined}>
            <FieldLabel htmlFor="acceso-correo">Correo</FieldLabel>
            <Input id="acceso-correo" ref={emailRef} type="email" autoComplete="email" inputMode="email" required
              value={email} onChange={(event) => setEmail(event.target.value)}
              aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "acceso-correo-error" : undefined} />
            <FieldError id="acceso-correo-error">{errors.email}</FieldError>
          </Field>
          <Field data-invalid={errors.password ? true : undefined}>
            <FieldLabel htmlFor="acceso-clave">Contraseña</FieldLabel>
            <InputGroup>
              <InputGroupInput id="acceso-clave" ref={passwordRef} type={show ? "text" : "password"}
                autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)}
                aria-invalid={errors.password ? true : undefined} aria-describedby={errors.password ? "acceso-clave-error" : undefined} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-pressed={show} onClick={() => setShow(!show)}>
                  {show ? "Ocultar" : "Mostrar"}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldError id="acceso-clave-error">{errors.password}</FieldError>
          </Field>
          <PageActions>
            <Button variant="primary" type="submit" aria-disabled={pending || undefined}>
              {pending ? <><Spinner aria-hidden="true" />Entrando</> : "Entrar"}
            </Button>
            <a className="agcs-link" href="/recuperar">Olvidé mi contraseña</a>
          </PageActions>
        </FieldGroup>
      </form>

      <p className="agcs-muted">¿No tienes cuenta? Pide una invitación a la administración de tu workspace.</p>
    </PageCentered>
  );
}
