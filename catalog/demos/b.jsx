// Muestras del catálogo: lote B (formularios y contenido: Button, Input,
// Textarea, Label, Field, Input Group, Button Group, Kbd, Separator, Badge,
// Card, Alert, Aspect Ratio, Skeleton, Spinner, Typography, Empty, Item,
// Table, Breadcrumb y Pagination).
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "../../ui/alert.jsx";
import { AspectRatio } from "../../ui/aspect-ratio.jsx";
import { Badge } from "../../ui/badge.jsx";
import {
  Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "../../ui/breadcrumb.jsx";
import { Button } from "../../ui/button.jsx";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../../ui/button-group.jsx";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../ui/card.jsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../../ui/empty.jsx";
import {
  Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet,
} from "../../ui/field.jsx";
import { Input } from "../../ui/input.jsx";
import {
  InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText,
} from "../../ui/input-group.jsx";
import {
  Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle,
} from "../../ui/item.jsx";
import { Kbd, KbdGroup } from "../../ui/kbd.jsx";
import { Label } from "../../ui/label.jsx";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "../../ui/pagination.jsx";
import { Separator } from "../../ui/separator.jsx";
import { Skeleton } from "../../ui/skeleton.jsx";
import { Spinner } from "../../ui/spinner.jsx";
import { Switch } from "../../ui/switch.jsx";
import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "../../ui/table.jsx";
import { Textarea } from "../../ui/textarea.jsx";

/** Los enlaces de muestra no navegan: el catálogo es una sola página. */
const stay = (/** @type {import("react").SyntheticEvent} */ event) => event.preventDefault();

/** Íconos de función: trazo de 1,5 px en tinta, como Lucide (SKILL.md §9). */
function Icon({ d, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const ICON = {
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  close: "M6 6l12 12M18 6L6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  copy: "M8 8h12v12H8zM16 8V4H4v12h4",
  next: "M9 6l6 6-6 6",
  previous: "M15 6l-6 6 6 6",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7v1",
  warn: "M12 3l10 18H2L12 3zM12 10v5M12 18v1",
  folder: "M3 6h7l2 2h9v12H3z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  process: "M4 6h6v6H4zM14 12h6v6h-6zM10 9h4v6",
};

const stack = { display: "flex", flexDirection: "column", gap: 8 };
const fieldWidth = { ...stack, width: 280 };

/* ---- Button ---------------------------------------------------------- */
function ButtonDemo() {
  return (
    <>
      <Button variant="primary">Guardar cambios</Button>
      <Button>Cancelar</Button>
      <Button variant="ghost" size="icon" aria-label="Editar la factura F-2041" data-tip="Editar">
        <Icon d={ICON.pencil} />
      </Button>
      <Button size="icon" aria-label="Página siguiente" data-tip="Página siguiente">
        <Icon d={ICON.next} />
      </Button>
      <Button href="#" onClick={stay}>← Incubation Labs</Button>
      <Button variant="primary" disabled aria-busy="true"><Spinner /> Guardando</Button>
      <Button disabled>Exportar</Button>
    </>
  );
}

/* ---- Input ----------------------------------------------------------- */
function InputDemo() {
  const [name, setName] = useState("");
  return (
    <>
      <div style={fieldWidth}>
        <Label htmlFor="b-input-name">Nombre del proyecto</Label>
        <Input id="b-input-name" placeholder="Apertura de cuenta digital" value={name}
          onChange={(event) => setName(event.target.value)} />
      </div>
      <div style={fieldWidth}>
        <Label htmlFor="b-input-mail">Correo del responsable</Label>
        <Input id="b-input-mail" type="email" defaultValue="ana.perez@" aria-invalid="true"
          aria-describedby="b-input-mail-error" />
        <span id="b-input-mail-error" style={{ fontSize: 13, color: "var(--text-error)" }}>
          Falta el dominio después de la arroba.
        </span>
      </div>
      <div style={fieldWidth}>
        <Label htmlFor="b-input-ws">Workspace</Label>
        <Input id="b-input-ws" defaultValue="AGCS Studio" disabled />
      </div>
      <div style={fieldWidth}>
        <Label htmlFor="b-input-folio">Folio</Label>
        <Input id="b-input-folio" defaultValue="F-2041" readOnly />
      </div>
    </>
  );
}

/* ---- Textarea -------------------------------------------------------- */
function TextareaDemo() {
  return (
    <>
      <div style={{ ...stack, width: 360 }}>
        <Label htmlFor="b-textarea-notes">Notas de la reunión</Label>
        <Textarea id="b-textarea-notes" placeholder="Acuerdos, responsables y fechas" />
      </div>
      <div style={{ ...stack, width: 360 }}>
        <Label htmlFor="b-textarea-closed">Resumen del cierre</Label>
        <Textarea id="b-textarea-closed" disabled defaultValue="El trimestre cerró con 3 de 4 resultados en On-track." />
      </div>
    </>
  );
}

/* ---- Label ----------------------------------------------------------- */
function LabelDemo() {
  return (
    <>
      <div style={fieldWidth}>
        <Label htmlFor="b-label-client" required>Cliente</Label>
        <Input id="b-label-client" required placeholder="Grupo Norte" />
      </div>
      <div style={fieldWidth}>
        <Label htmlFor="b-label-ref">Referencia interna</Label>
        <Input id="b-label-ref" placeholder="Opcional" />
      </div>
    </>
  );
}

/* ---- Field ----------------------------------------------------------- */
function FieldDemo() {
  const [send, setSend] = useState(true);
  const [rfc, setRfc] = useState("GNO0102");
  const invalid = rfc.length < 12 || rfc.length > 13;
  return (
    <form style={{ width: 480 }} onSubmit={stay}>
      <FieldSet>
        <FieldLegend>Datos de facturación</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="b-field-name" required>Razón social</FieldLabel>
            <Input id="b-field-name" defaultValue="Grupo Norte S.A. de C.V." required />
          </Field>
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="b-field-rfc" required>RFC</FieldLabel>
            <Input id="b-field-rfc" value={rfc} onChange={(event) => setRfc(event.target.value.toUpperCase())}
              aria-invalid={invalid || undefined} required
              aria-describedby={invalid ? "b-field-rfc-help b-field-rfc-error" : "b-field-rfc-help"} />
            <FieldDescription id="b-field-rfc-help">Como aparece en la constancia de situación fiscal.</FieldDescription>
            <FieldError id="b-field-rfc-error">
              {invalid ? "El RFC tiene 12 o 13 caracteres. Revisa que no falte la homoclave." : null}
            </FieldError>
          </Field>
          <FieldSeparator>Envío</FieldSeparator>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel id="b-field-send" htmlFor="b-field-send-switch">Enviar la factura por correo</FieldLabel>
              <FieldDescription>Se manda al contacto de cobranza al timbrarla.</FieldDescription>
            </FieldContent>
            <Switch id="b-field-send-switch" checked={send} onChange={setSend} aria-labelledby="b-field-send" />
          </Field>
        </FieldGroup>
      </FieldSet>
      <div style={{ marginTop: 24 }}>
        <Button variant="primary" type="submit">Guardar datos</Button>
      </div>
    </form>
  );
}

/* ---- Input Group ----------------------------------------------------- */
function InputGroupDemo() {
  const [query, setQuery] = useState("");
  return (
    <>
      <InputGroup style={{ width: 360 }}>
        <InputGroupAddon><Icon d={ICON.search} /></InputGroupAddon>
        <InputGroupInput aria-label="Buscar proyectos" placeholder="Buscar proyectos" value={query}
          onChange={(event) => setQuery(event.target.value)} />
        <InputGroupAddon align="inline-end">
          {query ? (
            <InputGroupButton size="icon" aria-label="Borrar la búsqueda" onClick={() => setQuery("")}>
              <Icon d={ICON.close} />
            </InputGroupButton>
          ) : (
            <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
          )}
        </InputGroupAddon>
      </InputGroup>
      <InputGroup style={{ width: 360 }}>
        <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
        <InputGroupInput aria-label="Dirección del portal" defaultValue="portal.agcs.co/atlas" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon" aria-label="Copiar la dirección" data-tip="Copiar" data-tip-align="end">
            <Icon d={ICON.copy} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup style={{ width: 240 }}>
        <InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
        <InputGroupInput aria-label="Monto" inputMode="decimal" defaultValue="128,400.00" />
        <InputGroupAddon align="inline-end"><InputGroupText>MXN</InputGroupText></InputGroupAddon>
      </InputGroup>
    </>
  );
}

/* ---- Button Group ---------------------------------------------------- */
function ButtonGroupDemo() {
  return (
    <>
      <ButtonGroup aria-label="Acciones del proceso">
        <Button>Duplicar</Button>
        <Button>Archivar</Button>
        <Button>Exportar</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Página">
        <Button size="icon" aria-label="Página anterior" data-tip="Página anterior" data-tip-align="start" disabled>
          <Icon d={ICON.previous} />
        </Button>
        <ButtonGroupText>1 de 12</ButtonGroupText>
        <Button size="icon" aria-label="Página siguiente" data-tip="Página siguiente" data-tip-align="end">
          <Icon d={ICON.next} />
        </Button>
      </ButtonGroup>
      <ButtonGroup orientation="vertical" aria-label="Exportar como">
        <Button>CSV</Button>
        <ButtonGroupSeparator orientation="horizontal" />
        <Button>PDF</Button>
      </ButtonGroup>
    </>
  );
}

/* ---- Kbd ------------------------------------------------------------- */
function KbdDemo() {
  return (
    <div style={stack}>
      <span>Buscar en el workspace: <KbdGroup><Kbd>Ctrl</Kbd>+<Kbd>K</Kbd></KbdGroup></span>
      <span>Guardar el borrador: <KbdGroup><Kbd>⌘</Kbd><Kbd>S</Kbd></KbdGroup></span>
      <span>Cerrar el calendario: <Kbd>Esc</Kbd></span>
    </div>
  );
}

/* ---- Separator ------------------------------------------------------- */
function SeparatorDemo() {
  return (
    <div style={{ ...stack, gap: 16, width: 360 }}>
      <div style={stack}>
        <strong>Proyecto Atlas</strong>
        <span style={{ color: "var(--ink-2)" }}>Apertura de cuenta digital · Operaciones</span>
      </div>
      <Separator />
      <div style={{ display: "flex", alignItems: "center", gap: 16, height: 24 }}>
        <span>Procesos</span>
        <Separator orientation="vertical" />
        <span>Personas</span>
        <Separator orientation="vertical" />
        <span>Facturas</span>
      </div>
    </div>
  );
}

/* ---- Badge ----------------------------------------------------------- */
function BadgeDemo() {
  return (
    <>
      <Badge>Borrador</Badge>
      <Badge variant="solid">Publicado</Badge>
      <Badge variant="muted">Archivado</Badge>
      <Badge variant="ok">On-track</Badge>
      <Badge variant="warn">En riesgo</Badge>
      <Badge variant="risk">Guardrail cruzado</Badge>
      <Badge variant="highlight">Nuevo</Badge>
    </>
  );
}

/* ---- Card ------------------------------------------------------------ */
function CardDemo() {
  return (
    <>
      <Card style={{ width: 360 }}>
        <CardHeader>
          <CardTitle>Proyecto Atlas</CardTitle>
          <CardDescription>Apertura de cuenta digital</CardDescription>
          <CardAction><Badge variant="ok">On-track</Badge></CardAction>
        </CardHeader>
        <CardContent>
          <div style={stack}>
            <span>Responsable: Ana Pérez</span>
            <span style={{ color: "var(--ink-2)" }}>Próximo hito: piloto con 200 clientes, 20 de enero</span>
          </div>
        </CardContent>
        <CardFooter>
          <Button>Editar</Button>
          <Button href="#" onClick={stay}>Ver proyecto</Button>
        </CardFooter>
      </Card>
      <Card style={{ width: 280 }}>
        <CardHeader>
          <CardDescription>Facturas por cobrar</CardDescription>
          <CardTitle style={{ fontSize: 32 }}>$3.8M</CardTitle>
          <CardAction><Badge variant="warn">En riesgo</Badge></CardAction>
        </CardHeader>
        <CardContent>
          <span style={{ color: "var(--ink-2)" }}>+12% frente a noviembre. Meta: $3.2M.</span>
        </CardContent>
      </Card>
    </>
  );
}

/* ---- Alert ----------------------------------------------------------- */
function AlertDemo() {
  return (
    <>
      <Alert>
        <AlertTitle>Cambios guardados</AlertTitle>
        <AlertDescription>El proceso de onboarding quedó en la versión 4.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <Icon d={ICON.info} />
        <AlertTitle>Sincronización programada</AlertTitle>
        <AlertDescription>Los datos de Pulse se actualizan hoy a las 22:00.</AlertDescription>
      </Alert>
      <Alert variant="warn">
        <Icon d={ICON.warn} />
        <AlertTitle>Faltan dos aprobaciones</AlertTitle>
        <AlertDescription>El cierre de diciembre espera a Finanzas y a Operaciones.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <Icon d={ICON.warn} />
        <AlertTitle>No se envió la factura F-2041</AlertTitle>
        <AlertDescription>
          El correo de cobranza de Grupo Norte rebotó. Corrige el contacto en la ficha del cliente y vuelve a enviarla.
        </AlertDescription>
      </Alert>
    </>
  );
}

/* ---- Aspect Ratio ---------------------------------------------------- */
function Frame({ label }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--surface-2)", border: "1px solid var(--rule)", color: "var(--ink-3)" }}>
      {label}
    </div>
  );
}
function AspectRatioDemo() {
  return (
    <>
      <div style={{ width: 360 }}><AspectRatio ratio={16 / 9}><Frame label="16 : 9" /></AspectRatio></div>
      <div style={{ width: 160 }}><AspectRatio ratio={1}><Frame label="1 : 1" /></AspectRatio></div>
      <div style={{ width: 160 }}><AspectRatio ratio={3 / 4}><Frame label="3 : 4" /></AspectRatio></div>
    </>
  );
}

/* ---- Skeleton -------------------------------------------------------- */
function SkeletonDemo() {
  return (
    <>
      <div aria-busy="true" aria-label="Cargando el proyecto" style={{ display: "flex", gap: 16, width: 360 }}>
        <Skeleton style={{ width: 44, height: 44 }} />
        <div style={{ ...stack, flex: 1 }}>
          <Skeleton style={{ width: "70%" }} />
          <Skeleton style={{ width: "45%" }} />
        </div>
      </div>
      <div aria-busy="true" aria-label="Cargando facturas" style={{ ...stack, gap: 12, width: 360 }}>
        <Skeleton style={{ height: 24 }} />
        <Skeleton style={{ height: 24 }} />
        <Skeleton style={{ height: 24, width: "80%" }} />
      </div>
    </>
  );
}

/* ---- Spinner --------------------------------------------------------- */
function SpinnerDemo() {
  const [saving, setSaving] = useState(false);
  return (
    <>
      <Button variant="primary" aria-busy={saving || undefined} aria-disabled={saving || undefined}
        onClick={() => setSaving((value) => !value)}>
        {saving ? <><Spinner /> Guardando</> : "Guardar"}
      </Button>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, color: "var(--ink-2)" }}>
        <Spinner size={20} /> Sincronizando el workspace
      </span>
    </>
  );
}

