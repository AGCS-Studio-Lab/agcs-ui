// Muestras del catálogo: lote C (Alert Dialog, Sheet, Drawer, Popover, Hover
// Card, Popup Menu, Context Menu, Menubar, Navigation Menu, Toast, Command).
import { useEffect, useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../../ui/alert-dialog.jsx";
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
  CommandShortcut,
} from "../../ui/command.jsx";
import {
  ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuRadioGroup,
  ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuSub, ContextMenuSubContent,
  ContextMenuSubTrigger, ContextMenuTrigger,
} from "../../ui/context-menu.jsx";
import {
  Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "../../ui/drawer.jsx";
import { Field, FieldGroup, FieldLabel } from "../../ui/field.jsx";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../ui/hover-card.jsx";
import { Input } from "../../ui/input.jsx";
import { Kbd, KbdGroup } from "../../ui/kbd.jsx";
import {
  Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup,
  MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger,
} from "../../ui/menubar.jsx";
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList,
  NavigationMenuTrigger, navigationMenuTriggerStyle,
} from "../../ui/navigation-menu.jsx";
import {
  Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger,
} from "../../ui/popover.jsx";
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "../../ui/sheet.jsx";
import { Toaster, toast } from "../../ui/toast.jsx";

/** Línea de estado escrita bajo cada muestra: el resultado de la acción, en texto. */
function Status({ children, error = false }) {
  return (
    <p role="status" style={{ flexBasis: "100%", margin: 0, color: error ? "var(--text-error)" : "var(--ink-2)" }}>
      {children}
    </p>
  );
}

const stack = { display: "flex", flexDirection: "column", gap: 4 };
const muted = { color: "var(--ink-2)" };

/* ---------- Alert Dialog ---------- */

function AlertDialogDemo() {
  const [status, setStatus] = useState("Sin cambios.");
  return (
    <>
      <AlertDialog>
        <AlertDialogTrigger>Archivar proceso</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Archivar «Alta de proveedores»?</AlertDialogTitle>
            <AlertDialogDescription>
              Deja de aparecer en el tablero. Puedes restaurarlo desde Archivados cuando quieras.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel />
            <AlertDialogAction onClick={() => setStatus("Proceso «Alta de proveedores» archivado.")}>
              Archivar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog>
        <AlertDialogTrigger>Borrar workspace</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar el workspace Finanzas 2025?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borran sus 14 procesos y 38 facturas. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel />
            <AlertDialogAction variant="destructive" onClick={() => setStatus("Workspace Finanzas 2025 borrado.")}>
              Borrar workspace
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Status>{status}</Status>
    </>
  );
}

/* ---------- Sheet ---------- */

