// components/parque-edicion/ParqueTarjeta.tsx
"use client"

import { useCallback, useState } from "react"

import { AvisoGuardado } from "@/components/parque-edicion/AvisoGuardado"
import { EditarParqueSheet } from "@/components/parque-edicion/EditarParqueSheet"
import { FotoParqueDialog } from "@/components/parque-edicion/FotoParqueDialog"
import { ParkDetailsCard } from "@/components/ui/park-details-card"
import { ParkEquipmentDialog } from "@/components/ui/park-equipment-dialog"
import { rutaFotoParque } from "@/lib/foto-parque"
import type { Parque, ModeloNegocio } from "@/lib/api/types"
import { parqueToDetailsMetrics, parqueToDetalleItems } from "@/lib/park-details-metrics"

type Overlay = "foto" | "detalle" | "editar" | null

interface ParqueTarjetaProps {
  parque: Parque
  modelo: ModeloNegocio
  /** HINS Admin y AGC (spec 016 FR-003): calculado en el servidor. */
  puedeEditar: boolean
  imageFallbackSrc: string
  imageAlt: string
  className?: string
}

/**
 * Tarjeta de datos del parque con sus accesos rápidos (spec 018): cambiar foto, ver detalle y
 * editar. Un solo overlay abierto a la vez.
 */
export function ParqueTarjeta({
  parque,
  modelo,
  puedeEditar,
  imageFallbackSrc,
  imageAlt,
  className,
}: ParqueTarjetaProps) {
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const cerrarAviso = useCallback(() => setAviso(null), [])

  return (
    <>
      <ParkDetailsCard
        imageSrc={rutaFotoParque(parque.id, parque.fotoUrl) ?? imageFallbackSrc}
        imageFallbackSrc={imageFallbackSrc}
        imageAlt={imageAlt}
        metrics={parqueToDetailsMetrics(parque)}
        className={className}
        onCambiarFoto={puedeEditar ? () => setOverlay("foto") : undefined}
        onDetalle={() => setOverlay("detalle")}
      />
      <FotoParqueDialog
        parque={parque}
        open={overlay === "foto"}
        onOpenChange={(open) => setOverlay(open ? "foto" : null)}
        onGuardado={setAviso}
      />
      <ParkEquipmentDialog
        detail={{ parkName: parque.nombreExterno ?? "Parque", metrics: parqueToDetalleItems(parque) }}
        open={overlay === "detalle"}
        onOpenChange={(open) => setOverlay(open ? "detalle" : null)}
        onEditar={puedeEditar ? () => setOverlay("editar") : undefined}
      />
      {puedeEditar && (
        <EditarParqueSheet
          parque={parque}
          modelo={modelo}
          open={overlay === "editar"}
          onOpenChange={(open) => setOverlay(open ? "editar" : null)}
          onGuardado={setAviso}
        />
      )}
      <AvisoGuardado mensaje={aviso} onCerrar={cerrarAviso} />
    </>
  )
}
