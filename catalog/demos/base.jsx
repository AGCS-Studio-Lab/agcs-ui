// Muestras del catálogo: los componentes que la librería tenía antes del
// registro (Switch, Disclosure, Menu, Select, DateField, marca) y Checkbox y
// Dialog, los primeros sobre Base UI.
import { useState } from "react";
import { Switch } from "../../ui/switch.jsx";
import { Disclosure, DisclosurePanel, DisclosureTrigger, Menu, MenuItem, MenuLabel, MenuPanel, MenuSeparator, MenuTrigger } from "../../ui/disclosure.jsx";
import { Select } from "../../ui/select.jsx";
import { DateField } from "../../ui/date-field.jsx";
import { Chevron } from "../../ui/chevron.jsx";
import { BrandFooter } from "../../ui/brand-footer.jsx";
import { LabStamp } from "../../ui/lab-stamp.jsx";
import { Checkbox } from "../../ui/checkbox.jsx";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../ui/dialog.jsx";

const field = { display: "grid", gap: 8, width: 280 };
const label = { fontSize: 12, color: "var(--ink-2)" };

function LinkDemo() {
  return (
    <p style={{ margin: 0, maxWidth: "60ch" }}>
      El informe de diciembre está en <a className="agcs-link" href="#link">Procesos · Cierre mensual</a>. Si
      falta una factura, revisa <a className="agcs-link" href="#link">el registro de proveedores</a>.
    </p>
  );
}