function SheetDemo() {
  const [status, setStatus] = useState("Filtros: todos los procesos.");
  const [owner, setOwner] = useState("");
  return (
    <>
      <Sheet>
        <SheetTrigger>Filtros</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Filtros</SheetTitle>
            <SheetDescription>Acota la lista de procesos del workspace.</SheetDescription>
          </SheetHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="demo-sheet-owner">Responsable</FieldLabel>
              <Input id="demo-sheet-owner" placeholder="Nombre o correo" value={owner}
                onChange={(event) => setOwner(event.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="demo-sheet-area">Área</FieldLabel>
              <Input id="demo-sheet-area" placeholder="Finanzas, Operaciones…" />
            </Field>
          </FieldGroup>
          <SheetFooter>
            <SheetClose>Cancelar</SheetClose>
            <SheetClose className="agcs-button--primary"
              onClick={() => setStatus(owner.trim() ? `Filtros: responsable «${owner.trim()}».` : "Filtros: todos los procesos.")}>
              Aplicar filtros
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>Workspaces</SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Workspaces</SheetTitle>
            <SheetDescription>Entra desde la izquierda.</SheetDescription>
          </SheetHeader>
          <ul style={{ ...stack, gap: 12, margin: 0, padding: 0, listStyle: "none" }}>
            <li>Finanzas 2025</li>
            <li>Operaciones</li>
            <li>Personas</li>
          </ul>
        </SheetContent>
      </Sheet>
      <Status>{status}</Status>
    </>
  );
}

/* ---------- Drawer ---------- */

function DrawerDemo() {
  const [status, setStatus] = useState("Factura F-2025-118 en Pendientes.");
  const folders = ["Pendientes", "Aprobadas", "Pagadas"];
  return (
    <>
      <Drawer>
        <DrawerTrigger>Mover factura</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Mover F-2025-118</DrawerTitle>
            <DrawerDescription>Elige la carpeta de destino.</DrawerDescription>
          </DrawerHeader>
          <div style={{ ...stack, gap: 8 }}>
            {folders.map((folder) => (
              <DrawerClose key={folder} onClick={() => setStatus(`Factura F-2025-118 en ${folder}.`)}>{folder}</DrawerClose>
            ))}
          </div>
          <DrawerFooter>
            <DrawerClose>Cancelar</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Status>{status}</Status>
    </>
  );
}

/* ---------- Popover ---------- */

function PopoverDemo() {
  const [size, setSize] = useState({ width: "1280", height: "720" });
  return (
    <>
      <Popover>
        <PopoverTrigger>Dimensiones</PopoverTrigger>
        <PopoverContent align="start">
          <PopoverHeader>
            <PopoverTitle>Dimensiones</PopoverTitle>
            <PopoverDescription>Tamaño de la exportación, en píxeles.</PopoverDescription>
          </PopoverHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="demo-popover-width">Ancho</FieldLabel>
              <Input id="demo-popover-width" inputMode="numeric" value={size.width}
                onChange={(event) => setSize({ ...size, width: event.target.value })} />
            </Field>
            <Field>
              <FieldLabel htmlFor="demo-popover-height">Alto</FieldLabel>
              <Input id="demo-popover-height" inputMode="numeric" value={size.height}
                onChange={(event) => setSize({ ...size, height: event.target.value })} />
            </Field>
          </FieldGroup>
          <PopoverClose className="agcs-button">Listo</PopoverClose>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>Quién lo ve</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Visible para el workspace</PopoverTitle>
            <PopoverDescription>
              Las 12 personas de Operaciones pueden ver y comentar este proceso. Solo Ana Pérez puede editarlo.
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <Status>Exportación: {size.width || "—"} × {size.height || "—"} px.</Status>
    </>
  );
}

/* ---------- Hover Card ---------- */

function HoverCardDemo() {
  return (
    <p style={{ margin: 0 }}>
      Responsable del proceso:{" "}
      <HoverCard>
        <HoverCardTrigger href="#hover-card" className="agcs-link" delay={300}
          onClick={(event) => event.preventDefault()}>
          Ana Pérez
        </HoverCardTrigger>
        <HoverCardContent>
          <strong>Ana Pérez</strong>
          <span style={muted}>Líder de Operaciones · Workspace Operaciones</span>
          <span style={muted}>Responsable de 6 procesos activos.</span>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}

/* ---------- Context Menu ---------- */

function ContextMenuDemo() {
  const [status, setStatus] = useState("Última acción: ninguna.");
  const [archived, setArchived] = useState(false);
  const [order, setOrder] = useState("fecha");
  const act = (text) => () => setStatus(`Última acción: ${text}.`);
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", width: "min(420px, 100%)",
            minHeight: 160, padding: 24, border: "1px solid var(--rule)", color: "var(--ink-2)", textAlign: "center",
          }}
        >
          Factura F-2025-118 · Proveedor Norte · 4.250,00 €
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={act("abrir")}>Abrir</ContextMenuItem>
          <ContextMenuItem onClick={act("duplicar")}>Duplicar<ContextMenuShortcut>⌘D</ContextMenuShortcut></ContextMenuItem>
          <ContextMenuItem disabled>Enviar por correo</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Mover a</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={act("mover a Aprobadas")}>Aprobadas</ContextMenuItem>
              <ContextMenuItem onClick={act("mover a Pagadas")}>Pagadas</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked={archived} onCheckedChange={setArchived}>
            Mostrar archivadas
          </ContextMenuCheckboxItem>
          <ContextMenuRadioGroup value={order} onValueChange={setOrder}>
            <ContextMenuLabel>Ordenar por</ContextMenuLabel>
            <ContextMenuRadioItem value="fecha">Fecha</ContextMenuRadioItem>
            <ContextMenuRadioItem value="monto">Monto</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onClick={act("borrar")}>Borrar factura</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Status>
        {status} Archivadas: {archived ? "visibles" : "ocultas"}. Orden: {order}.
      </Status>
    </>
  );
}

