// Muestras del catálogo: lote A (Radio Group, Slider, Toggle, Toggle Group,
// Tabs, Input OTP, Progress, Tooltip, Scroll Area, Avatar).
import { useId, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar.jsx";
import { Button, buttonClass } from "../../ui/button.jsx";
import { Field, FieldDescription, FieldTitle } from "../../ui/field.jsx";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "../../ui/input-otp.jsx";
import { Label } from "../../ui/label.jsx";
import { Progress } from "../../ui/progress.jsx";
import { RadioGroup, RadioGroupItem } from "../../ui/radio-group.jsx";
import { ScrollArea } from "../../ui/scroll-area.jsx";
import { Slider } from "../../ui/slider.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs.jsx";
import { Toggle } from "../../ui/toggle.jsx";
import { ToggleGroup, ToggleGroupItem } from "../../ui/toggle-group.jsx";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../../ui/tooltip.jsx";

/* Íconos de función al estilo Lucide: trazo de 1.5 px en el color del texto. */
function Icon({ children }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
      {children}
    </svg>
  );
}
const PinIcon = () => <Icon><path d="M12 17v5M9 3h6l-1 7 4 4H6l4-4-1-7z" /></Icon>;
const DownloadIcon = () => <Icon><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></Icon>;
const BoldIcon = () => <Icon><path d="M7 4h7a4 4 0 0 1 0 8H7zM7 12h8a4 4 0 0 1 0 8H7z" /></Icon>;
const ItalicIcon = () => <Icon><path d="M10 4h9M5 20h9M15 4 9 20" /></Icon>;
const ListIcon = () => <Icon><path d="M9 6h12M9 12h12M9 18h12M4 6h1M4 12h1M4 18h1" /></Icon>;

const stack = { display: "flex", flexDirection: "column", gap: 16, minWidth: 240 };
const row = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 };
const muted = { margin: 0, fontSize: 13, color: "var(--ink-2)" };

/* ---------- Radio Group ---------- */

function RadioGroupDemo() {
  const frequencyId = useId();
  const formatId = useId();
  const [frequency, setFrequency] = useState("mensual");
  return (
    <>
      <Field style={{ minWidth: 240 }}>
        <FieldTitle id={frequencyId}>Frecuencia del informe</FieldTitle>
        <RadioGroup aria-labelledby={frequencyId} value={frequency} onValueChange={setFrequency}>
          <RadioGroupItem value="semanal">Semanal</RadioGroupItem>
          <RadioGroupItem value="mensual">Mensual</RadioGroupItem>
          <RadioGroupItem value="trimestral" disabled>Trimestral (solo plan anual)</RadioGroupItem>
        </RadioGroup>
        <FieldDescription>El informe sale el primer día hábil de cada período.</FieldDescription>
      </Field>
      <Field style={{ minWidth: 240 }}>
        <FieldTitle id={formatId}>Formato de exportación</FieldTitle>
        <RadioGroup aria-labelledby={formatId} orientation="horizontal" defaultValue="pdf">
          <RadioGroupItem value="pdf">PDF</RadioGroupItem>
          <RadioGroupItem value="csv">CSV</RadioGroupItem>
          <RadioGroupItem value="xlsx">XLSX</RadioGroupItem>
        </RadioGroup>
      </Field>
    </>
  );
}

/* ---------- Slider ---------- */

function SliderDemo() {
  const [capacity, setCapacity] = useState(60);
  const [hours, setHours] = useState([20, 40]);
  const percent = { style: "unit", unit: "percent" };
  return (
    <div style={{ ...stack, width: "min(100%, 420px)" }}>
      <Slider label="Capacidad asignada al proyecto" showValue format={percent} locale="es"
        value={capacity} onValueChange={setCapacity} />
      <Slider label="Horas por semana" showValue min={0} max={60} locale="es"
        value={hours} onValueChange={setHours} thumbLabels={["Mínimo de horas", "Máximo de horas"]} />
      <Slider label="Presupuesto (cerrado por finanzas)" showValue defaultValue={35} disabled />
    </div>
  );
}

/* ---------- Toggle ---------- */

function ToggleDemo() {
  const [pending, setPending] = useState(true);
  return (
    <div style={stack}>
      <div style={row}>
        <Toggle pressed={pending} onPressedChange={setPending}>Solo pendientes</Toggle>
        <p style={muted}>{pending ? "Filtro activado" : "Filtro desactivado"}</p>
      </div>
      <div style={row}>
        <Toggle size="icon" aria-label="Fijar proyecto" defaultPressed><PinIcon /></Toggle>
        <Toggle size="icon" aria-label="Fijar proyecto archivado" disabled><PinIcon /></Toggle>
      </div>
    </div>
  );
}

/* ---------- Toggle Group ---------- */

