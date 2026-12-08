// components/parque-edicion/ParqueDetalleDialog.tsx — modal "Detalle" del parque (spec 018, US2)
"use client"

import { PencilIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { KpiSecondaryMetric } from "@/components/ui/kpi-secondary-metric"
import { ModelBadge } from "@/components/ui/model-badge"
import type { Parque } from "@/lib/api/types"
import { parqueToDetalleItems } from "@/lib/park-details-metrics"
import { cn } from "@/lib/utils"

interface ParqueDetalleDialogProps {
  parque: Parque
  modelo: "GDD" | "GDCV"
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Solo con permiso de edición: cierra el detalle y abre el panel de edición. */
  onEditar?: () => void
}

export function ParqueDetalleDialog({ parque, modelo, open, onOpenChange, onEditar }: ParqueDetalleDialogProps) {
  const items = parqueToDetalleItems(parque)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            {parque.nombreExterno ?? "Parque"}
            <ModelBadge model={modelo} />
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <KpiSecondaryMetric
              key={item.label}
              label={item.label}
              value={item.value}
              className={cn(item.label === "Equipamiento" && "col-span-2")}
              valueClassName={item.label === "Equipamiento" ? "break-words" : undefined}
            />
          ))}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="shadow-xs">
              Cerrar
            </Button>
          </DialogClose>
          {onEditar && (
            <Button type="button" onClick={onEditar}>
              <PencilIcon aria-hidden />
              Editar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