/* ---- Typography ------------------------------------------------------ */
function TypographyDemo() {
  return (
    <div style={{ ...stack, gap: 16, maxWidth: 720 }}>
      <span className="agcs-label"><span className="agcs-chevron" aria-hidden="true">{">>"}</span> Proyectos · Atlas</span>
      <h1 className="agcs-display">Apertura de cuenta digital</h1>
      <p className="agcs-subtitle">Del formulario en sucursal a una cuenta abierta en diez minutos.</p>
      <h2 className="agcs-h1">Título 1 · 32 px</h2>
      <h3 className="agcs-h2">Título 2 · 24 px</h3>
      <h4 className="agcs-h3">Título 3 · 20 px</h4>
      <h5 className="agcs-h4">Título 4 · mono 16 px</h5>
      <p className="agcs-lead">El piloto empieza en enero con 200 clientes de la región norte.</p>
      <div>
        <p className="agcs-p">El equipo de Operaciones valida la identidad en línea y la cuenta queda activa el mismo día.</p>
        <p className="agcs-p">Finanzas revisa el costo por cuenta abierta al cierre de cada mes.</p>
      </div>
      <blockquote className="agcs-blockquote">Menos pasos para el cliente, el mismo control para el banco.</blockquote>
      <ul className="agcs-list">
        <li>Validación de identidad en línea</li>
        <li>Firma electrónica del contrato</li>
        <li>Primer depósito por transferencia</li>
      </ul>
      <p className="agcs-p">El folio se arma con <code className="agcs-code">F-{"{año}"}-{"{número}"}</code>.</p>
      <span className="agcs-muted">Actualizado el 15 de diciembre de 2026</span>
    </div>
  );
}