/* ---------- Menubar ---------- */

function MenubarDemo() {
  const [status, setStatus] = useState("Última acción: ninguna.");
  const [grid, setGrid] = useState(true);
  const [density, setDensity] = useState("comoda");
  const act = (text) => () => setStatus(`Última acción: ${text}.`);
  return (
    <>
      <div style={{ width: "100%" }}>
        <Menubar aria-label="Editor de procesos">
          <MenubarMenu>
            <MenubarTrigger>Archivo</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={act("nuevo proceso")}>Nuevo proceso<MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
              <MenubarItem onClick={act("abrir")}>Abrir…<MenubarShortcut>⌘O</MenubarShortcut></MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger>Exportar</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onClick={act("exportar a PDF")}>PDF</MenubarItem>
                  <MenubarItem onClick={act("exportar a CSV")}>CSV</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem variant="destructive" onClick={act("borrar proceso")}>Borrar proceso</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Editar</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={act("deshacer")}>Deshacer<MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
              <MenubarItem onClick={act("rehacer")}>Rehacer<MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
              <MenubarSeparator />
              <MenubarItem disabled>Pegar<MenubarShortcut>⌘V</MenubarShortcut></MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Ver</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={grid} onCheckedChange={setGrid}>Mostrar cuadrícula</MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarRadioGroup value={density} onValueChange={setDensity}>
                <MenubarLabel>Densidad</MenubarLabel>
                <MenubarRadioItem value="comoda">Cómoda</MenubarRadioItem>
                <MenubarRadioItem value="compacta">Compacta</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
      <Status>
        {status} Cuadrícula: {grid ? "visible" : "oculta"}. Densidad: {density === "comoda" ? "cómoda" : "compacta"}.
      </Status>
    </>
  );
}

/* ---------- Navigation Menu ---------- */

/** @param {{ title: string, children: import("react").ReactNode, active?: boolean }} props */
function NavLink({ title, children, active = false }) {
  return (
    <NavigationMenuLink href="#navigation-menu" active={active} onClick={(event) => event.preventDefault()}>
      <strong>{title}</strong>
      <span style={muted}>{children}</span>
    </NavigationMenuLink>
  );
}

