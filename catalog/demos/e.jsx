// Muestras del catálogo: lote E (Message, Bubble, Marker, Message Scroller,
// Attachment, Code Block, Trace, Questionnaire).
import { useState } from "react";
import { Avatar, AvatarFallback } from "../../ui/avatar.jsx";
import { Button } from "../../ui/button.jsx";
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from "../../ui/message.jsx";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "../../ui/bubble.jsx";
import { Marker, MarkerContent, MarkerIcon } from "../../ui/marker.jsx";
import {
  MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerViewport,
} from "../../ui/message-scroller.jsx";
import {
  Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup,
  AttachmentMedia, AttachmentTitle, AttachmentTrigger, formatFileSize,
} from "../../ui/attachment.jsx";
import {
  CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockLine, CodeBlockTitle,
} from "../../ui/code-block.jsx";
import {
  Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine,
  TraceTitle,
} from "../../ui/trace.jsx";
import {
  Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription,
  QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious,
  QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle,
} from "../../ui/questionnaire.jsx";

/* Íconos de Lucide a 1.5 px, decorativos. */
function Icon({ children }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true">
      {children}
    </svg>
  );
}
const SearchIcon = () => <Icon><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Icon>;
const FileIcon = () => (
  <Icon><path d="M14 2H6v20h12V6z" /><path d="M14 2v4h4" /><path d="M9 12h6M9 16h6" /></Icon>
);
const SheetIcon = () => <Icon><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18" /></Icon>;
const TerminalIcon = () => <Icon><path d="m4 17 6-6-6-6" /><path d="M12 19h8" /></Icon>;
const MailIcon = () => <Icon><path d="M2 4h20v16H2z" /><path d="m22 7-10 6L2 7" /></Icon>;
const FolderIcon = () => <Icon><path d="M2 4h7l2 3h11v13H2z" /></Icon>;
const UserPlusIcon = () => (
  <Icon><circle cx="9" cy="7" r="4" /><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" /><path d="M19 8v6M22 11h-6" /></Icon>
);

function AgentAvatar() {
  return <Avatar size="sm"><AvatarFallback>AG</AvatarFallback></Avatar>;
}
function PersonAvatar() {
  return <Avatar size="sm"><AvatarFallback>AR</AvatarFallback></Avatar>;
}

/* Conversación: una persona y un agente, con Message, Bubble, Marker, Trace
   y un adjunto dentro de Message Scroller. */
const REPLIES = [
  "Listo: los tres recordatorios quedaron en borrador en Facturación › Recordatorios. Revísalos antes de enviarlos.",
  "Agendé una revisión de pagos para el lunes a las 10:00 con Luis Pérez.",
  "La factura F-0318 ya figura como pagada: el pago entró ayer a las 16:40.",
];