function ToggleGroupDemo() {
  const [view, setView] = useState(["lista"]);
  const [states, setStates] = useState(["on-track", "en-riesgo"]);
  return (
    <>
      <div style={stack}>
        <ToggleGroup aria-label="Vista de procesos" value={view}
          onValueChange={(next) => { if (next.length) setView(next); }}>
          <ToggleGroupItem value="lista">Lista</ToggleGroupItem>
          <ToggleGroupItem value="tablero">Tablero</ToggleGroupItem>
          <ToggleGroupItem value="calendario" disabled>Calendario</ToggleGroupItem>
        </ToggleGroup>
        <p style={muted}>Una sola opción: la vista no queda nunca vacía.</p>
      </div>
      <div style={stack}>
        <ToggleGroup aria-label="Estados visibles" multiple value={states} onValueChange={setStates}>
          <ToggleGroupItem value="on-track">On-track</ToggleGroupItem>
          <ToggleGroupItem value="en-riesgo">En riesgo</ToggleGroupItem>
          <ToggleGroupItem value="cerrado">Cerrado</ToggleGroupItem>
        </ToggleGroup>
        <p style={muted}>
          {states.length ? `Se muestran ${states.length} de 3 estados.` : "Ningún estado elegido: la tabla queda vacía."}
        </p>
      </div>
      <ToggleGroup aria-label="Formato del texto" multiple defaultValue={["negrita"]}>
        <ToggleGroupItem value="negrita" aria-label="Negrita"><BoldIcon /></ToggleGroupItem>
        <ToggleGroupItem value="cursiva" aria-label="Cursiva"><ItalicIcon /></ToggleGroupItem>
        <ToggleGroupItem value="lista" aria-label="Lista"><ListIcon /></ToggleGroupItem>
      </ToggleGroup>
    </>
  );
}

/* ---------- Tabs ---------- */

function TabsDemo() {
  const [tab, setTab] = useState("resumen");
  return (
    <Tabs value={tab} onValueChange={setTab} style={{ width: "100%" }}>
      <TabsList aria-label="Secciones del proyecto">
        <TabsTrigger value="resumen">Resumen</TabsTrigger>
        <TabsTrigger value="procesos">Procesos</TabsTrigger>
        <TabsTrigger value="facturas">Facturas</TabsTrigger>
        <TabsTrigger value="archivo" disabled>Archivo</TabsTrigger>
      </TabsList>
      <TabsContent value="resumen">
        <p style={{ margin: 0 }}>Rediseño del portal de clientes. Responsable: Laura Méndez. Cierre previsto: 30 de marzo.</p>
      </TabsContent>
      <TabsContent value="procesos">
        <p style={{ margin: 0 }}>12 procesos activos: 9 on-track, 2 en riesgo y 1 bloqueado por aprobación.</p>
      </TabsContent>
      <TabsContent value="facturas">
        <p style={{ margin: 0 }}>3 facturas emitidas este trimestre. La última, F-2026-118, vence el 15 de enero.</p>
      </TabsContent>
      <TabsContent value="archivo">
        <p style={{ margin: 0 }}>El archivo se abre cuando el proyecto se cierra.</p>
      </TabsContent>
    </Tabs>
  );
}

/* ---------- Input OTP ---------- */

function InputOTPDemo() {
  const id = useId();
  const [code, setCode] = useState("");
  const complete = code.length === 6;
  return (
    <Field style={{ minWidth: 280 }}>
      <Label htmlFor={id}>Código de verificación</Label>
      <InputOTP id={id} length={6} value={code} onValueChange={setCode}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription aria-live="polite">
        {complete ? "Código completo. Ya puedes confirmar." : `Faltan ${6 - code.length} de 6 dígitos. Lo enviamos a tu correo.`}
      </FieldDescription>
      <div style={row}>
        <Button variant="primary" disabled={!complete}>Confirmar</Button>
        <Button onClick={() => setCode("")} disabled={!code}>Borrar</Button>
      </div>
    </Field>
  );
}

/* ---------- Progress ---------- */

function ProgressDemo() {
  const [loaded, setLoaded] = useState(40);
  const done = loaded >= 100;
  return (
    <div style={{ ...stack, width: "min(100%, 420px)" }}>
      <Progress label={done ? "Facturas cargadas" : "Cargando facturas de diciembre"} showValue value={loaded} locale="es" />
      <div style={row}>
        <Button onClick={() => setLoaded((value) => Math.min(100, value + 20))} disabled={done}>Avanzar 20 %</Button>
        <Button onClick={() => setLoaded(0)} disabled={loaded === 0}>Reiniciar</Button>
      </div>
      <Progress label="Sincronizando el workspace (sin estimación)" value={null} />
    </div>
  );
}

/* ---------- Tooltip ---------- */

