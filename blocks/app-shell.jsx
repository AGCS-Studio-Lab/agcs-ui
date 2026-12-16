"use client";
// Pantalla base · AppShell (16.12.2026). El marco de toda app de AGCS: el
// lateral con el ítem de navegación y, a su pie, el menú de cuenta y
// workspace; la barra de arriba con el nombre de la sección; y el contenido
// de cada pantalla.
//
// - El lateral es Sidebar: su SidebarMenuButton es el NavItem de la app. El
//   destino elegido va en lime con su marca negra: es el lime del menú.
// - El menú de cuenta y workspace es Menu de ui/disclosure.jsx, el único
//   panel anclado de la app junto con la lista de Select (ux-rules.md §6).
//   Va al pie del lateral y abre hacia arriba (README, «Menú y disclosure»);
//   la lista de workspaces es un Disclosure dentro del menú. Con el lateral
//   contraído, el botón queda solo con el chevron y el panel toma el ancho
//   de su texto.
// - Bajo 768 px, el botón del lateral dice «Menú» y abre el lateral debajo de
//   la barra.
// - Cada destino es un enlace: pasa el Link del router en `linkAs` y la ruta
//   en `href` de NAV. Sin router, `onNavigate` recibe la clave.
//
// Cambia NAV por los módulos de tu app (cinco como mucho en el primer nivel,
// ux-rules.md §7) y los íconos por los de la librería de AGCS o Lucide a 1.5 px.
import {
  Disclosure, DisclosurePanel, DisclosureTrigger, Menu, MenuItem, MenuLabel, MenuPanel, MenuSeparator, MenuTrigger,
} from "../ui/disclosure.jsx";
import { PageBar, PageBarTitle } from "../ui/page.jsx";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
  useSidebar,
} from "../ui/sidebar.jsx";

/** Ícono de línea de 1.5 px en currentColor. */
function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

export const NAV = [
  { group: "Portafolio", items: [
    { key: "inicio", label: "Inicio", href: "/", icon: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6" },
    { key: "bets", label: "Bets", href: "/bets", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2", badge: 2 },
    { key: "check-ins", label: "Check-ins", href: "/check-ins", icon: "M4 4h16v16H4zM8 12l3 3 5-6" },
  ] },
  { group: "Workspace", items: [
    { key: "personas", label: "Personas", href: "/personas", icon: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M18 15c2 .5 3 2.5 3 5" },
    { key: "ajustes", label: "Ajustes", href: "/ajustes", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2M17 7l1.5-1.5M5.5 18.5 7 17M17 17l1.5 1.5M5.5 5.5 7 7" },
  ] },
];

export const WORKSPACES = ["Studio", "Lab"];

/** El menú de cuenta y workspace del pie del lateral. */
function AccountMenu({ user, workspace, linkAs, onWorkspaceChange, onSignOut }) {
  const { state, isMobile } = useSidebar();
  const compact = state === "collapsed" && !isMobile;
  return (
    <Menu placement="top" align={compact ? "start" : "stretch"}>
      <MenuTrigger variant={compact ? "icon" : "field"} aria-label={compact ? `Cuenta: ${user} · ${workspace}` : undefined}>
        {compact ? null : `${user} · ${workspace}`}
      </MenuTrigger>
      <MenuPanel aria-label="Cuenta">
        <MenuLabel>{user}</MenuLabel>
        <Disclosure>
          <DisclosureTrigger>Cambiar workspace</DisclosureTrigger>
          <DisclosurePanel>
            {WORKSPACES.map((name) => (
              <MenuItem key={name} aria-current={name === workspace ? "true" : undefined}
                onSelect={() => onWorkspaceChange?.(name)}>
                {name}
              </MenuItem>
            ))}
          </DisclosurePanel>
        </Disclosure>
        <MenuSeparator />
        <MenuItem as={linkAs ?? "a"} href="/cuenta">Ajustes de la cuenta</MenuItem>
        <MenuItem onSelect={() => onSignOut?.()}>Cerrar sesión</MenuItem>
      </MenuPanel>
    </Menu>
  );
}

/**
 * @param {{
 *   active?: string,
 *   nav?: typeof NAV,
 *   linkAs?: import("react").ElementType,
 *   onNavigate?: (key: string) => void,
 *   user?: string,
 *   workspace?: string,
 *   onWorkspaceChange?: (name: string) => void,
 *   onSignOut?: () => void,
 *   children?: import("react").ReactNode,
 * }} props
 */
export function AppShell({
  active = "inicio", nav = NAV, linkAs, onNavigate, user = "Ana Torres", workspace = "Studio",
  onWorkspaceChange, onSignOut, children,
}) {
  const current = nav.flatMap((group) => group.items).find((item) => item.key === active);
  const go = (key) => onNavigate && ((event) => { event.preventDefault(); onNavigate(key); });
  return (
    <SidebarProvider>
      <Sidebar role="navigation" aria-label="Navegación principal">
        <SidebarContent>
          {nav.map(({ group, items }) => (
            <SidebarGroup key={group}>
              <SidebarGroupLabel>{group}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.key}>
                      <SidebarMenuButton as={linkAs} href={item.href} icon={<Icon d={item.icon} />}
                        isActive={item.key === active} onClick={go(item.key)}>
                        {item.label}
                      </SidebarMenuButton>
                      {item.badge ? (
                        <SidebarMenuBadge aria-label={`${item.badge} requieren atención`}>{item.badge}</SidebarMenuBadge>
                      ) : null}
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
              <SidebarMenuButton as={linkAs} href="/ayuda" isActive={active === "ayuda"} onClick={go("ayuda")}
                icon={<Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01" />}>
                Ayuda
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <AccountMenu user={user} workspace={workspace} linkAs={linkAs}
            onWorkspaceChange={onWorkspaceChange} onSignOut={onSignOut} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <PageBar>
          <SidebarTrigger />
          <PageBarTitle>{current?.label ?? "Ayuda"}</PageBarTitle>
        </PageBar>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