function ConversationDemo() {
  const [replies, setReplies] = useState(0);
  return (
    <>
      <div style={{ width: "100%", height: 440, maxWidth: 760, border: "1px solid var(--rule)" }}>
        <MessageScroller>
          <MessageScrollerViewport aria-label="Conversación con el agente">
            <MessageScrollerContent>
              <MessageScrollerItem>
                <Marker variant="separator"><MarkerContent>Hoy</MarkerContent></Marker>
              </MessageScrollerItem>

              <MessageScrollerItem messageId="m1" scrollAnchor>
                <Message align="end">
                  <MessageAvatar><PersonAvatar /></MessageAvatar>
                  <MessageContent>
                    <MessageHeader>Ana Ruiz · 10:24</MessageHeader>
                    <Attachment state="done" size="sm">
                      <AttachmentMedia><SheetIcon /></AttachmentMedia>
                      <AttachmentContent>
                        <AttachmentTitle>pagos-marzo.csv</AttachmentTitle>
                        <AttachmentDescription>{formatFileSize(48_300)}</AttachmentDescription>
                      </AttachmentContent>
                    </Attachment>
                    <Bubble variant="inverted" align="end">
                      <BubbleContent>
                        ¿Qué facturas de marzo del workspace Operaciones siguen vencidas? Te adjunto los pagos.
                      </BubbleContent>
                    </Bubble>
                    <MessageFooter>Leído</MessageFooter>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>

              <MessageScrollerItem messageId="m2" scrollAnchor>
                <Message>
                  <MessageAvatar><AgentAvatar /></MessageAvatar>
                  <MessageContent>
                    <MessageHeader>Agente · 10:24</MessageHeader>
                    <Marker><MarkerIcon><FolderIcon /></MarkerIcon><MarkerContent>Revisó 2 fuentes en 6 s</MarkerContent></Marker>
                    <Trace style={{ alignSelf: "stretch" }}>
                      <TraceLine>
                        <TraceIcon><SearchIcon /></TraceIcon>
                        <TraceTitle>Buscó facturas de marzo</TraceTitle>
                        <TraceDescription>42 facturas</TraceDescription>
                      </TraceLine>
                      <TraceCollapsible>
                        <TraceCollapsibleTrigger>
                          <TraceLine>
                            <TraceIcon><SheetIcon /></TraceIcon>
                            <TraceTitle>Cruzó con pagos-marzo.csv</TraceTitle>
                            <TraceDescription>3 sin pago</TraceDescription>
                          </TraceLine>
                        </TraceCollapsibleTrigger>
                        <TraceCollapsibleContent>
                          F-0312 · Logística Norte · vence 05.03 · 1.840 €<br />
                          F-0318 · Imprenta Sol · vence 12.03 · 620 €<br />
                          F-0327 · Estudio Vela · vence 20.03 · 2.300 €
                        </TraceCollapsibleContent>
                      </TraceCollapsible>
                    </Trace>
                    <Bubble>
                      <BubbleContent>
                        Hay 3 facturas vencidas por 4.760 € en total. La más antigua es F-0312, de Logística Norte,
                        vencida hace 41 días.
                      </BubbleContent>
                      <BubbleReactions role="img" aria-label="Una reacción: útil"><span>Útil</span></BubbleReactions>
                    </Bubble>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>

              <MessageScrollerItem messageId="m3" scrollAnchor>
                <Message align="end">
                  <MessageAvatar><PersonAvatar /></MessageAvatar>
                  <MessageContent>
                    <MessageHeader>Ana Ruiz · 10:26</MessageHeader>
                    <Bubble variant="inverted" align="end">
                      <BubbleContent>Prepara un recordatorio para cada proveedor.</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>

              <MessageScrollerItem messageId="m4" scrollAnchor>
                <Message>
                  <MessageAvatar><AgentAvatar /></MessageAvatar>
                  <MessageContent>
                    <MessageHeader>Agente · 10:26</MessageHeader>
                    <Trace style={{ alignSelf: "stretch" }}>
                      <TraceLine>
                        <TraceIcon><MailIcon /></TraceIcon>
                        <TraceTitle>Redactó 3 recordatorios</TraceTitle>
                      </TraceLine>
                      <TraceLine status={replies > 0 ? undefined : "running"}>
                        <TraceIcon><FileIcon /></TraceIcon>
                        <TraceTitle>Guardar en Facturación › Recordatorios</TraceTitle>
                      </TraceLine>
                    </Trace>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>

              {REPLIES.slice(0, replies).map((text, index) => (
                <MessageScrollerItem key={text} messageId={`r${index}`}>
                  <Message>
                    <MessageAvatar><AgentAvatar /></MessageAvatar>
                    <MessageContent>
                      <Bubble><BubbleContent>{text}</BubbleContent></Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </div>
      <div>
        <Button onClick={() => setReplies((count) => count + 1)} disabled={replies === REPLIES.length}>
          {replies === REPLIES.length ? "Sin más respuestas" : "Agregar respuesta del agente"}
        </Button>
      </div>
    </>
  );
}

function MessageDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      <MessageGroup>
        <Message>
          <MessageAvatar><AgentAvatar /></MessageAvatar>
          <MessageContent>
            <MessageHeader>Agente · 09:12</MessageHeader>
            <Bubble><BubbleContent>El proyecto Portal de clientes tiene 2 tareas atrasadas.</BubbleContent></Bubble>
            <MessageFooter>Editado</MessageFooter>
          </MessageContent>
        </Message>
        <Message align="end">
          <MessageAvatar><PersonAvatar /></MessageAvatar>
          <MessageContent>
            <MessageHeader>Ana Ruiz · 09:13</MessageHeader>
            <Bubble variant="inverted" align="end"><BubbleContent>¿Quién las tiene asignadas?</BubbleContent></Bubble>
            <MessageFooter>Leído</MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>
    </div>
  );
}

const SUGGESTIONS = ["Ver facturas vencidas", "Resumir el proyecto", "Crear un proceso"];

function BubbleDemo() {
  const [picked, setPicked] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 560 }}>
      <BubbleGroup>
        <Bubble><BubbleContent>¿En qué workspace quieres trabajar hoy?</BubbleContent></Bubble>
        <Bubble><BubbleContent>Tienes acceso a Operaciones y a Finanzas.</BubbleContent></Bubble>
      </BubbleGroup>
      <Bubble variant="inverted" align="end">
        <BubbleContent>Operaciones, por favor.</BubbleContent>
        <BubbleReactions align="end" role="img" aria-label="Una reacción: visto"><span>Visto</span></BubbleReactions>
      </Bubble>
      <Bubble variant="ghost">
        <BubbleContent>
          Operaciones tiene 4 proyectos activos y 12 procesos. Esta semana vencen 3 facturas y hay una revisión de
          presupuesto pendiente con Luis Pérez.
        </BubbleContent>
      </Bubble>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {SUGGESTIONS.map((text) => (
          <Bubble key={text}>
            <BubbleContent render={<button type="button" />} onClick={() => setPicked(text)}>{text}</BubbleContent>
          </Bubble>
        ))}
      </div>
      <Marker role="status"><MarkerContent>{picked ? `Elegiste: ${picked}` : "Sin sugerencia elegida"}</MarkerContent></Marker>
    </div>
  );
}

function MarkerDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 560 }}>
      <Marker><MarkerIcon><FolderIcon /></MarkerIcon><MarkerContent>Exploró 4 archivos</MarkerContent></Marker>
      <Marker variant="border">
        <MarkerIcon><UserPlusIcon /></MarkerIcon>
        <MarkerContent>Luis Pérez se unió al workspace Operaciones</MarkerContent>
      </Marker>
      <Marker variant="separator"><MarkerContent>Ayer</MarkerContent></Marker>
      <Marker render={<a href="#trace" />}><MarkerContent>Ver los pasos del agente</MarkerContent></Marker>
    </div>
  );
}

const FILES = [
  { id: "f1", name: "factura-0312.pdf", size: 245_760, state: "done", icon: <FileIcon /> },
  { id: "f2", name: "contrato-marco.docx", size: 1_258_291, state: "uploading", icon: <FileIcon />, note: "Subiendo · 64 %" },
  { id: "f3", name: "pagos-marzo.csv", size: 48_300, state: "processing", icon: <SheetIcon />, note: "Procesando" },
  { id: "f4", name: "presupuesto-2027.xlsx", size: 31_457_280, state: "error", icon: <SheetIcon />, note: "Error: más de 25 MB" },
];

function AttachmentDemo() {
  const [files, setFiles] = useState(FILES);
  const [opened, setOpened] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", minWidth: 0 }}>
      <AttachmentGroup>
        {files.map((file) => (
          <Attachment key={file.id} state={file.state}>
            {file.state === "done" ? (
              <AttachmentTrigger aria-label={`Abrir ${file.name}`} onClick={() => setOpened(file.name)} />
            ) : null}
            <AttachmentMedia>{file.icon}</AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{file.name}</AttachmentTitle>
              <AttachmentDescription>{file.note ?? formatFileSize(file.size)}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction aria-label={`Quitar ${file.name}`} data-tip={`Quitar ${file.name}`}
                onClick={() => setFiles((list) => list.filter((item) => item.id !== file.id))} />
            </AttachmentActions>
          </Attachment>
        ))}
      </AttachmentGroup>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 16 }}>
        <Attachment orientation="vertical" state="done">
          <AttachmentMedia><FileIcon /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>acta-reunion.pdf</AttachmentTitle>
            <AttachmentDescription>{formatFileSize(92_160)}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment size="sm" state="done">
          <AttachmentMedia><SheetIcon /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>horas-abril.csv</AttachmentTitle>
            <AttachmentDescription>{formatFileSize(12_800)}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      </div>
      <Marker role="status">
        <MarkerContent>{opened ? `Abriste ${opened}` : `${files.length} adjuntos`}</MarkerContent>
      </Marker>
    </div>
  );
}

const SCRIPT = `import { facturas } from "./datos.js";

export function vencidas(hoy = new Date()) {
  return facturas
    .filter((factura) => !factura.pagada && factura.vence < hoy)
    .sort((a, b) => a.vence - b.vence);
}
`;

function CodeBlockDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%", maxWidth: 720 }}>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>facturas/vencidas.js</CodeBlockTitle>
          <CodeBlockActions><CodeBlockCopyButton value={SCRIPT} /></CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>{SCRIPT}</CodeBlockContent>
      </CodeBlock>
      <CodeBlock size="sm">
        <CodeBlockHeader><CodeBlockTitle>procesos.config.json</CodeBlockTitle></CodeBlockHeader>
        <CodeBlockContent lineNumbers startLine={14}>
          <CodeBlockLine>{`  "recordatorios": {`}</CodeBlockLine>
          <CodeBlockLine variant="removed">{`    "diasAntes": 3,`}</CodeBlockLine>
          <CodeBlockLine variant="added">{`    "diasAntes": 5,`}</CodeBlockLine>
          <CodeBlockLine variant="highlighted">{`    "copiaA": "equipo-finanzas"`}</CodeBlockLine>
          <CodeBlockLine>{`  }`}</CodeBlockLine>
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock variant="destructive" size="sm">
        <CodeBlockHeader><CodeBlockTitle>Error al importar</CodeBlockTitle></CodeBlockHeader>
        <CodeBlockContent wrap>
          {"Error: pagos-marzo.csv, fila 31: la columna «importe» está vacía.\nSe importaron 30 de 48 filas."}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}

function TraceDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <Trace>
        <TraceLine>
          <TraceIcon><SearchIcon /></TraceIcon>
          <TraceTitle>Buscó procesos de compras</TraceTitle>
          <TraceDescription>8 resultados</TraceDescription>
        </TraceLine>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon><TerminalIcon /></TraceIcon>
              <TraceTitle>Corrió la conciliación</TraceTitle>
              <TraceDescription>4 s</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            42 facturas leídas · 39 conciliadas · 3 sin pago
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceLine status="error">
          <TraceIcon><SheetIcon /></TraceIcon>
          <TraceTitle>Leyó presupuesto-2027.xlsx</TraceTitle>
          <TraceDescription>Sin permiso de lectura</TraceDescription>
        </TraceLine>
        <TraceLine status="running">
          <TraceIcon><MailIcon /></TraceIcon>
          <TraceTitle>Redactando recordatorios</TraceTitle>
        </TraceLine>
        <TraceLine status="pending">
          <TraceIcon><FileIcon /></TraceIcon>
          <TraceTitle>Guardar el informe en Finanzas</TraceTitle>
        </TraceLine>
      </Trace>
    </div>
  );
}

const QUESTIONS = [
  { name: "uso", required: true },
  { name: "modulos", multiple: true },
  { name: "personas", required: true },
];
const LABELS = { uso: "Uso", modulos: "Módulos", personas: "Personas" };

function QuestionnaireDemo() {
  const [summary, setSummary] = useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 560 }}>
      <Questionnaire items={QUESTIONS}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setSummary(QUESTIONS
            .map(({ name }) => `${LABELS[name]}: ${data.getAll(name).join(", ") || "sin respuesta"}`)
            .join(" · "));
        }}>
        <QuestionnaireProgress />
        <QuestionnaireItem name="uso">
          <QuestionnaireTitle>¿Para qué usarás el workspace?</QuestionnaireTitle>
          <QuestionnaireDescription>Elige una o escribe la tuya.</QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="Facturación">Facturación</QuestionnaireChoice>
            <QuestionnaireChoice value="Proyectos">Proyectos</QuestionnaireChoice>
            <QuestionnaireChoice value="Procesos internos">Procesos internos</QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireInput aria-label="Otro uso" placeholder="Otro uso" />
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireItem name="modulos">
          <QuestionnaireTitle>¿Qué módulos necesitas?</QuestionnaireTitle>
          <QuestionnaireDescription>Puedes elegir varios u omitir la pregunta.</QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="Facturas">Facturas</QuestionnaireChoice>
            <QuestionnaireChoice value="Personas">Personas</QuestionnaireChoice>
            <QuestionnaireChoice value="Reportes">Reportes</QuestionnaireChoice>
            <QuestionnaireChoice value="Integraciones" disabled>Integraciones (próximamente)</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireItem name="personas">
          <QuestionnaireTitle>¿Cuántas personas lo usarán?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="1 a 5">1 a 5</QuestionnaireChoice>
            <QuestionnaireChoice value="6 a 20">6 a 20</QuestionnaireChoice>
            <QuestionnaireChoice value="Más de 20">Más de 20</QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireSkip />
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </QuestionnaireActions>
      </Questionnaire>
      <Marker role="status"><MarkerContent>{summary ? `Enviado. ${summary}` : "Sin enviar"}</MarkerContent></Marker>
    </div>
  );
}

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  message: { render: () => <MessageDemo />, column: true },
  bubble: { render: () => <BubbleDemo />, column: true },
  marker: { render: () => <MarkerDemo />, column: true },
  "message-scroller": {
    render: () => <ConversationDemo />,
    column: true,
    note: "Sube en la conversación y agrega una respuesta: no te mueve y aparece «Ir al final».",
  },
  attachment: { render: () => <AttachmentDemo />, column: true },
  "code-block": { render: () => <CodeBlockDemo />, column: true },
  trace: { render: () => <TraceDemo />, column: true },
  questionnaire: { render: () => <QuestionnaireDemo />, column: true },
};
