// components/parque-edicion/EditarParqueSheet.tsx
"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { actualizarParqueAction } from "@/app/actions/parque-edicion"
import { CampoFormulario } from "@/components/parque-edicion/CampoFormulario"
import { FotoParqueField } from "@/components/parque-edicion/FotoParqueField"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputConUnidad } from "@/components/ui/input-con-unidad"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { SheetOpsHeader, SheetOpsScroll } from "@/components/ui/sheet-ops"
import { Separator } from "@/components/ui/separator"
import { subirFotoParque } from "@/lib/foto-parque"
import type { Parque, ModeloNegocio } from "@/lib/api/types"
import {
  CAMPOS_EQUIPAMIENTO,
  MESES,
  SELECT_NATIVO_CLASS,
  aniosDisponibles,
  diffParqueForm,
  parqueAFormState,
  validarParqueForm,
  type ParqueFormState,
} from "@/lib/parque-edicion"
import { SHEET_OPS_FOOTER, sheetContentClassName } from "@/lib/sheet-layout"
import { cn } from "@/lib/utils"

interface EditarParqueSheetProps {
  parque: Parque
  modelo: ModeloNegocio
  open: boolean
  onOpenChange: (open: boolean) => void
  onGuardado: (mensaje: string) => void
}

/** Contenedor: reinicia el formulario cada vez que el panel se abre (`key`). */
export function EditarParqueSheet(props: EditarParqueSheetProps) {
  return (
    <Sheet open={props.open} onOpenChange={props.onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className={sheetContentClassName("notifications")}
        onOpenAutoFocus={(event) => {
          // Foco inicial en el primer campo (no en el botón de cerrar).
          event.preventDefault()
          ;(event.currentTarget as HTMLElement).querySelector<HTMLElement>("#parque-nombre")?.focus()
        }}
      >
        {props.open && <EditarParqueForm {...props} />}
      </SheetContent>
    </Sheet>
  )
}

function EditarParqueForm({ parque, modelo, onOpenChange, onGuardado }: EditarParqueSheetProps) {
  const router = useRouter()
  const inicial = useMemo(() => parqueAFormState(parque), [parque])
  const [form, setForm] = useState<ParqueFormState>(inicial)
  const [intentado, setIntentado] = useState(false)
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  // fotoUrl vigente: cambia en cuanto la foto se sube bien, aunque el resto de los cambios falle.
  const [fotoUrl, setFotoUrl] = useState(parque.fotoUrl ?? null)
  const [pendiente, startTransition] = useTransition()

  const errores = validarParqueForm(form)
  const hayErrores = Object.keys(errores).length > 0
  const diff = diffParqueForm(inicial, form)
  const hayCambios = Object.keys(diff).length > 0 || archivo !== null
  const mostrar = (campo: keyof typeof errores) => (intentado ? errores[campo] : undefined)
  const anios = aniosDisponibles(new Date().getFullYear())

  function set<K extends keyof ParqueFormState>(campo: K, valor: ParqueFormState[K]) {
    setForm((f) => ({ ...f, [campo]: valor }))
    setErrorGuardado(null)
  }

  function guardar() {
    setIntentado(true)
    if (hayErrores || !hayCambios) return
    startTransition(async () => {
      let fotoGuardada = false
      if (archivo) {
        const subida = await subirFotoParque(parque.id, archivo)
        if (!subida.ok) {
          setErrorGuardado(subida.error)
          return
        }
        setFotoUrl(subida.fotoUrl ?? fotoUrl)
        setArchivo(null)
        fotoGuardada = true
      }
      if (Object.keys(diff).length > 0) {
        const result = await actualizarParqueAction(parque.id, diff)
        if (result.error) {
          setErrorGuardado(
            fotoGuardada ? `La foto se guardó; falló el resto de los cambios: ${result.error}` : result.error
          )
          return
        }
      }
      onOpenChange(false)
      onGuardado("Parque actualizado")
      router.refresh()
    })
  }

  return (
    <>
      <SheetOpsHeader title="Editar datos del parque" variant="detail" />
      <SheetOpsScroll className="flex flex-col gap-5">
        <FotoParqueField
          parqueId={parque.id}
          nombre={parque.nombreExterno ?? "Parque"}
          modelo={modelo}
          fotoUrl={fotoUrl}
          archivo={archivo}
          onArchivoChange={(nuevo) => {
            setArchivo(nuevo)
            setErrorGuardado(null)
          }}
          disabled={pendiente}
        />

        <CampoFormulario id="parque-nombre" label="Nombre del parque" error={mostrar("nombre")}>
          <Input
            id="parque-nombre"
            value={form.nombre}
            onChange={(e) => set("nombre", e.target.value)}
            aria-invalid={mostrar("nombre") ? true : undefined}
            aria-describedby={mostrar("nombre") ? "parque-nombre-error" : undefined}
          />
        </CampoFormulario>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium text-muted-foreground">Inicio de operaciones</legend>
          <div className="grid grid-cols-2 gap-3">
            <select
              aria-label="Mes de inicio"
              className={cn(SELECT_NATIVO_CLASS)}
              value={form.mesInicio}
              onChange={(e) => set("mesInicio", e.target.value)}
              aria-invalid={mostrar("inicio") ? true : undefined}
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
              value={form.anioInicio}
              onChange={(e) => set("anioInicio", e.target.value)}
              aria-invalid={mostrar("inicio") ? true : undefined}
            >
              {anios.map((anio) => (
                <option key={anio} value={String(anio)}>
                  {anio}
                </option>
              ))}
            </select>
          </div>
          {mostrar("inicio") && <p className="text-xs text-destructive">{errores.inicio}</p>}
        </fieldset>

        <Separator />

        <div className="grid grid-cols-2 gap-3">
          <CampoFormulario id="parque-capacidad" label="Capacidad instalada" error={mostrar("capacidadKwp")}>
            <InputConUnidad
              id="parque-capacidad"
              value={form.capacidadKwp}
              onChange={(v) => set("capacidadKwp", v)}
              sufijo="kWp"
              error={mostrar("capacidadKwp")}
            />
          </CampoFormulario>
          <CampoFormulario id="parque-acople" label="Potencia de acople" error={mostrar("acopleKwp")}>
            <InputConUnidad
              id="parque-acople"
              value={form.acopleKwp}
              onChange={(v) => set("acopleKwp", v)}
              sufijo="kWp"
              error={mostrar("acopleKwp")}
            />
          </CampoFormulario>
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-medium">Equipamiento</legend>
          {CAMPOS_EQUIPAMIENTO.map((config) => {
            const id = `parque-${config.campo}`
            const error = mostrar(config.campo)
            return (
              <CampoFormulario key={config.campo} id={id} label={config.label} error={error}>
                {"numerico" in config ? (
                  <InputConUnidad
                    id={id}
                    value={form[config.campo]}
                    onChange={(v) => set(config.campo, v)}
                    sufijo={"sufijo" in config ? config.sufijo : undefined}
                    error={error}
                  />
                ) : (
                  <Input
                    id={id}
                    value={form[config.campo]}
                    onChange={(e) => set(config.campo, e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                  />
                )}
              </CampoFormulario>
            )
          })}
        </fieldset>

        <CampoFormulario id="parque-medidor" label="N° de Medidor">
          <Input
            id="parque-medidor"
            value={parque.numeroMedidor ?? ""}
            readOnly
            placeholder="Ej: MED-004812"
          />
        </CampoFormulario>
      </SheetOpsScroll>

      <div className={cn(SHEET_OPS_FOOTER, "flex flex-col gap-3")}>
        {errorGuardado && (
          <p role="alert" className="text-sm text-destructive">
            {errorGuardado}
          </p>
        )}
        <div className="flex justify-start gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pendiente}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={guardar}
            disabled={!hayCambios || (intentado && hayErrores) || pendiente}
          >
            {pendiente ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </>
  )
}
