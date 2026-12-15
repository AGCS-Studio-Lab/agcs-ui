// Sustituto de `@/lib/utils` para el catálogo: Chevron, BrandFooter, BrandIcon
// y LabStamp importan `cn` de la app que los copia.
export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}
