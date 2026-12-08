// components/main/NewProjectDialog.tsx — Dialog for creating new projects

"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { createProyectoAction } from "@/app/main/actions"
import { Button } from "@/components/ui/button"
import { ModelBadge, type ParkModel } from "@/components/ui/model-badge"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { InputWithIconButton } from "@/components/ui/input-with-icon-button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { InputConUnidad } from "@/components/ui/input-con-unidad"
import { PROJECT_TYPES } from "@/data/new-project-mock"
import type { ModeloNegocio } from "@/lib/api/types"
import {
  nuevoProyectoAInput,
  nuevoProyectoInicial,
  validarNuevoProyecto,
  type NuevoProyectoFormState,
} from "@/lib/nuevo-proyecto"
import { MESES, SELECT_NATIVO_CLASS, aniosDisponibles } from "@/lib/parque-edicion"
import { cn } from "@/lib/utils"
import { ParkingMeter } from "lucide-react"

interface NewProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewProjectDialog({ open, onOpenChange }: NewProjectDialogProps) {
  const router = useRouter()
  const [formData, setFormData] = useState<NuevoProyectoFormState>(() => nuevoProyectoInicial(new Date()))
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleReset = () => {
    setFormData(nuevoProyectoInicial(new Date()))
    setError(null)
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      handleReset()
    }
    onOpenChange(isOpen)
  }

  const anioActual = new Date().getFullYear()
  const errores = validarNuevoProyecto(formData, anioActual)
  const primerError = Object.values(errores)[0]
  const isFormValid = primerError === undefined
  const anios = aniosDisponibles(anioActual)
  // La potencia se marca en rojo apenas se escribe algo inválido (el botón "Crear" ya está deshabilitado).
  const errorPotencia = formData.potenciaKwp.trim() !== "" ? errores.potenciaKwp : undefined

  const handleCreate = () => {
    if (primerError) {
      setError(primerError)
      return
    }

    setError(null)
    startTransition(async () => {
      const result = await createProyectoAction(nuevoProyectoAInput(formData))
      if (result.error) {
        setError(result.error)
        return
      }
      router.refresh()
      if (result.parqueError) {
        setError(
          result.parqueError.startsWith("El proyecto se creó")
            ? result.parqueError
            : `El proyecto se creó, pero el parque no pudo generarse: ${result.parqueError}`
        )
        return
      }
      handleOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Nuevo Proyecto</DialogTitle>
        </DialogHeader>

        <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
          {/* Nombre */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Nombre
            </label>
            <Input
              placeholder="Ej: Parque San Francisco"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
            />
          </div>

          {/* Ubicación */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Ubicación
            </label>
            <Input
              placeholder="Ej: Río Cuarto, Córdoba"
              value={formData.ubicacion}
              onChange={(e) =>
                setFormData({ ...formData, ubicacion: e.target.value })
              }
            />
          </div>

          {/* Tipo de Parque */}
          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Tipo de Parque
            </label>
            <ToggleGroup
              type="single"
              value={formData.modelo}
              onValueChange={(value) => {
                if (value) {
                  setFormData({ ...formData, modelo: value as ModeloNegocio })
                }
              }}
              variant="outline"
              className="w-full [&_[data-state=on]]:bg-primary [&_[data-state=on]]:text-primary-foreground"
            >
              {PROJECT_TYPES.map((type) => (
                <ToggleGroupItem key={type.value} value={type.value} className="min-w-0 flex-1 px-2">
                  <ModelBadge model={type.value as ParkModel} />
                  <span className="ml-2 truncate">{type.label}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Potencia instalada */}
          <div className="flex flex-col gap-2">
            <label htmlFor="nuevo-potencia" className="text-sm font-medium leading-none">
              Potencia instalada
            </label>
            <InputConUnidad
              id="nuevo-potencia"
              inputMode="decimal"
              placeholder="Ej: 1.250"
              sufijo="kWp"
              value={formData.potenciaKwp}
              onChange={(valor) => setFormData({ ...formData, potenciaKwp: valor })}
              error={errorPotencia}
            />
            {errorPotencia ? (
              <p id="nuevo-potencia-error" className="text-xs text-destructive">
                {errorPotencia}
              </p>
            ) : null}
          </div>

          {/* Inicio de operaciones */}
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 text-sm font-medium leading-none">Inicio de operaciones</legend>
            <div className="grid min-w-0 grid-cols-2 gap-3">
              <select
                aria-label="Mes de inicio"
                className={cn(SELECT_NATIVO_CLASS)}
                value={formData.mesInicio}
                onChange={(e) => setFormData({ ...formData, mesInicio: e.target.value })}
              >
                {MESES.map((mes, i) => (
                  <option key={mes} value={String(i + 1)}>
                    {mes}
                  </option>
                ))}
              </select>
              <select
                aria-label="Año de inicio"
                className={cn(SELECT_NATIVO_CLASS)}
                value={formData.anioInicio}
                onChange={(e) => setFormData({ ...formData, anioInicio: e.target.value })}
              >
                {anios.map((anio) => (
                  <option key={anio} value={String(anio)}>
                    {anio}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>

          {/* N° de Medidor (condicional - GDD) */}
          {formData.modelo === "GDD" && (
            <InputWithIconButton
              label="N° de Medidor"
              icon={ParkingMeter}
              iconButtonLabel="Buscar medidor"
              iconTooltip="N° de medidor del parque"
              placeholder="Ingresar..."
              value={formData.medidor || ""}
              onChange={(e) =>
                setFormData({ ...formData, medidor: e.target.value })
              }
              onIconClick={() => {
                // Prototipo: acción de búsqueda/validación de medidor
              }}
            />
          )}

          {/* Cantidad de Socios (condicional - GDCV) */}
          {formData.modelo === "GDCV" && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Cantidad de Socios
              </label>
              <Input
                placeholder="Ej: 15"
                value={formData.socios || ""}
                onChange={(e) =>
                  setFormData({ ...formData, socios: e.target.value })
                }
              />
            </div>
          )}

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter>
          <Button
            variant="default"
            onClick={handleCreate}
            disabled={!isFormValid || isPending}
          >
            {isPending ? "Creando..." : "Crear"}
          </Button>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
