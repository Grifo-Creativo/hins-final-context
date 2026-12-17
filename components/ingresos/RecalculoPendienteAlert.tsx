import { RefreshCwIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { hayRecalculoPendiente } from "@/lib/ingresos-kpis"
import type { CoberturaIngresos } from "@/lib/api/types"

interface RecalculoPendienteAlertProps {
  cobertura: CoberturaIngresos | null | undefined
  className?: string
}

/** Aviso mientras el backend recalcula ingresos tras un cambio de esquema. */
export function RecalculoPendienteAlert({ cobertura, className }: RecalculoPendienteAlertProps) {
  if (!hayRecalculoPendiente(cobertura)) return null

  return (
    <Alert variant="warning" className={className}>
      <RefreshCwIcon aria-hidden="true" />
      <AlertTitle>Ingresos en actualización</AlertTitle>
      <AlertDescription>Las cifras se están recalculando. Vuelve a cargar en unos minutos.</AlertDescription>
    </Alert>
  )
}