function NavigationMenuDemo() {
  return (
    <NavigationMenu aria-label="Sitio de AGCS">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Servicios</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavLink title="Estrategia" active>Diagnóstico y hoja de ruta de la organización.</NavLink>
            <NavLink title="Diseño de procesos">Mapas BPMN, responsables y métricas por proceso.</NavLink>
            <NavLink title="Implementación">Acompañamiento hasta que el equipo opera solo.</NavLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Casos</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavLink title="Logística regional">Cierre mensual de 9 a 3 días.</NavLink>
            <NavLink title="Red de clínicas">Alta de pacientes con un solo formulario.</NavLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#navigation-menu" className={navigationMenuTriggerStyle()}
            onClick={(event) => event.preventDefault()}>
            Contacto
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

/* ---------- Toast ---------- */

function ToastDemo() {
  const [error, setError] = useState("");
  return (
    <>
      <Toaster />
      <button type="button" className="agcs-button"
        onClick={() => toast.success("Cambios guardados", { description: "Proceso «Alta de proveedores»." })}>
        Guardar cambios
      </button>
      <button type="button" className="agcs-button"
        onClick={() => toast("Factura F-2025-118 archivada", {
          action: { label: "Deshacer", onClick: () => toast.info("Factura F-2025-118 restaurada") },
        })}>
        Archivar factura
      </button>
      <button type="button" className="agcs-button"
        onClick={() => {
          setError("No se pudo sincronizar Finanzas 2025. Reintenta en unos minutos.");
          toast.error("No se pudo sincronizar", { description: "Finanzas 2025 sigue con los datos de ayer." });
        }}>
        Sincronizar
      </button>
      {error ? <Status error>{error}</Status> : null}
    </>
  );
}

/* ---------- Command ---------- */

/** @param {{ onPick: (text: string) => void }} props */
function CommandItems({ onPick }) {
  return (
    <>
      <CommandInput placeholder="Busca un proceso, workspace o ajuste…" />
      <CommandList>
        <CommandEmpty />
        <CommandGroup heading="Procesos">
          <CommandItem onSelect={() => onPick("Nuevo proceso")}>Nuevo proceso<CommandShortcut>⌘N</CommandShortcut></CommandItem>
          <CommandItem keywords={["proveedores", "compras"]} onSelect={() => onPick("Alta de proveedores")}>
            Alta de proveedores
          </CommandItem>
          <CommandItem onSelect={() => onPick("Cierre contable")}>Cierre contable</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Workspaces">
          <CommandItem onSelect={() => onPick("Finanzas 2025")}>Finanzas 2025</CommandItem>
          <CommandItem onSelect={() => onPick("Operaciones")}>Operaciones</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Cuenta">
          <CommandItem onSelect={() => onPick("Perfil")}>Perfil<CommandShortcut>⌘P</CommandShortcut></CommandItem>
          <CommandItem onSelect={() => onPick("Facturación")}>Facturación</CommandItem>
          <CommandItem disabled>Cambiar de organización</CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  );
}

function CommandDemo() {
  const [status, setStatus] = useState("Elegido: nada.");
  const [open, setOpen] = useState(false);
  const pick = (text) => setStatus(`Elegido: ${text}.`);

  useEffect(() => {
    /** @param {KeyboardEvent} event */
    function onKey(event) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div style={{ width: "min(420px, 100%)" }}>
        <Command label="Acciones del workspace">
          <CommandItems onPick={pick} />
        </Command>
      </div>
      <div style={{ ...stack, alignItems: "flex-start", gap: 8 }}>
        <button type="button" className="agcs-button" onClick={() => setOpen(true)}>Abrir paleta</button>
        <KbdGroup><Kbd>Ctrl</Kbd> + <Kbd>K</Kbd></KbdGroup>
      </div>
      <CommandDialog open={open} onOpenChange={setOpen} label="Acciones del workspace">
        <CommandItems
          onPick={(text) => {
            pick(text);
            setOpen(false);
          }}
        />
      </CommandDialog>
      <Status>{status}</Status>
    </>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  "alert-dialog": { render: () => <AlertDialogDemo /> },
  sheet: { render: () => <SheetDemo /> },
  drawer: {
    render: () => <DrawerDemo />,
    note: "En pantallas táctiles se cierra arrastrándolo hacia abajo.",
  },
  popover: { render: () => <PopoverDemo /> },
  "hover-card": {
    render: () => <HoverCardDemo />,
    note: "Pasa el puntero sobre el nombre o enfócalo con Tab.",
  },
  "popup-menu": {
    render: () => null,
    note: "Son las piezas de Context Menu y Menubar: se ven en esas dos muestras.",
  },
  "context-menu": {
    render: () => <ContextMenuDemo />,
    note: "Clic derecho dentro del área, o pulsación larga en pantalla táctil.",
  },
  menubar: { render: () => <MenubarDemo /> },
  "navigation-menu": {
    render: () => <NavigationMenuDemo />,
    note: "Pasa el puntero o haz clic en Servicios o Casos; las flechas recorren la barra.",
  },
  toast: {
    render: () => <ToastDemo />,
    note: "Los avisos salen abajo a la derecha de la página; F6 lleva el foco a ellos.",
  },
  command: {
    render: () => <CommandDemo />,
    note: "Ctrl K o ⌘K también abre la paleta en un diálogo.",
  },
};
