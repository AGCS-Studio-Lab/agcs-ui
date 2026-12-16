"use client";
// Pantalla base · Detalle (16.12.2026). Un registro: qué es, cómo va y qué
// se decidió.
//
// - Volver con la flecha y el nombre del destino («← Bets»), arriba del
//   encabezado (ux-rules.md §6). El estado va escrito en un Badge junto al
//   título.
// - Un guardrail cruzado se avisa arriba con Alert: qué pasó, por qué y qué
//   hacer (ux-rules.md §4).
// - Contenido a la izquierda (hipótesis, métricas con su meta, check-ins) y
//   los datos del registro a la derecha, en DescriptionList.
// - Editar es un enlace con forma de botón; Archivar pide confirmación con
//   AlertDialog, que dice la consecuencia (ux-rules.md §5). El resultado se
//   muestra en la página, donde ocurrió.
//
// Los datos son de ejemplo. Cambia los <a> por el Link de tu router.
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert.jsx";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../ui/alert-dialog.jsx";
import { Badge } from "../ui/badge.jsx";
import { Button } from "../ui/button.jsx";
import { DataTable } from "../ui/data-table.jsx";
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from "../ui/description-list.jsx";
import {
  PageActions, PageAside, PageBack, PageBody, PageColumns, PageEyebrow, PageHeader, PageHeaderContent, PageMeta,
  PageSection, PageSectionHeader, PageSectionTitle, PageTitle,
} from "../ui/page.jsx";
import { Stat, StatComparison, StatGroup, StatLabel, StatState, StatValue } from "../ui/stat.jsx";

export const STATES = { ok: "On-track", warn: "En riesgo", risk: "Guardrail cruzado" };

const LONG = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric" });
const MONEY = { style: "currency", currency: "MXN", maximumFractionDigits: 0 };
const fromISO = (value) => { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d); };

export const BET = {
  id: "b-07",
  name: "Onboarding asistido",
  stage: "Experiment",
  state: "risk",
  dri: "Sofía Ruiz",
  market: "México",
  area: "Studio",
  start: "2026-10-02",
  end: null,
  budget: 260000,
  hypothesis: "Si una persona de soporte acompaña la primera semana, la activación sube de 25% a 40% sin que el costo de adquisición pase de $600 por cliente.",
  guardrail: {
    title: "Guardrail cruzado: costo de adquisición",
    body: "El costo de adquisición es de $1,260 por cliente, 2.1 veces la meta de $600, desde el 12 de diciembre. La causa es el tiempo de soporte por cuenta. Decide en el próximo check-in si el bet sigue, cambia o se cierra.",
  },
  metrics: [
    { label: "Costo de adquisición", value: 1260, format: MONEY, comparison: "Meta: $600", state: "risk" },
    { label: "Activación", value: 0.34, format: { style: "percent" }, comparison: "Meta: 40%", state: "warn" },
    { label: "Clientes nuevos", value: 112, delta: 18, comparison: "vs noviembre" },
  ],
  checkIns: [
    { id: "c-39", date: "2026-12-12", decision: "Cambiar", note: "Bajar las horas de soporte a cuatro por cuenta." },
    { id: "c-31", date: "2026-11-28", decision: "Seguir", note: "La activación sube; el costo todavía está en la meta." },
    { id: "c-22", date: "2026-11-14", decision: "Seguir", note: "Primeras 40 cuentas con acompañamiento." },
  ],
};

const checkInColumns = [
  { key: "date", header: "Fecha", sortable: true, cell: (row) => LONG.format(fromISO(row.date)) },
  { key: "decision", header: "Decisión", sortable: true },
  { key: "note", header: "Nota" },
];

