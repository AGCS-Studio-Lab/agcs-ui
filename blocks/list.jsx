"use client";
// Pantalla base · Lista (16.12.2026). El índice de un módulo: buscar,
// filtrar, ordenar y abrir un registro.
//
// - Encabezado de patrón fijo con la acción principal («Nuevo bet», en tinta).
// - Búsqueda y filtros con etiqueta visible; los filtros activos quedan como
//   chips que se quitan (ux-rules.md §7). Sin filtros, el foco vuelve a la
//   búsqueda.
// - La tabla ordena por columna; por defecto, lo más urgente primero. El
//   nombre es el enlace que abre el registro.
// - Dos vacíos distintos (ux-rules.md §4): sin resultados para los filtros,
//   con «Quitar filtros», y sin registros todavía, con la acción de crear.
//
// Los datos son de ejemplo. Cambia los <a> por el Link de tu router.
import { useMemo, useRef, useState } from "react";
import { Badge } from "../ui/badge.jsx";
import { Button } from "../ui/button.jsx";
import { DataTable } from "../ui/data-table.jsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty.jsx";
import { Field, FieldLabel } from "../ui/field.jsx";
import { FilterChip, FilterChips } from "../ui/filter-chips.jsx";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group.jsx";
import {
  PageActions, PageBody, PageEyebrow, PageHeader, PageHeaderContent, PageMeta, PageSection, PageTitle, PageToolbar,
} from "../ui/page.jsx";
import { Select } from "../ui/select.jsx";

export const STATES = { ok: "On-track", warn: "En riesgo", risk: "Guardrail cruzado" };
const URGENCY = { risk: 0, warn: 1, ok: 2 };
export const STAGES = ["Prototype", "Experiment", "Validate", "Escalamiento"];

const DATE = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" });
const fromISO = (value) => { const [y, m, d] = value.split("-").map(Number); return new Date(y, m - 1, d); };
/** Para buscar sin acentos ni mayúsculas: «Méndez» = «mendez». */
const plain = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export const BETS = [
  ["b-03", "Marketplace B2B", "Experiment", "Luis Méndez", "México", "warn", "2026-12-15", 480000],
  ["b-05", "App de campo", "Prototype", "Ana Torres", "Colombia", "ok", "2026-12-10", 120000],
  ["b-07", "Onboarding asistido", "Experiment", "Sofía Ruiz", "México", "risk", "2026-12-12", 260000],
  ["b-09", "Cobranza automática", "Validate", "Ana Torres", "Chile", "ok", "2026-12-14", 340000],
  ["b-12", "Precios por volumen", "Experiment", "Diego Paz", "México", "warn", "2026-11-24", 95000],
  ["b-15", "Reportes para dirección", "Escalamiento", "Diego Paz", "México", "ok", "2026-12-11", 610000],
  ["b-16", "Firma electrónica", "Validate", "Luis Méndez", "Colombia", "ok", "2026-12-09", 150000],
  ["b-18", "Portal de proveedores", "Prototype", "Sofía Ruiz", "Chile", "ok", "2026-12-08", 80000],
  ["b-21", "Conciliación diaria", "Experiment", "Ana Torres", "México", "ok", "2026-12-13", 210000],
  ["b-22", "Pedidos por WhatsApp", "Experiment", "Luis Méndez", "Colombia", "warn", "2026-12-04", 175000],
  ["b-24", "Inventario en tienda", "Escalamiento", "Sofía Ruiz", "México", "ok", "2026-12-15", 720000],
  ["b-25", "Crédito a distribuidores", "Prototype", "Diego Paz", "Chile", "risk", "2026-12-02", 300000],
].map(([id, name, stage, dri, market, state, checkIn, budget]) => ({ id, name, stage, dri, market, state, checkIn, budget }));

const columns = [
  { key: "name", header: "Bet", sortable: true, cell: (row) => <a className="agcs-link" href={`/bets/${row.id}`}>{row.name}</a> },
  { key: "stage", header: "Etapa", sortable: true, sortValue: (row) => STAGES.indexOf(row.stage) },
  { key: "dri", header: "DRI", sortable: true },
  { key: "market", header: "Mercado", sortable: true },
  { key: "state", header: "Estado", sortable: true, sortValue: (row) => URGENCY[row.state],
    cell: (row) => <Badge variant={row.state}>{STATES[row.state]}</Badge> },
  { key: "checkIn", header: "Último check-in", sortable: true, cell: (row) => DATE.format(fromISO(row.checkIn)) },
  { key: "budget", header: "Inversión (MXN)", numeric: true, sortable: true },
];

