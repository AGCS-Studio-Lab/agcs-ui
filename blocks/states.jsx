"use client";
// Pantalla base · Estados (16.12.2026). Lo que se ve cuando no hay datos,
// cuando una sección carga o falla y cuando la página no existe
// (ux-rules.md §4: diseña todos, no solo el caso feliz).
//
// - EmptyStage: una vista sin datos todavía, sobre el grid. Dice por qué está
//   vacía y da una acción.
// - SectionLoading: el esqueleto de lo que viene, en gris y sin animación.
//   La sección dice que carga (aria-busy) y el resto de la pantalla sigue.
// - SectionError: qué pasó, por qué y qué hacer, con «Reintentar». Solo esa
//   sección; lo demás sigue funcionando.
// - NotFoundScreen: la página que no existe, sin códigos, con el camino de
//   vuelta.
//
// Cambia los textos por los de tu módulo; la estructura se queda.
import { Alert, AlertDescription, AlertTitle } from "../ui/alert.jsx";
import { Button } from "../ui/button.jsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "../ui/empty.jsx";
import {
  PageActions, PageCentered, PageEyebrow, PageHeader, PageHeaderContent, PageSection, PageSectionHeader,
  PageSectionTitle, PageSubtitle, PageTitle,
} from "../ui/page.jsx";
import { Skeleton } from "../ui/skeleton.jsx";
import { Stat, StatComparison, StatGroup, StatLabel, StatValue } from "../ui/stat.jsx";

/**
 * Una etapa sin bets todavía.
 * @param {{ stage?: string, previous?: string, waiting?: number, href?: string }} props
 */
export function EmptyStage({ stage = "Validate", previous = "Experiment", waiting = 9, href = "/bets?etapa=Experiment" }) {
  return (
    <Empty>
      <EmptyHeader>
        <p className="agcs-label">{stage} · 0 bets</p>
        <EmptyTitle>Todavía no hay bets en {stage}</EmptyTitle>
        <EmptyDescription>
          Un bet llega aquí cuando su experimento termina y tiene evidencia para decidir. Hoy hay {waiting} en {previous}.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="primary" href={href}>Ver los {waiting} en {previous}</Button>
      </EmptyContent>
    </Empty>
  );
}

/**
 * El esqueleto de una fila de indicadores y un gráfico.
 * @param {{ title?: string, stats?: number }} props
 */
export function SectionLoading({ title = "Indicadores", stats = 4 }) {
  return (
    <PageSection aria-busy="true">
      <PageSectionHeader>
        <PageSectionTitle>{title}</PageSectionTitle>
        <p className="agcs-muted" role="status">Cargando {title.toLowerCase()}</p>
      </PageSectionHeader>
      <StatGroup aria-hidden="true">
        {Array.from({ length: stats }, (_, index) => (
          <Stat key={index}>
            <StatLabel><Skeleton style={{ width: "12ch" }} /></StatLabel>
            <StatValue><Skeleton style={{ width: "4ch", height: "1em" }} /></StatValue>
            <StatComparison><Skeleton style={{ width: "10ch" }} /></StatComparison>
          </Stat>
        ))}
      </StatGroup>
      <Skeleton style={{ width: "100%", aspectRatio: "16 / 9" }} />
    </PageSection>
  );
}

/**
 * Una sección que no cargó. El resto de la pantalla sigue.
 * @param {{ title?: string, what?: string, why?: string, onRetry?: () => void }} props
 */
export function SectionError({
  title = "Bets por etapa",
  what = "No se cargó el gráfico de bets por etapa",
  why = "El servicio de métricas no respondió a las 09:40. Los indicadores y la tabla están al día. Reintenta en un momento; si sigue igual, avisa en el canal de soporte.",
  onRetry,
}) {
  return (
    <PageSection>
      <PageSectionHeader>
        <PageSectionTitle>{title}</PageSectionTitle>
      </PageSectionHeader>
      <Alert variant="destructive">
        <AlertTitle>{what}</AlertTitle>
        <AlertDescription>{why}</AlertDescription>
      </Alert>
      <PageActions>
        <Button onClick={() => onRetry?.()}>Reintentar</Button>
      </PageActions>
    </PageSection>
  );
}

/** La página que no existe. Va dentro del marco de la app. */
export function NotFoundScreen({ home = "/", list = "/bets", listLabel = "Bets" }) {
  return (
    <PageCentered>
      <PageHeader>
        <PageHeaderContent>
          <PageEyebrow>Página no encontrada</PageEyebrow>
          <PageTitle>Esta página no existe</PageTitle>
          <PageSubtitle>La dirección cambió o el registro se archivó.</PageSubtitle>
        </PageHeaderContent>
      </PageHeader>
      <p className="agcs-p">Busca el registro en la lista o vuelve al inicio. Si llegaste desde un enlace de la app, avísanos en el canal de soporte.</p>
      <PageActions>
        <Button variant="primary" href={list}>Ir a {listLabel}</Button>
        <a className="agcs-link" href={home}>Volver al inicio</a>
      </PageActions>
    </PageCentered>
  );
}
