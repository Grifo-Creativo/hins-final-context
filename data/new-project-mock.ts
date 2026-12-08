// data/new-project-mock.ts — enum de UI para el diálogo de nuevo proyecto, alineado a ModeloNegocio del contrato

import type { ModeloNegocio } from "@/lib/api/types"

export const PROJECT_TYPES: { value: ModeloNegocio; label: string }[] = [
  { value: "GDCV", label: "Comunitario" },
  { value: "GDD", label: "Dueño" },
  { value: "GDC", label: "Consumo" },
]