function OpenDemo() {
  const rows = [
    ["Cierre mensual", "12 pasos · actualizado el 14.12"],
    ["Alta de proveedor", "8 pasos · actualizado el 02.12"],
    ["Reembolso de gastos", "5 pasos · actualizado el 28.11"],
  ];
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, width: "100%", maxWidth: 560, borderTop: "1px solid var(--rule)" }}>
      {rows.map(([title, meta]) => (
        <li key={title} style={{ borderBottom: "1px solid var(--rule)" }}>
          <a className="agcs-open" href="#open" style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", minHeight: 56, padding: "0 12px", color: "var(--ink)", textDecoration: "none" }}>
            <span>{title}</span>
            <span style={{ color: "var(--ink-2)", fontSize: 12 }}>{meta}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function SegmentedDemo() {
  const [view, setView] = useState("lista");
  return (
    <div className="agcs-segmented" role="group" aria-label="Vista">
      {[["lista", "Lista"], ["tablero", "Tablero"], ["calendario", "Calendario"]].map(([value, text]) => (
        <button key={value} type="button" className="agcs-segmented__option" aria-pressed={view === value} onClick={() => setView(value)}>{text}</button>
      ))}
    </div>
  );
}

function SwitchDemo() {
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  return (
    <>
      <div style={field}>
        <span style={label} id="switch-avisos">Avisos por correo</span>
        <Switch checked={on} onChange={setOn} aria-labelledby="switch-avisos" />
      </div>
      <div style={field}>
        <span style={label} id="switch-resumen">Resumen semanal</span>
        <Switch checked={off} onChange={setOff} aria-labelledby="switch-resumen" />
      </div>
      <div style={field}>
        <span style={label} id="switch-guardando">Guardando el cambio</span>
        <Switch checked pending aria-labelledby="switch-guardando" />
      </div>
      <div style={field}>
        <span style={label} id="switch-bloqueado">Sin permiso</span>
        <Switch checked={false} disabled aria-labelledby="switch-bloqueado" />
      </div>
    </>
  );
}

function DisclosureDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      <Disclosure defaultOpen>
        <DisclosureTrigger variant="row">Datos de facturación</DisclosureTrigger>
        <DisclosurePanel>
          <p style={{ margin: "12px 0" }}>Razón social, RFC y dirección fiscal del workspace.</p>
        </DisclosurePanel>
      </Disclosure>
      <Disclosure>
        <DisclosureTrigger variant="row">Historial de cambios</DisclosureTrigger>
        <DisclosurePanel>
          <p style={{ margin: "12px 0" }}>Último cambio: 14.12.2026, plantilla de factura.</p>
        </DisclosurePanel>
      </Disclosure>
    </div>
  );
}

function MenuDemo() {
  return (
    <div style={{ width: 280, minHeight: 220 }}>
      <Menu align="stretch">
        <MenuTrigger>Workspace · Estudio</MenuTrigger>
        <MenuPanel>
          <MenuLabel>Cambiar a</MenuLabel>
          <MenuItem onSelect={() => {}}>Estudio</MenuItem>
          <MenuItem onSelect={() => {}}>Laboratorio</MenuItem>
          <MenuSeparator />
          <MenuItem as="a" href="#menu">Ajustes de la cuenta</MenuItem>
          <MenuItem onSelect={() => {}}>Cerrar sesión</MenuItem>
        </MenuPanel>
      </Menu>
    </div>
  );
}

const PROCESOS = [
  { value: "cierre", label: "Cierre mensual" },
  { value: "alta", label: "Alta de proveedor" },
  { value: "reembolso", label: "Reembolso de gastos", hint: "Finanzas" },
  { value: "contrato", label: "Revisión de contrato", hint: "Legal" },
  { value: "archivado", label: "Inventario anual", disabled: true },
];

function SelectDemo() {
  const [one, setOne] = useState("cierre");
  const [many, setMany] = useState(["alta", "contrato"]);
  return (
    <>
      <label style={field}>
        <span style={label}>Proceso</span>
        <Select options={PROCESOS} value={one} onChange={(value) => setOne(value)} emptyLabel="Sin proceso" />
      </label>
      <label style={field}>
        <span style={label}>Procesos del informe</span>
        <Select options={PROCESOS} value={many} multiple onChange={(values) => setMany(values)} />
      </label>
    </>
  );
}

function DateFieldDemo() {
  const [value, setValue] = useState("2026-12-15");
  return (
    <label style={field}>
      <span style={label}>Fecha de entrega</span>
      <DateField value={value} onChange={setValue} today={new Date(2026, 11, 15)} />
    </label>
  );
}

function CheckboxDemo() {
  const [all, setAll] = useState(false);
  return (
    <div style={{ display: "grid" }}>
      <Checkbox checked={all} onCheckedChange={setAll}>Acepto los términos del contrato</Checkbox>
      <Checkbox defaultChecked>Enviar copia a finanzas</Checkbox>
      <Checkbox indeterminate>Facturas del mes (3 de 7)</Checkbox>
      <Checkbox disabled>Archivar al cerrar</Checkbox>
    </div>
  );
}

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger>Editar workspace</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar workspace</DialogTitle>
          <DialogDescription>El nombre se ve en el menú de cuenta de todas las personas del equipo.</DialogDescription>
        </DialogHeader>
        <label style={{ display: "grid", gap: 8 }}>
          <span style={label}>Nombre</span>
          <input className="agcs-input" defaultValue="Estudio" />
        </label>
        <DialogFooter>
          <DialogClose>Cancelar</DialogClose>
          <DialogClose className="agcs-button--primary">Guardar</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  link: { render: () => <LinkDemo /> },
  open: { render: () => <OpenDemo />, note: "Pasa el puntero o el foco por una fila." },
  segmented: { render: () => <SegmentedDemo /> },
  switch: { render: () => <SwitchDemo /> },
  disclosure: { render: () => <><DisclosureDemo /><MenuDemo /></>, note: "Disclosure abre dentro de la página; Menu, a la derecha, es el único panel anclado de las apps." },
  select: { render: () => <SelectDemo /> },
  "date-field": { render: () => <DateFieldDemo /> },
  chevron: { render: () => <span style={{ fontSize: 24 }}><Chevron /> Stay Forward</span> },
  "brand-footer": { render: () => <div style={{ width: "100%" }}><BrandFooter /></div> },
  "lab-stamp": { render: () => <LabStamp version={7} /> },
  "brand-icon": { render: () => null, note: "Las imágenes viven en agcs-design-system/assets; el catálogo no las trae." },
  bpmn: { render: () => null, note: "Tema para bpmn-js: se ve en los diagramas de procesos de las apps." },
  checkbox: { render: () => <CheckboxDemo /> },
  dialog: { render: () => <DialogDemo /> },
};