const stageOptions = STAGES.map((stage) => ({ value: stage, label: stage }));
const stateOptions = Object.entries(STATES).map(([value, label]) => ({ value, label }));

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5" />
    </svg>
  );
}

/** @param {{ rows?: typeof BETS }} props */
export function ListScreen({ rows = BETS }) {
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("");
  const [state, setState] = useState("");
  const search = useRef(/** @type {HTMLInputElement | null} */ (null));

  const visible = useMemo(() => rows.filter((row) => (!stage || row.stage === stage) && (!state || row.state === state)
    && (!query.trim() || plain(`${row.name} ${row.dri}`).includes(plain(query.trim())))), [rows, query, stage, state]);
  const clear = () => { setQuery(""); setStage(""); setState(""); };

  return (
    <PageBody>
      <PageHeader>
        <PageHeaderContent>
          <PageEyebrow>Portafolio · Q4 2026</PageEyebrow>
          <PageTitle>Bets</PageTitle>
          {rows.length > 0 ? <PageMeta>{rows.length} bets en cuatro etapas</PageMeta> : null}
        </PageHeaderContent>
        {/* Sin registros, la única acción es la del vacío, en lime. */}
        {rows.length > 0 ? (
          <PageActions>
            <Button variant="primary" href="/bets/nuevo">Nuevo bet</Button>
          </PageActions>
        ) : null}
      </PageHeader>

      {rows.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Todavía no hay bets</EmptyTitle>
            <EmptyDescription>
              Un bet es una apuesta con hipótesis, DRI y guardrail. Aparece aquí cuando alguien lo crea.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="primary" href="/bets/nuevo">Crear el primer bet</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <PageSection aria-label="Lista de bets">
          <PageToolbar role="search">
            <Field>
              <FieldLabel htmlFor="bets-buscar">Buscar</FieldLabel>
              <InputGroup>
                <InputGroupAddon><SearchIcon /></InputGroupAddon>
                <InputGroupInput id="bets-buscar" ref={search} type="search" placeholder="Nombre del bet o DRI"
                  value={query} onChange={(event) => setQuery(event.target.value)} />
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel htmlFor="bets-etapa">Etapa</FieldLabel>
              <Select id="bets-etapa" options={stageOptions} emptyLabel="Todas las etapas" placeholder="Todas las etapas" value={stage}
                onChange={(value) => setStage(value ?? "")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="bets-estado">Estado</FieldLabel>
              <Select id="bets-estado" options={stateOptions} emptyLabel="Todos los estados" placeholder="Todos los estados" value={state}
                onChange={(value) => setState(value ?? "")} />
            </Field>
          </PageToolbar>

          <FilterChips fallbackFocusRef={search} onClearAll={clear}>
            {query.trim() ? <FilterChip onRemove={() => setQuery("")}>{`Búsqueda: «${query.trim()}»`}</FilterChip> : null}
            {stage ? <FilterChip onRemove={() => setStage("")}>{`Etapa: ${stage}`}</FilterChip> : null}
            {state ? <FilterChip onRemove={() => setState("")}>{`Estado: ${STATES[state]}`}</FilterChip> : null}
          </FilterChips>

          <p className="agcs-muted" role="status">
            {visible.length === rows.length ? `${rows.length} bets` : `${visible.length} de ${rows.length} bets`}
          </p>

          {visible.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon"><SearchIcon /></EmptyMedia>
                <EmptyTitle>Ningún bet coincide con los filtros</EmptyTitle>
                <EmptyDescription>Quita un filtro o busca por otro nombre. Hay {rows.length} bets en el portafolio.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="primary" onClick={() => { clear(); search.current?.focus(); }}>Quitar filtros</Button>
              </EmptyContent>
            </Empty>
          ) : (
            <DataTable columns={columns} rows={visible} pageSize={8}
              defaultSorting={{ key: "state", direction: "asc" }} caption="Bets del portafolio, el más urgente primero" />
          )}
        </PageSection>
      )}
    </PageBody>
  );
}
