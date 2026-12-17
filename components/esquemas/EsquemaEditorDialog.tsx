// components/esquemas/EsquemaEditorDialog.tsx — crear/editar un esquema (fecha + 3 franjas)
"use client"

import { useEffect, useRef, useState, useTransition } from "react"

import { TextField } from "@/components/admin/FormField"
import { createEsquemaAction, getBandasAction, updateEsquemaAction } from "@/components/esquemas/esquema-actions"
import { FranjaFields } from "@/components/esquemas/FranjaFields"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { BandaHoraria, Destino, Esquema, FranjaEfectiva, Tarifa, TipoFranja } from "@/lib/api/types"
import { getArgentinaTodayIso } from "@/lib/argentina-day-range"
import {
  afectaIngresos,
  aplicarHorarios,
  copiarTarifa,
  emptyFranjasForm,
  franjasDesdeEfectiva,
  franjasToForm,
  nombresTarifa,
  TIPOS,
  toCreateDto,
  toUpdateDto,
  validateFranjas,
  type CampoValor,
  type EsquemaFormValues,
  type FranjasCopiadas,
  type FranjaFormValues,
} from "@/lib/esquema-franjas"

interface EsquemaEditorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  destino: Destino
  tarifas: readonly Tarifa[]
  /** Si se pasa, modo edición. */
  esquema?: Esquema
  /** Franjas efectivas actuales para "Partir de la tarifa efectiva" (solo crear). */
  precarga?: FranjaEfectiva[]
  /** Horarios a precargar en vez de las bandas del parque (socio con esquema propio). */
  horariosFijos?: BandaHoraria[]
  onSaved: () => void
}

export function EsquemaEditorDialog(props: EsquemaEditorDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
        {props.open ? <EditorBody {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

const validDate = (value: string) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined)

function initialForm(esquema?: Esquema, horariosFijos?: BandaHoraria[]): EsquemaFormValues {
  if (!esquema) {
    const vacio = emptyFranjasForm()
    return horariosFijos ? { ...vacio, franjas: aplicarHorarios(vacio.franjas, horariosFijos) } : vacio
  }
  return { vigenteDesde: esquema.vigenteDesde, franjas: franjasToForm(esquema.franjas) }
}

function EditorBody({ onOpenChange, destino, tarifas, esquema, precarga, horariosFijos, onSaved }: EsquemaEditorDialogProps) {
  const [form, setForm] = useState<EsquemaFormValues>(() => initialForm(esquema, horariosFijos))
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const editing = !!esquema
  const pideBandas = !editing && !horariosFijos
  const [cargando, setCargando] = useState(pideBandas)
  const [aviso, setAviso] = useState<string | null>(null)
  const horasTocadas = useRef(false)
  const fechaValida = validDate(form.vigenteDesde)
  const copiadas = useRef<FranjasCopiadas>({})
  const nombres = nombresTarifa(tarifas)

  useEffect(() => {
    if (!pideBandas) return
    let cancelled = false
    getBandasAction(destino.parqueId, fechaValida)
      .catch(() => ({ bandas: undefined, error: "No se pudieron obtener los horarios del parque. Complétalos a mano." }))
      .then(({ bandas, error: fallo }) => {
        if (cancelled) return
        setCargando(false)
        setAviso(fallo ?? null)
        if (bandas && !horasTocadas.current) {
          setForm((prev) => ({ ...prev, franjas: aplicarHorarios(prev.franjas, bandas) }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [pideBandas, destino.parqueId, fechaValida])

  const setFecha = (value: string) => {
    if (pideBandas && !horasTocadas.current && validDate(value) !== fechaValida) setCargando(true)
    const fechaCopia = validDate(value) ?? getArgentinaTodayIso()
    setForm((prev) => {
      const franjas = { ...prev.franjas }
      for (const tipo of TIPOS) {
        const editados = copiadas.current[tipo]
        if (editados) franjas[tipo] = copiarTarifa(franjas[tipo], tarifas, fechaCopia, editados)
      }
      return { vigenteDesde: value, franjas }
    })
  }

  const setFranja = (tipo: TipoFranja, field: keyof FranjaFormValues, value: string) => {
    if (field === "horaInicio" || field === "horaFin") horasTocadas.current = true
    else if (field === "tarifaNombre") copiadas.current[tipo] = new Set<CampoValor>()
    else copiadas.current[tipo]?.add(field)
    setForm((prev) => {
      let franja = { ...prev.franjas[tipo], [field]: value }
      if (field === "tarifaNombre") {
        const fechaCopia = validDate(prev.vigenteDesde) ?? getArgentinaTodayIso()
        franja = copiarTarifa(franja, tarifas, fechaCopia, new Set())
      }
      return { ...prev, franjas: { ...prev.franjas, [tipo]: franja } }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isPending || cargando) return
    const validationError = validateFranjas(form, nombres)
    if (validationError) {
      setError(validationError)
      return
    }
    setError(null)
    startTransition(async () => {
      const result = esquema
        ? await updateEsquemaAction(esquema.id, toUpdateDto(form, esquema))
        : await createEsquemaAction(destino, toCreateDto(form))
      if (result.error) {
        setError(result.error)
        return
      }
      onSaved()
      onOpenChange(false)
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar esquema tarifario" : "Nuevo esquema tarifario"}</DialogTitle>
      </DialogHeader>

      <TextField
        label="Vigente desde"
        type="date"
        value={form.vigenteDesde}
        onChange={(e) => setFecha(e.target.value)}
      />
      <p className="text-xs text-muted-foreground">
        Los horarios (inicio inclusivo, fin exclusivo, hora de Argentina) vienen precargados y deben cubrir las 24
        horas. Al elegir una tarifa se copian sus valores; puedes
        ajustarlos. Si dejas uno vacío, se usa el de la tarifa.
      </p>

      {aviso ? (
        <p role="status" className="text-sm text-muted-foreground">
          {aviso}
        </p>
      ) : null}

      {!editing && precarga && precarga.length > 0 ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => {
            horasTocadas.current = true
            const inicio = franjasDesdeEfectiva(precarga, tarifas, fechaValida ?? getArgentinaTodayIso())
            copiadas.current = inicio.editados
            setForm((prev) => ({ ...prev, franjas: inicio.franjas }))
          }}
        >
          Partir de la tarifa efectiva
        </Button>
      ) : null}

      {TIPOS.map((tipo) => (
        <FranjaFields
          key={tipo}
          tipo={tipo}
          values={form.franjas[tipo]}
          tarifas={nombres}
          onChange={(field, value) => setFranja(tipo, field, value)}
        />
      ))}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {afectaIngresos(form.vigenteDesde, getArgentinaTodayIso(), esquema?.vigenteDesde) ? (
        <p role="status" className="text-sm text-amber-700">
          Al guardar se recalcularán los ingresos de los días afectados.
        </p>
      ) : null}

      <DialogFooter>
        <Button type="submit" disabled={isPending || cargando}>
          {isPending ? "Guardando..." : editing ? "Guardar" : "Crear"}
        </Button>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
          Cancelar
        </Button>
      </DialogFooter>
    </form>
  )
}
