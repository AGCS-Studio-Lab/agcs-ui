"use client";
// Pantalla base · Dashboard (16.12.2026). La entrada de un módulo con sus
// indicadores, un gráfico y lo que requiere atención.
//
// - Arriba, ModuleEntry sobre el grid: es el divider del módulo. Lo de abajo
//   va plano (docs/grid.md §2).
// - Cuatro indicadores como mucho, cada uno con su comparación y, si aplica,
//   su estado escrito (ux-rules.md §3).
// - El gráfico va en gris con UN dato en lime y borde negro: el foco de la
//   vista. Eje desde cero, cifra sobre la barra y la conclusión escrita abajo.
// - «Requieren atención»: filas que abren el bet, con .agcs-open; el estado va
//   escrito en el Badge.
// - Cada sección carga y falla por su cuenta (ux-rules.md §4): ver
//   blocks/states.jsx.
//
// Los datos son de ejemplo. Cambia los <a> por el Link de tu router.
import { Fragment } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts";
import { Badge } from "../ui/badge.jsx";
import { ChartContainer, FOCUS_MARK } from "../ui/chart.jsx";
import { DataTable } from "../ui/data-table.jsx";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from "../ui/item.jsx";
import {
  ModuleEntry, ModuleEntryIcon, PageAside, PageBody, PageColumns, PageEyebrow, PageHeaderContent, PageMeta,
  PageSection, PageSectionDescription, PageSectionHeader, PageSectionTitle, PageSubtitle, PageTitle,
} from "../ui/page.jsx";
import { Stat, StatComparison, StatGroup, StatLabel, StatState, StatValue } from "../ui/stat.jsx";

export const STATES = { ok: "On-track", warn: "En riesgo", risk: "Guardrail cruzado" };

const DATE = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });
const NUMBER = new Intl.NumberFormat("es-MX");
const fromISO = (value) => { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d); };

export const DASHBOARD = {
  period: "Q4 2026",
  updated: "hoy 09:40",
  stages: [
    { stage: "Prototype", bets: 6 },
    { stage: "Experiment", bets: 9 },
    { stage: "Validate", bets: 4 },
    { stage: "Escalamiento", bets: 5 },
  ],
  focus: "Experiment",
  attention: [
    { id: "b-07", name: "Onboarding asistido", reason: "CAC de 2.1 veces la meta", state: "risk" },
    { id: "b-12", name: "Precios por volumen", reason: "Sin check-in en tres semanas", state: "warn" },
    { id: "b-03", name: "Marketplace B2B", reason: "Conversión de 1.8% contra 3% de meta", state: "warn" },
  ],
  checkIns: [
    { id: "c-41", bet: "Marketplace B2B", betId: "b-03", dri: "Luis Méndez", stage: "Experiment", state: "warn", date: "2026-12-15" },
    { id: "c-40", bet: "Cobranza automática", betId: "b-09", dri: "Ana Torres", stage: "Validate", state: "ok", date: "2026-12-14" },
    { id: "c-39", bet: "Onboarding asistido", betId: "b-07", dri: "Sofía Ruiz", stage: "Experiment", state: "risk", date: "2026-12-12" },
    { id: "c-38", bet: "Reportes para dirección", betId: "b-15", dri: "Diego Paz", stage: "Escalamiento", state: "ok", date: "2026-12-11" },
    { id: "c-37", bet: "App de campo", betId: "b-05", dri: "Ana Torres", stage: "Prototype", state: "ok", date: "2026-12-10" },
  ],
};

/** Binoculares, el ícono de exploración. Cámbialo por el de tu módulo en la librería de AGCS. */
function ModuleIcon() {
  return (
    <svg viewBox="0 0 128 128" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" focusable="false">
      <circle cx="36" cy="84" r="24" />
      <circle cx="92" cy="84" r="24" />
      <path d="M52 66l8-38h8l8 38M56 84h16M20 70l12-42h16M108 70 96 28H80" />
    </svg>
  );
}

const columns = [
  { key: "bet", header: "Bet", sortable: true, cell: (row) => <a className="agcs-link" href={`/bets/${row.betId}`}>{row.bet}</a> },
  { key: "dri", header: "DRI", sortable: true },
  { key: "stage", header: "Etapa", sortable: true },
  { key: "state", header: "Estado", sortable: true, sortValue: (row) => STATES[row.state],
    cell: (row) => <Badge variant={row.state}>{STATES[row.state]}</Badge> },
  { key: "date", header: "Fecha", sortable: true, cell: (row) => DATE.format(fromISO(row.date)) },
];