/** @param {{ bet?: typeof BET, onArchive?: (bet: typeof BET) => void }} props */
export function DetailScreen({ bet = BET, onArchive }) {
  const [archived, setArchived] = useState(false);
  return (
    <PageBody>
      <PageHeader>
        <PageHeaderContent>
          <PageBack href="/bets">Bets</PageBack>
          <PageEyebrow>Bet · {bet.stage}</PageEyebrow>
          <PageTitle>{bet.name}</PageTitle>
          <Badge variant={archived ? "muted" : bet.state}>{archived ? "Archivado" : STATES[bet.state]}</Badge>
          <PageMeta>DRI {bet.dri} · {bet.market} · desde el {LONG.format(fromISO(bet.start))}</PageMeta>
        </PageHeaderContent>
        <PageActions>
          <Button href={`/bets/${bet.id}/editar`}>Editar</Button>
          <AlertDialog>
            <AlertDialogTrigger disabled={archived}>Archivar</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Archivar «{bet.name}»?</AlertDialogTitle>
                <AlertDialogDescription>
                  Deja de contar en el portafolio y sus check-ins quedan de solo lectura. Puedes restaurarlo desde
                  Archivados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel />
                <AlertDialogAction onClick={() => { setArchived(true); onArchive?.(bet); }}>Archivar bet</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </PageActions>
      </PageHeader>

      {archived ? (
        <Alert variant="info">
          <AlertTitle>«{bet.name}» quedó archivado</AlertTitle>
          <AlertDescription>Ya no cuenta en el portafolio. Lo encuentras en Archivados.</AlertDescription>
        </Alert>
      ) : bet.state === "risk" && bet.guardrail ? (
        <Alert variant="destructive">
          <AlertTitle>{bet.guardrail.title}</AlertTitle>
          <AlertDescription>{bet.guardrail.body}</AlertDescription>
        </Alert>
      ) : null}

      <PageColumns>
        <div>
          <PageSection>
            <PageSectionHeader>
              <PageSectionTitle>Hipótesis</PageSectionTitle>
            </PageSectionHeader>
            <p className="agcs-p">{bet.hypothesis}</p>
          </PageSection>

          <PageSection>
            <PageSectionHeader>
              <PageSectionTitle>Métricas</PageSectionTitle>
            </PageSectionHeader>
            <StatGroup aria-label={`Métricas de ${bet.name}`}>
              {bet.metrics.map((metric) => (
                <Stat key={metric.label}>
                  <StatLabel>{metric.label}</StatLabel>
                  <StatValue value={metric.value} format={metric.format} />
                  <StatComparison delta={metric.delta}>{metric.comparison}</StatComparison>
                  {metric.state ? <StatState><Badge variant={metric.state}>{STATES[metric.state]}</Badge></StatState> : null}
                </Stat>
              ))}
            </StatGroup>
          </PageSection>

          <PageSection>
            <PageSectionHeader>
              <PageSectionTitle>Check-ins</PageSectionTitle>
            </PageSectionHeader>
            <DataTable columns={checkInColumns} rows={bet.checkIns} defaultSorting={{ key: "date", direction: "desc" }}
              caption={`Decisiones de cada check-in de ${bet.name}, la más reciente primero`} />
          </PageSection>
        </div>

        <PageAside>
          <PageSection>
            <PageSectionHeader>
              <PageSectionTitle>Datos del bet</PageSectionTitle>
            </PageSectionHeader>
            <DescriptionList orientation="vertical">
              <DescriptionItem><DescriptionTerm>DRI</DescriptionTerm><DescriptionDetails>{bet.dri}</DescriptionDetails></DescriptionItem>
              <DescriptionItem><DescriptionTerm>Etapa</DescriptionTerm><DescriptionDetails>{bet.stage}</DescriptionDetails></DescriptionItem>
              <DescriptionItem><DescriptionTerm>Área y mercado</DescriptionTerm><DescriptionDetails>{bet.area} · {bet.market}</DescriptionDetails></DescriptionItem>
              <DescriptionItem><DescriptionTerm>Inicio</DescriptionTerm><DescriptionDetails>{LONG.format(fromISO(bet.start))}</DescriptionDetails></DescriptionItem>
              <DescriptionItem><DescriptionTerm>Cierre previsto</DescriptionTerm><DescriptionDetails>{bet.end ? LONG.format(fromISO(bet.end)) : "Sin fecha"}</DescriptionDetails></DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>Inversión</DescriptionTerm>
                <DescriptionDetails>{new Intl.NumberFormat("es-MX", MONEY).format(bet.budget)}</DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>
          </PageSection>
        </PageAside>
      </PageColumns>
    </PageBody>
  );
}
