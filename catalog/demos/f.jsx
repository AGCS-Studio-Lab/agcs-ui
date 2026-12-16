// Muestras del catálogo: lote F (piezas de pantalla y pantallas base).
// Cada pantalla va en un marco con su propio scroll; sus enlaces no navegan,
// salvo los que saltan dentro de la página (#campo).
import { useRef, useState } from "react";
import { AppShell } from "../../blocks/app-shell.jsx";
import { DashboardScreen } from "../../blocks/dashboard.jsx";
import { DetailScreen } from "../../blocks/detail.jsx";
import { FormScreen } from "../../blocks/form.jsx";
import { ListScreen } from "../../blocks/list.jsx";
import { SettingsScreen } from "../../blocks/settings.jsx";
import { SignInScreen } from "../../blocks/sign-in.jsx";
import { EmptyStage, NotFoundScreen, SectionError, SectionLoading } from "../../blocks/states.jsx";
import { Badge } from "../../ui/badge.jsx";
import { Button } from "../../ui/button.jsx";
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from "../../ui/description-list.jsx";
import { Field, FieldLabel } from "../../ui/field.jsx";
import { FilterChip, FilterChips } from "../../ui/filter-chips.jsx";
import { Input } from "../../ui/input.jsx";
import {
  PageActions, PageAside, PageBack, PageBody, PageColumns, PageEyebrow, PageHeader, PageHeaderContent, PageMeta,
  PageSection, PageSectionDescription, PageSectionHeader, PageSectionTitle, PageTitle,
} from "../../ui/page.jsx";
import { Stat, StatComparison, StatGroup, StatLabel, StatState, StatValue } from "../../ui/stat.jsx";

/** El marco de una pantalla: los enlaces no salen del catálogo. */
function Screen({ height = 760, children }) {
  return (
    <div className="catalog__screen" style={{ height }}
      onClickCapture={(event) => {
        const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
        if (link && !link.getAttribute("href").startsWith("#")) event.preventDefault();
      }}>
      {children}
    </div>
  );
}

/* ---- Piezas ------------------------------------------------------------ */

function PageDemo() {
  return (
    <Screen height="auto">
      <PageBody>
        <PageHeader>
          <PageHeaderContent>
            <PageBack href="/bets">Bets</PageBack>
            <PageEyebrow>Bet · Experiment</PageEyebrow>
            <PageTitle>Marketplace B2B</PageTitle>
            <PageMeta>DRI Luis Méndez · México · desde el 4 de septiembre de 2026</PageMeta>
          </PageHeaderContent>
          <PageActions>
            <Button href="/bets/b-03/editar">Editar</Button>
            <Button variant="primary">Registrar check-in</Button>
          </PageActions>
        </PageHeader>
        <PageColumns>
          <div>
            <PageSection>
              <PageSectionHeader>
                <PageSectionTitle>Hipótesis</PageSectionTitle>
                <PageSectionDescription>Lo que el bet quiere probar, con cifras.</PageSectionDescription>
              </PageSectionHeader>
              <p className="agcs-p">Si los distribuidores piden en línea, la conversión llega a 3% sin bajar el ticket promedio.</p>
            </PageSection>
          </div>
          <PageAside>
            <PageSection>
              <PageSectionHeader><PageSectionTitle>Estado</PageSectionTitle></PageSectionHeader>
              <Badge variant="warn">En riesgo</Badge>
            </PageSection>
          </PageAside>
        </PageColumns>
      </PageBody>
    </Screen>
  );
}

function StatDemo() {
  return (
    <StatGroup aria-label="Indicadores del portafolio" style={{ width: "100%" }}>
      <Stat>
        <StatLabel>Bets activos</StatLabel>
        <StatValue value={24} />
        <StatComparison delta={3}>vs Q3</StatComparison>
      </Stat>
      <Stat>
        <StatLabel>Inversión aprobada</StatLabel>
        <StatValue value={3540000} format={{ style: "currency", currency: "MXN", maximumFractionDigits: 0 }} />
        <StatComparison delta={-120000} format={{ style: "currency", currency: "MXN", maximumFractionDigits: 0 }}>vs Q3</StatComparison>
      </Stat>
      <Stat>
        <StatLabel>Tasa de validación</StatLabel>
        <StatValue value={0.42} format={{ style: "percent" }} />
        <StatComparison delta={6}>pts vs Q3</StatComparison>
        <StatState><Badge variant="ok">On-track</Badge></StatState>
      </Stat>
      <Stat>
        <StatLabel>Guardrails cruzados</StatLabel>
        <StatValue value={2} />
        <StatComparison>Revisar antes del viernes</StatComparison>
        <StatState><Badge variant="risk">Guardrail cruzado</Badge></StatState>
      </Stat>
    </StatGroup>
  );
}