/** @param {{ data?: typeof DASHBOARD }} props */
export function DashboardScreen({ data = DASHBOARD }) {
  const total = data.stages.reduce((sum, row) => sum + row.bets, 0);
  const focus = data.stages.find((row) => row.stage === data.focus);
  const share = focus && total ? focus.bets / total : 0;
  const config = { bets: { label: "Bets" } };
  return (
    <>
      <ModuleEntry>
        <PageHeaderContent>
          <PageEyebrow>Explore portfolio · {data.period}</PageEyebrow>
          <PageTitle>Portafolio de bets</PageTitle>
          <PageSubtitle>{data.focus} concentra el portafolio este trimestre</PageSubtitle>
          <PageMeta>{NUMBER.format(total)} bets activos · actualizado {data.updated}</PageMeta>
        </PageHeaderContent>
        <ModuleEntryIcon><ModuleIcon /></ModuleEntryIcon>
      </ModuleEntry>
      <PageBody>
        <StatGroup aria-label={`Indicadores de ${data.period}`}>
          <Stat>
            <StatLabel>Bets activos</StatLabel>
            <StatValue value={total} />
            <StatComparison delta={3}>vs Q3</StatComparison>
          </Stat>
          <Stat>
            <StatLabel>En {data.focus}</StatLabel>
            <StatValue value={focus?.bets ?? 0} />
            <StatComparison>{new Intl.NumberFormat("es-MX", { style: "percent" }).format(share)} del portafolio</StatComparison>
          </Stat>
          <Stat>
            <StatLabel>Tasa de validación</StatLabel>
            <StatValue value={0.42} format={{ style: "percent" }} />
            <StatComparison delta={6}>pts vs Q3</StatComparison>
          </Stat>
          <Stat>
            <StatLabel>Guardrails cruzados</StatLabel>
            <StatValue value={data.attention.filter((row) => row.state === "risk").length} />
            <StatComparison>Revisar antes del viernes</StatComparison>
            <StatState><Badge variant="risk">{STATES.risk}</Badge></StatState>
          </Stat>
        </StatGroup>

        <PageColumns>
          <div>
            <PageSection>
              <PageSectionHeader>
                <PageSectionTitle>Bets por etapa</PageSectionTitle>
                <PageSectionDescription>Bets activos en cada etapa al cierre de hoy.</PageSectionDescription>
              </PageSectionHeader>
              <figure className="agcs-chart-figure">
                <ChartContainer config={config} id="dashboard-etapas" role="img"
                  aria-label={data.stages.map((row) => `${row.stage}: ${row.bets}`).join(", ")}>
                  <BarChart data={data.stages} margin={{ top: 24, right: 8, bottom: 0, left: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="stage" tickLine={false} axisLine={false} />
                    <YAxis hide domain={[0, "auto"]} />
                    <Bar dataKey="bets" fill="var(--color-bets)" isAnimationActive={false}>
                      {data.stages.map((row) => <Cell key={row.stage} {...(row.stage === data.focus ? FOCUS_MARK : null)} />)}
                      <LabelList dataKey="bets" position="top" formatter={(value) => NUMBER.format(value)} />
                    </Bar>
                  </BarChart>
                </ChartContainer>
                <figcaption>
                  {data.focus} tiene {focus?.bets ?? 0} de {total} bets.
                </figcaption>
              </figure>
            </PageSection>

            <PageSection>
              <PageSectionHeader>
                <PageSectionTitle>Check-ins recientes</PageSectionTitle>
              </PageSectionHeader>
              <DataTable columns={columns} rows={data.checkIns} defaultSorting={{ key: "date", direction: "desc" }}
                caption="Los últimos cinco check-ins del portafolio" />
            </PageSection>
          </div>

          <PageAside>
            <PageSection>
              <PageSectionHeader>
                <PageSectionTitle>Requieren atención</PageSectionTitle>
                <PageSectionDescription>Guardrails cruzados y bets en riesgo, el más urgente primero.</PageSectionDescription>
              </PageSectionHeader>
              <ItemGroup aria-label="Bets que requieren atención">
                {data.attention.map((row, index) => (
                  <Fragment key={row.id}>
                    {index > 0 ? <ItemSeparator /> : null}
                    <div role="listitem">
                      <Item href={`/bets/${row.id}`}>
                        <ItemContent>
                          <ItemTitle>{row.name}</ItemTitle>
                          <ItemDescription>{row.reason}</ItemDescription>
                          <Badge variant={row.state}>{STATES[row.state]}</Badge>
                        </ItemContent>
                      </Item>
                    </div>
                  </Fragment>
                ))}
              </ItemGroup>
              <a className="agcs-link" href="/bets?estado=atencion">Ver todos los bets que requieren atención</a>
            </PageSection>
          </PageAside>
        </PageColumns>
      </PageBody>
    </>
  );
}