function TooltipDemo() {
  return (
    <TooltipProvider>
      <div style={row}>
        <Tooltip>
          <TooltipTrigger className={buttonClass({ size: "icon" })} aria-label="Exportar a PDF">
            <DownloadIcon />
          </TooltipTrigger>
          <TooltipContent>Exportar a PDF</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger className={buttonClass()}>Archivar proyecto</TooltipTrigger>
          <TooltipContent>Se puede recuperar durante 30 días</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger className={buttonClass()}>Ver atajo</TooltipTrigger>
          <TooltipContent side="bottom">Buscar en el workspace: Ctrl + K</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

/* ---------- Scroll Area ---------- */

const PROCESSES = [
  "Alta de proveedor", "Aprobación de presupuesto", "Cierre contable mensual", "Conciliación bancaria",
  "Contratación de personal", "Control de calidad", "Emisión de facturas", "Evaluación de desempeño",
  "Gestión de reclamos", "Inventario trimestral", "Onboarding de clientes", "Pago a proveedores",
  "Planeación anual", "Reembolso de gastos", "Renovación de contratos", "Revisión legal",
  "Solicitud de compra", "Soporte de primer nivel",
];
const INVOICES = [
  ["F-2026-101", "Estudio Norte", "12/10/2026", "$4,800", "Pagada"],
  ["F-2026-107", "Grupo Andino", "28/10/2026", "$12,350", "Pagada"],
  ["F-2026-112", "Casa Lumen", "09/11/2026", "$2,100", "Pendiente"],
  ["F-2026-118", "Taller Once", "15/12/2026", "$7,900", "Pendiente"],
];
const cell = { padding: "10px 16px", borderBottom: "1px solid var(--rule)", textAlign: "left", whiteSpace: "nowrap" };

function ScrollAreaDemo() {
  return (
    <>
      <ScrollArea aria-label="Procesos del workspace" style={{ width: 280, height: 240, border: "1px solid var(--rule)" }}>
        <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
          {PROCESSES.map((name, index) => (
            <li key={name} style={{ padding: "10px 16px", borderBottom: "1px solid var(--rule)" }}>
              <span style={{ color: "var(--ink-3)" }}>{String(index + 1).padStart(2, "0")}</span> {name}
            </li>
          ))}
        </ol>
      </ScrollArea>
      <ScrollArea orientation="horizontal" style={{ width: "min(100%, 420px)", border: "1px solid var(--rule)" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr>{["Factura", "Cliente", "Fecha", "Importe", "Estado"].map((head) => <th key={head} style={cell}>{head}</th>)}</tr>
          </thead>
          <tbody>
            {INVOICES.map((invoice) => (
              <tr key={invoice[0]}>{invoice.map((value, index) => <td key={index} style={cell}>{value}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </>
  );
}

/* ---------- Avatar ---------- */

// Retrato de muestra sin red: un SVG en data URI. Sin color propio: el trazo
// por defecto es negro y el fondo transparente deja ver el gris del avatar.
const PORTRAIT = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><circle cx="28" cy="21" r="10"/><path d="M8 56c0-12 9-19 20-19s20 7 20 19z"/></svg>',
)}`;
const PEOPLE = [
  { name: "Laura Méndez", role: "Responsable del proyecto", initials: "LM", src: PORTRAIT },
  { name: "Diego Ramos", role: "Finanzas", initials: "DR" },
  { name: "Sofía Herrera", role: "Operaciones", initials: "SH" },
];

function AvatarDemo() {
  return (
    <>
      <div style={{ ...row, alignItems: "flex-end" }}>
        <Avatar size="sm"><AvatarFallback>DR</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>DR</AvatarFallback></Avatar>
        <Avatar size="lg"><AvatarFallback>DR</AvatarFallback></Avatar>
      </div>
      <ul style={{ ...stack, margin: 0, padding: 0, listStyle: "none" }}>
        {PEOPLE.map((person) => (
          <li key={person.name} style={row}>
            <Avatar>
              {person.src ? <AvatarImage src={person.src} alt="" /> : null}
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
            <div>
              <div style={{ fontWeight: 500 }}>{person.name}</div>
              <div style={muted}>{person.role}</div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  "radio-group": { render: () => <RadioGroupDemo /> },
  slider: { render: () => <SliderDemo /> },
  toggle: { render: () => <ToggleDemo /> },
  "toggle-group": { render: () => <ToggleGroupDemo /> },
  tabs: { render: () => <TabsDemo /> },
  "input-otp": { render: () => <InputOTPDemo /> },
  progress: { render: () => <ProgressDemo /> },
  tooltip: {
    render: () => <TooltipDemo />,
    note: "Pasa el cursor sobre un botón o llega con Tab: el tooltip también aparece con el foco.",
  },
  "scroll-area": { render: () => <ScrollAreaDemo /> },
  avatar: { render: () => <AvatarDemo /> },
};
