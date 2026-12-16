// Muestras del catálogo: lote D (Accordion, Collapsible, Calendar, Direction,
// Native Select, Resizable, Carousel, Chart, Data Table, Sidebar).
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, XAxis, YAxis, Cell } from "recharts";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../ui/accordion.jsx";
import { Badge } from "../../ui/badge.jsx";
import { Calendar } from "../../ui/calendar.jsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card.jsx";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../../ui/carousel.jsx";
import { ChartContainer, ChartTooltip, ChartTooltipContent, FOCUS_MARK } from "../../ui/chart.jsx";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../ui/collapsible.jsx";
import { DataTable } from "../../ui/data-table.jsx";
import { DirectionProvider } from "../../ui/direction.jsx";
import { Field, FieldDescription, FieldLabel } from "../../ui/field.jsx";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "../../ui/native-select.jsx";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../../ui/resizable.jsx";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from "../../ui/sidebar.jsx";
import { Slider } from "../../ui/slider.jsx";

// Números en formato de México: 1,240.5 (Max, 16.12.2026).
const NUMBER = new Intl.NumberFormat("es-MX");
const MONEY = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const LONG_DATE = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const SHORT_DATE = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" });

/** "aaaa-mm-dd" de una fecha local. */
const iso = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
const fromISO = (value) => { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d); };

/* ---- Accordion --------------------------------------------------------- */

function AccordionDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      <Accordion defaultValue="conciliacion">
        <AccordionItem value="conciliacion">
          <AccordionTrigger>1. Conciliación bancaria</AccordionTrigger>
          <AccordionContent>
            Finanzas cruza los movimientos del banco con el libro mayor antes del tercer día hábil. Las
            diferencias de más de 50 USD se explican en el comentario de la partida.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="facturas">
          <AccordionTrigger>2. Facturas pendientes de aprobación</AccordionTrigger>
          <AccordionContent>
            Cada responsable de área aprueba o rechaza sus facturas en el workspace. Las que quedan sin
            respuesta pasan al cierre siguiente con la marca «Por vencer».
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="reporte" disabled>
          <AccordionTrigger>3. Reporte a dirección · se habilita al cerrar el paso 2</AccordionTrigger>
          <AccordionContent>Resumen del mes para el comité.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/* ---- Collapsible ------------------------------------------------------- */

const FILES = ["Contrato marco 2026.pdf", "Anexo de tarifas.xlsx", "Acta de inicio.pdf"];

function CollapsibleDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 560 }}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>{open ? "Ocultar" : "Mostrar"} {FILES.length} archivos adjuntos</CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="agcs-list" style={{ margin: 0 }}>
            {FILES.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible>
        <p className="agcs-p" style={{ margin: 0 }}>
          Costo estimado del proyecto: {MONEY.format(48200)}.{" "}
          <CollapsibleTrigger variant="inline">Ver cálculo</CollapsibleTrigger>
        </p>
        <CollapsibleContent>
          <p className="agcs-muted" style={{ margin: 0 }}>
            320 horas de consultoría a {MONEY.format(140)} más {MONEY.format(3400)} de licencias del primer año.
          </p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

/* ---- Calendar ---------------------------------------------------------- */

function CalendarDemo() {
  const [delivery, setDelivery] = useState("");
  const [meeting, setMeeting] = useState("");
  const today = iso(new Date());
  const weekend = (value) => [0, 6].includes(fromISO(value).getDay());
  return (
    <>
      <div style={{ display: "grid", gap: 8 }}>
        <Calendar aria-label="Fecha de entrega" min={today} selected={delivery} onSelect={setDelivery} />
        <p className="agcs-muted" style={{ margin: 0 }}>
          {delivery ? `Entrega: ${LONG_DATE.format(fromISO(delivery))}` : "Elige la fecha de entrega; desde hoy."}
        </p>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        <Calendar aria-label="Reunión de seguimiento" isDisabled={weekend} selected={meeting} onSelect={setMeeting} />
        <p className="agcs-muted" style={{ margin: 0 }}>
          {meeting ? `Reunión: ${LONG_DATE.format(fromISO(meeting))}` : "Solo días hábiles: sábado y domingo no se eligen."}
        </p>
      </div>
    </>
  );
}

/* ---- Direction --------------------------------------------------------- */

function DirectionDemo() {
  return (
    <>
      <div style={{ display: "grid", gap: 8, width: 280 }}>
        <span className="agcs-label">Izquierda a derecha</span>
        <Slider label="Avance del proyecto" showValue defaultValue={60} />
      </div>
      <DirectionProvider direction="rtl">
        <div dir="rtl" style={{ display: "grid", gap: 8, width: 280 }}>
          <span className="agcs-label">Derecha a izquierda</span>
          <Slider label="Avance del proyecto" showValue defaultValue={60} />
        </div>
      </DirectionProvider>
    </>
  );
}

/* ---- Native Select ----------------------------------------------------- */

function NativeSelectDemo() {
  return (
    <>
      <Field style={{ width: 280 }}>
        <FieldLabel htmlFor="demo-native-area">Área responsable</FieldLabel>
        <NativeSelect id="demo-native-area" defaultValue="tesoreria" aria-describedby="demo-native-area-help">
          <NativeSelectOptGroup label="Finanzas">
            <NativeSelectOption value="contabilidad">Contabilidad</NativeSelectOption>
            <NativeSelectOption value="tesoreria">Tesorería</NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Operaciones">
            <NativeSelectOption value="compras">Compras</NativeSelectOption>
            <NativeSelectOption value="logistica">Logística</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
        <FieldDescription id="demo-native-area-help">Recibe las facturas de este proveedor.</FieldDescription>
      </Field>
      <Field style={{ width: 280 }}>
        <FieldLabel htmlFor="demo-native-currency">Moneda</FieldLabel>
        <NativeSelect id="demo-native-currency" defaultValue="usd" disabled aria-describedby="demo-native-currency-help">
          <NativeSelectOption value="usd">Dólar estadounidense (USD)</NativeSelectOption>
        </NativeSelect>
        <FieldDescription id="demo-native-currency-help">Fija para el workspace Operaciones.</FieldDescription>
      </Field>
    </>
  );
}

/* ---- Resizable --------------------------------------------------------- */

const pane = { height: "100%", padding: 16, boxSizing: "border-box", overflow: "auto" };

function ResizableDemo() {
  return (
    <div style={{ width: "100%", height: 300, border: "1px solid var(--rule)" }}>
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={32} minSize={20} maxSize={50}>
          <div style={pane}>
            <span className="agcs-label">Bandeja</span>
            <ul className="agcs-list" style={{ margin: "8px 0 0" }}>
              <li>F-2041 · Transportes del Norte</li>
              <li>F-2042 · Papelería Central</li>
              <li>F-2043 · Servicios Cloud Andinos</li>
            </ul>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={68}>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={65} minSize={30}>
              <div style={pane}>
                <span className="agcs-label">Detalle</span>
                <p className="agcs-p" style={{ margin: "8px 0 0" }}>
                  F-2041 · Transportes del Norte · {MONEY.format(12480)}. Vence el 22 de diciembre.
                </p>
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize={35} minSize={20}>
              <div style={pane}>
                <span className="agcs-label">Historial</span>
                <p className="agcs-muted" style={{ margin: "8px 0 0" }}>Recibida el 1 de diciembre; en revisión por Compras.</p>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

/* ---- Carousel ---------------------------------------------------------- */

const PROJECTS = [
  { name: "Migración del ERP", area: "Operaciones", progress: 72, state: ["ok", "On-track"] },
  { name: "Portal de proveedores", area: "Compras", progress: 41, state: ["warn", "En riesgo"] },
  { name: "Cierre contable en 5 días", area: "Finanzas", progress: 88, state: ["ok", "On-track"] },
  { name: "Onboarding de personas", area: "Personas", progress: 23, state: ["risk", "Guardrail cruzado"] },
];

function CarouselDemo() {
  const [index, setIndex] = useState(0);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 560 }}>
      <Carousel aria-label="Proyectos en curso" onIndexChange={setIndex}>
        <CarouselContent>
          {PROJECTS.map((project) => (
            <CarouselItem key={project.name}>
              <Card>
                <CardHeader>
                  <CardTitle>{project.name}</CardTitle>
                  <CardDescription>{project.area} · {project.progress}% de avance</CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant={project.state[0]}>{project.state[1]}</Badge>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <p className="agcs-muted" style={{ margin: 0, textAlign: "center" }}>Proyecto {index + 1} de {PROJECTS.length}</p>
    </div>
  );
}

/* ---- Chart ------------------------------------------------------------- */

const BILLING = [
  { mes: "Jun", monto: 42.1 },
  { mes: "Jul", monto: 38.6 },
  { mes: "Ago", monto: 45.3 },
  { mes: "Sep", monto: 51.8 },
  { mes: "Oct", monto: 47.2 },
  { mes: "Nov", monto: 55.4 },
];
const billingConfig = { monto: { label: "Facturado (miles de USD)" } };

const TICKETS = [
  { mes: "Jun", mx: 182, co: 121, cl: 96 },
  { mes: "Jul", mx: 175, co: 134, cl: 102 },
  { mes: "Ago", mx: 198, co: 140, cl: 99 },
  { mes: "Sep", mx: 214, co: 152, cl: 118 },
  { mes: "Oct", mx: 206, co: 167, cl: 125 },
  { mes: "Nov", mx: 229, co: 171, cl: 131 },
];
const ticketsConfig = {
  mx: { label: "México", color: "series-1" },
  co: { label: "Colombia", color: "series-2" },
  cl: { label: "Chile", color: "series-3" },
};

/** Nombre de la serie al final de su línea, en lugar de una leyenda. */
function endLabel(name) {
  return function EndLabel({ x, y, index }) {
    if (index !== TICKETS.length - 1) return null;
    return <text x={x + 8} y={y} dy={4} fill="var(--ink)" fontSize={12}>{name}</text>;
  };
}

function ChartDemo() {
  const figure = { margin: 0, flex: "1 1 360px", minWidth: 0, display: "grid", gap: 8 };
  return (
    <>
      <figure style={figure}>
        <figcaption className="agcs-label">Facturado por mes cerrado · miles de USD</figcaption>
        <ChartContainer config={billingConfig} id="demo-facturado">
          <BarChart data={BILLING} margin={{ top: 24, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="mes" tickLine={false} axisLine={false} />
            <YAxis hide domain={[0, "auto"]} />
            <ChartTooltip content={<ChartTooltipContent hideIndicator />} />
            <Bar dataKey="monto" fill="var(--color-monto)" isAnimationActive={false}>
              {BILLING.map((row, i) => <Cell key={row.mes} {...(i === BILLING.length - 1 ? FOCUS_MARK : null)} />)}
              <LabelList dataKey="monto" position="top" formatter={(value) => NUMBER.format(value)} />
            </Bar>
          </BarChart>
        </ChartContainer>
      </figure>
      <figure style={figure}>
        <figcaption className="agcs-label">Tickets resueltos por país</figcaption>
        <ChartContainer config={ticketsConfig} id="demo-tickets">
          <LineChart data={TICKETS} margin={{ top: 8, right: 72, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="mes" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={40} domain={[0, "auto"]} />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            {Object.entries(ticketsConfig).map(([key, series]) => (
              <Line key={key} dataKey={key} type="linear" stroke={`var(--color-${key})`} strokeWidth={2} dot={false}
                isAnimationActive={false}>
                <LabelList dataKey={key} content={endLabel(series.label)} />
              </Line>
            ))}
          </LineChart>
        </ChartContainer>
      </figure>
    </>
  );
}

/* ---- Data Table -------------------------------------------------------- */

const INVOICES = [
  ["F-2031", "Transportes del Norte", "paid", "2026-11-28", 12480],
  ["F-2032", "Papelería Central", "due", "2026-12-18", 860.5],
  ["F-2033", "Servicios Cloud Andinos", "late", "2026-12-05", 4320],
  ["F-2034", "Consultora Delta", "paid", "2026-12-01", 18900],
  ["F-2035", "Mantenimiento Industrial Sur", "due", "2026-12-22", 2750],
  ["F-2036", "Imprenta Moderna", "paid", "2026-11-30", 1240],
  ["F-2037", "Seguros del Pacífico", "late", "2026-12-08", 6105.75],
  ["F-2038", "Limpieza Integral", "due", "2026-12-29", 980],
  ["F-2039", "Telecomunicaciones Andinas", "paid", "2026-12-03", 3460],
  ["F-2040", "Arrendadora Centro", "due", "2027-01-05", 9800],
  ["F-2041", "Transportes del Norte", "due", "2026-12-22", 12480],
  ["F-2042", "Papelería Central", "late", "2026-12-10", 415],
].map(([folio, proveedor, estado, vence, monto]) => ({ id: folio, folio, proveedor, estado, vence, monto }));

const STATES = { paid: ["ok", "Pagada"], due: ["warn", "Por vencer"], late: ["risk", "Vencida"] };

const invoiceColumns = [
  { key: "folio", header: "Folio", sortable: true },
  { key: "proveedor", header: "Proveedor", sortable: true },
  {
    key: "estado", header: "Estado", sortable: true,
    sortValue: (row) => STATES[row.estado][1],
    cell: (row) => <Badge variant={STATES[row.estado][0]}>{STATES[row.estado][1]}</Badge>,
  },
  { key: "vence", header: "Vence", sortable: true, cell: (row) => SHORT_DATE.format(fromISO(row.vence)) },
  { key: "monto", header: "Monto (USD)", numeric: true, sortable: true },
];

function DataTableDemo() {
  return (
    <DataTable
      columns={invoiceColumns}
      rows={INVOICES}
      selectable
      getRowLabel={(row) => `Elegir ${row.folio}`}
      defaultSorting={{ key: "vence", direction: "asc" }}
      pageSize={5}
      caption="Facturas de proveedores, diciembre de 2026"
    />
  );
}

/* ---- Sidebar ----------------------------------------------------------- */

/** Ícono de línea de 1.5 px, en currentColor. */
function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

const NAV = [
  { group: "Trabajo", items: [
    { key: "inicio", label: "Inicio", icon: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6" },
    { key: "proyectos", label: "Proyectos", icon: "M3 6h7l2 2h9v12H3z" },
    { key: "facturas", label: "Facturas", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", badge: "4" },
    { key: "procesos", label: "Procesos", icon: "M4 6h6v4H4zM14 14h6v4h-6zM7 10v6h7" },
  ] },
  { group: "Workspace", items: [
    { key: "personas", label: "Personas", icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M18 15c2 .5 3 2.5 3 5" },
    { key: "reportes", label: "Reportes", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
  ] },
];

const PAGES = {
  inicio: "Resumen de la semana del workspace Operaciones.",
  proyectos: "12 proyectos activos; 2 en riesgo.",
  facturas: "4 facturas esperan tu aprobación.",
  procesos: "Procesos documentados del área y sus responsables.",
  personas: "38 personas en el workspace.",
  reportes: "Reportes mensuales para dirección.",
  ayuda: "Guías de uso y contacto con soporte.",
};

function SidebarDemo() {
  const [active, setActive] = useState("proyectos");
  const title = [...NAV.flatMap((g) => g.items), { key: "ayuda", label: "Ayuda" }].find((item) => item.key === active).label;
  return (
    <SidebarProvider style={{ minHeight: 0, height: 480, border: "1px solid var(--rule)" }}>
      <Sidebar style={{ height: "100%" }}>
        <SidebarContent>
          {NAV.map(({ group, items }) => (
            <SidebarGroup key={group}>
              <SidebarGroupLabel>{group}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.key}>
                      <SidebarMenuButton icon={<Icon d={item.icon} />} isActive={active === item.key}
                        onClick={() => setActive(item.key)}>
                        {item.label}
                      </SidebarMenuButton>
                      {item.badge ? <SidebarMenuBadge aria-label={`${item.badge} pendientes`}>{item.badge}</SidebarMenuBadge> : null}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton icon={<Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01" />}
                isActive={active === "ayuda"} onClick={() => setActive("ayuda")}>
                Ayuda
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 16px", minHeight: 60, borderBottom: "1px solid var(--rule)" }}>
          <SidebarTrigger />
          <span className="agcs-h4" style={{ margin: 0 }}>{title}</span>
        </div>
        <div style={{ padding: 24 }}>
          <p className="agcs-p" style={{ margin: 0 }}>{PAGES[active]}</p>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  accordion: { render: () => <AccordionDemo /> },
  collapsible: { render: () => <CollapsibleDemo /> },
  calendar: { render: () => <CalendarDemo /> },
  direction: {
    render: () => <DirectionDemo />,
    note: "Con el foco en el pulgar, la flecha derecha sube el valor en el primero y lo baja en el segundo.",
  },
  "native-select": { render: () => <NativeSelectDemo /> },
  resizable: { render: () => <ResizableDemo />, note: "Arrastra un separador o enfócalo con Tab y usa las flechas." },
  carousel: { render: () => <CarouselDemo /> },
  chart: { render: () => <ChartDemo /> },
  "data-table": { render: () => <DataTableDemo />, column: true },
  sidebar: {
    render: () => <SidebarDemo />,
    column: true,
    note: "Se contrae con el botón de la barra o con el borde del lateral. Bajo 768 px el botón pasa a «Menú» y abre el lateral bajo la barra.",
  },
};