/* ---- Empty ----------------------------------------------------------- */
function EmptyDemo() {
  return (
    <Empty style={{ width: "100%" }}>
      <EmptyHeader>
        <EmptyMedia variant="icon"><Icon d={ICON.folder} /></EmptyMedia>
        <EmptyTitle>Sin proyectos en este workspace</EmptyTitle>
        <EmptyDescription>Los proyectos que crees o te asignen aparecen aquí.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="primary">Crear proyecto</Button>
        <a className="agcs-link" href="#" onClick={stay}>Ver proyectos archivados</a>
      </EmptyContent>
    </Empty>
  );
}

/* ---- Item ------------------------------------------------------------ */
function ItemDemo() {
  return (
    <ItemGroup style={{ width: 560 }}>
      <Item variant="outline">
        <ItemMedia variant="icon"><Icon d={ICON.file} size={20} /></ItemMedia>
        <ItemContent>
          <ItemTitle>Factura F-2041</ItemTitle>
          <ItemDescription>Grupo Norte · vence el 20 de diciembre</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge variant="warn">Por vencer</Badge>
          <Button variant="ghost" size="icon" aria-label="Editar la factura F-2041" data-tip="Editar" data-tip-align="end">
            <Icon d={ICON.pencil} />
          </Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item href="#" onClick={stay}>
        <ItemMedia variant="icon"><Icon d={ICON.process} size={20} /></ItemMedia>
        <ItemContent>
          <ItemTitle>Proceso de onboarding</ItemTitle>
          <ItemDescription>Siete pasos · actualizado ayer por Luis Gómez</ItemDescription>
        </ItemContent>
        <ItemActions><span className="agcs-chevron" aria-hidden="true">{">>"}</span></ItemActions>
      </Item>
      <ItemSeparator />
      <Item variant="muted">
        <ItemContent>
          <ItemTitle>Workspace AGCS Studio</ItemTitle>
          <ItemDescription>12 personas · plan anual</ItemDescription>
        </ItemContent>
        <ItemActions><Button>Cambiar</Button></ItemActions>
      </Item>
    </ItemGroup>
  );
}