const FILTERS = ["Etapa: Experiment", "Estado: En riesgo", "DRI: Luis Méndez"];

function FilterChipsDemo() {
  const [filters, setFilters] = useState(FILTERS);
  const search = useRef(null);
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 640 }}>
      <Field>
        <FieldLabel htmlFor="f-chips-buscar">Buscar</FieldLabel>
        <Input id="f-chips-buscar" ref={search} placeholder="Nombre del bet o DRI" />
      </Field>
      <FilterChips fallbackFocusRef={search} onClearAll={() => setFilters([])}>
        {filters.map((text) => (
          <FilterChip key={text} onRemove={() => setFilters((all) => all.filter((item) => item !== text))}>{text}</FilterChip>
        ))}
      </FilterChips>
      {filters.length === 0 ? <Button onClick={() => setFilters(FILTERS)} style={{ justifySelf: "start" }}>Volver a filtrar</Button> : null}
    </div>
  );
}

function DescriptionListDemo() {
  const rows = [["DRI", "Sofía Ruiz"], ["Etapa", "Experiment"], ["Inicio", "2 de octubre de 2026"], ["Cierre previsto", "Sin fecha"]];
  const list = (orientation) => (
    <DescriptionList orientation={orientation}>
      {rows.map(([term, value]) => (
        <DescriptionItem key={term}><DescriptionTerm>{term}</DescriptionTerm><DescriptionDetails>{value}</DescriptionDetails></DescriptionItem>
      ))}
    </DescriptionList>
  );
  return (
    <>
      <div style={{ flex: "2 1 360px", minWidth: 0 }}>{list("horizontal")}</div>
      <div style={{ flex: "1 1 200px", minWidth: 0 }}>{list("vertical")}</div>
    </>
  );
}

/* ---- Pantallas --------------------------------------------------------- */

function AppShellDemo() {
  const [active, setActive] = useState("inicio");
  const page = active === "inicio" ? <DashboardScreen /> : active === "bets" ? <ListScreen />
    : active === "ajustes" ? <SettingsScreen /> : <NotFoundScreen />;
  return (
    <Screen>
      <AppShell active={active} onNavigate={setActive}>{page}</AppShell>
    </Screen>
  );
}

function StatesDemo() {
  return (
    <Screen>
      <PageBody>
        <EmptyStage />
        <SectionLoading />
        <SectionError />
      </PageBody>
      <NotFoundScreen />
    </Screen>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  page: { render: () => <PageDemo />, column: true, note: "Las columnas pasan a una cuando el contenido mide menos de 960 px." },
  stat: { render: () => <StatDemo />, column: true },
  "filter-chips": { render: () => <FilterChipsDemo />, note: "Al quitar el último chip, el foco vuelve a la búsqueda." },
  "description-list": { render: () => <DescriptionListDemo /> },
  "app-shell": {
    render: () => <AppShellDemo />,
    column: true,
    note: "Inicio, Bets y Ajustes abren su pantalla; el resto muestra la página que no existe.",
  },
  dashboard: { render: () => <Screen><DashboardScreen /></Screen>, column: true },
  list: { render: () => <Screen><ListScreen /></Screen>, column: true, note: "Busca «mendez» o elige una etapa: el filtro queda como chip." },
  detail: { render: () => <Screen><DetailScreen /></Screen>, column: true },
  form: { render: () => <Screen><FormScreen /></Screen>, column: true, note: "Envía vacío para ver el resumen de lo que falta." },
  settings: { render: () => <Screen><SettingsScreen /></Screen>, column: true },
  "sign-in": { render: () => <Screen height={640}><SignInScreen /></Screen>, column: true },
  states: { render: () => <StatesDemo />, column: true },
};
