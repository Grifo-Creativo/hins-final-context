// components/tarifas/TarifasView.tsx — tarifas de un parque
"use client"

import { useMemo } from "react"

import { EntityCrudView } from "@/components/admin/EntityCrudView"
import { tarifaConfig } from "@/components/tarifas/tarifaConfig"
import type { Tarifa } from "@/lib/api/types"

interface TarifasViewProps {
  parqueId: string
  canWrite: boolean
  items: Tarifa[]
  page: number
  total: number
  limit: number
  loadError: string | null
}

export function TarifasView({ parqueId, canWrite, ...list }: TarifasViewProps) {
  const config = useMemo(() => tarifaConfig(parqueId), [parqueId])
  return (
    <EntityCrudView
      config={config}
      readOnly={!canWrite}
      emptyMessage={canWrite ? undefined : "Este parque aún no tiene tarifas."}
      {...list}
    />
  )
}