/* ---- Table ----------------------------------------------------------- */
const INVOICES = [
  { folio: "F-2038", client: "Grupo Norte", state: ["ok", "Pagada"], amount: "$128,400" },
  { folio: "F-2039", client: "Servicios Delta", state: ["warn", "Por vencer"], amount: "$46,900" },
  { folio: "F-2040", client: "Constructora Sur", state: ["risk", "Vencida"], amount: "$212,000" },
  { folio: "F-2041", client: "Grupo Norte", state: ["outline", "Emitida"], amount: "$38,750" },
];
function TableDemo() {
  const [selected, setSelected] = useState("F-2040");
  return (
    <Table>
      <TableCaption>Facturas de diciembre. Elige una fila para ver su detalle.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Folio</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead numeric>Monto</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {INVOICES.map((invoice) => (
          <TableRow key={invoice.folio} data-state={invoice.folio === selected ? "selected" : undefined}
            onClick={() => setSelected(invoice.folio)}>
            <TableCell>{invoice.folio}</TableCell>
            <TableCell>{invoice.client}</TableCell>
            <TableCell><Badge variant={invoice.state[0]}>{invoice.state[1]}</Badge></TableCell>
            <TableCell numeric>{invoice.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell numeric>$426,050</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

/* ---- Breadcrumb ------------------------------------------------------ */
function BreadcrumbDemo() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#" onClick={stay}>Inicio</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="#" onClick={stay}>Workspaces</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="#" onClick={stay}>Procesos</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Apertura de cuenta digital</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/* ---- Pagination ------------------------------------------------------ */
function PaginationDemo() {
  const total = 10;
  const [page, setPage] = useState(1);
  const shown = [...new Set([1, page - 1, page, page + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  return (
    <div style={{ ...stack, alignItems: "center", width: "100%" }}>
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
          </PaginationItem>
          {shown.map((n, index) => (
            <PaginationItem key={n}>
              {index > 0 && n - shown[index - 1] > 1 ? <PaginationEllipsis /> : null}
              <PaginationLink isActive={n === page} aria-label={`Página ${n}`} onClick={() => setPage(n)}>{n}</PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext disabled={page === total} onClick={() => setPage(page + 1)} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <span className="agcs-muted" aria-live="polite">Página {page} de {total}</span>
    </div>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  button: { render: () => <ButtonDemo /> },
  input: { render: () => <InputDemo /> },
  textarea: { render: () => <TextareaDemo /> },
  label: { render: () => <LabelDemo /> },
  field: { render: () => <FieldDemo />, note: "Borra o completa el RFC para ver el error en línea." },
  "input-group": { render: () => <InputGroupDemo />, column: true, note: "Escribe en la búsqueda: el atajo cambia por el botón para borrar." },
  "button-group": { render: () => <ButtonGroupDemo /> },
  kbd: { render: () => <KbdDemo /> },
  separator: { render: () => <SeparatorDemo /> },
  badge: { render: () => <BadgeDemo /> },
  card: { render: () => <CardDemo /> },
  alert: { render: () => <AlertDemo />, column: true },
  "aspect-ratio": { render: () => <AspectRatioDemo /> },
  skeleton: { render: () => <SkeletonDemo /> },
  spinner: {
    render: () => <SpinnerDemo />,
    note: "El estado de carga por defecto es Skeleton; Spinner es para una acción en curso. Pulsa Guardar.",
  },
  typography: {
    render: () => <TypographyDemo />,
    column: true,
    note: "Escala de pantalla: 12 · 14 · 16 · 18 · 20 · 24 · 32 · 40 px, en rem. Display y título 1 se ajustan al ancho; el texto corre a 70 caracteres como máximo.",
  },
  empty: { render: () => <EmptyDemo />, column: true },
  item: { render: () => <ItemDemo /> },
  table: { render: () => <TableDemo />, column: true },
  breadcrumb: { render: () => <BreadcrumbDemo /> },
  pagination: { render: () => <PaginationDemo /> },
};
