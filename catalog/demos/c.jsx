// Muestras del catálogo: lote C (Alert Dialog).
import { useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../../ui/alert-dialog.jsx";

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

/** @type {Record<string, { render: () => import("react").ReactNode, column?: boolean, note?: string }>} */
export const demos = {
  "alert-dialog": { render: () => <AlertDialogDemo /> },
};
