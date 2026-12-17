// lib/esquema-franjas.ts — lógica pura del editor de esquemas tarifarios (specs/014)
import type { BandaHoraria, Esquema, Franja, FranjaDto, FranjaEfectiva, TipoFranja, UpdateEsquemaDto, CreateEsquemaDto, Tarifa } from "@/lib/api/types"

export const TIPOS: readonly TipoFranja[] = ["RESTO", "PICO", "VALLE"]

export interface FranjaFormValues {
  tarifaNombre: string
  horaInicio: string
  horaFin: string
  valorEnergia: string
  valorInyeccion: string
  unidad: string
}

export interface EsquemaFormValues {
  vigenteDesde: string
  franjas: Record<TipoFranja, FranjaFormValues>
}

const MINUTES_PER_DAY = 1440
const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/

const emptyFranja = (): FranjaFormValues => ({
  tarifaNombre: "",
  horaInicio: "",
  horaFin: "",
  valorEnergia: "",
  valorInyeccion: "",
  unidad: "",
})

export function emptyFranjasForm(): EsquemaFormValues {
  return { vigenteDesde: "", franjas: { RESTO: emptyFranja(), PICO: emptyFranja(), VALLE: emptyFranja() } }
}

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

const own = (v: unknown): string => (v === null || v === undefined ? "" : String(v))

/** Única unidad que el backend admite en una franja; vacío = la de la tarifa. */
export const UNIDAD_FRANJA = "ARS/kWh"

const unidadPermitida = (u: string): string => (u.trim().toLowerCase() === UNIDAD_FRANJA.toLowerCase() ? UNIDAD_FRANJA : "")

function isEfectiva(f: Franja | FranjaEfectiva): f is FranjaEfectiva {
  return typeof f.valorEnergia === "object" && f.valorEnergia !== null
}

/** Convierte franjas del backend (esquema o efectivas) a valores de formulario. Valores no propios quedan vacíos. */
export function franjasToForm(franjas: readonly (Franja | FranjaEfectiva)[]): Record<TipoFranja, FranjaFormValues> {
  const result = emptyFranjasForm().franjas
  for (const f of franjas) {
    const base = { tarifaNombre: f.tarifaNombre, horaInicio: f.horaInicio, horaFin: f.horaFin }
    if (isEfectiva(f)) {
      const propio = (v: { valor: unknown; origen: string }) => (v.origen === "PROPIO" ? own(v.valor) : "")
      result[f.tipo] = {
        ...base,
        valorEnergia: propio(f.valorEnergia),
        valorInyeccion: propio(f.valorInyeccion),
        unidad: unidadPermitida(propio(f.unidad)),
      }
    } else {
      result[f.tipo] = {
        ...base,
        valorEnergia: own(f.valorEnergia),
        valorInyeccion: own(f.valorInyeccion),
        unidad: unidadPermitida(own(f.unidad)),
      }
    }
  }
  return result
}

export type CampoValor = "valorEnergia" | "valorInyeccion" | "unidad"

/** Campos editados a mano por franja; que exista la entrada indica que la franja copia del catálogo. */
export type FranjasCopiadas = Partial<Record<TipoFranja, Set<CampoValor>>>

export function nombresTarifa(tarifas: readonly Tarifa[]): string[] {
  return [...new Set(tarifas.map((t) => t.nombre))].sort((a, b) => a.localeCompare(b, "es"))
}

/** Versión de la tarifa que rige en `fecha`: la de mayor `vigenteDesde` que no la supera. */
export function tarifaVigente(tarifas: readonly Tarifa[], nombre: string, fecha: string): Tarifa | undefined {
  let vigente: Tarifa | undefined
  for (const t of tarifas) {
    // El backend puede enviar la fecha con hora: se compara solo el día.
    if (t.nombre !== nombre || t.vigenteDesde.slice(0, 10) > fecha) continue
    if (!vigente || t.vigenteDesde.slice(0, 10) > vigente.vigenteDesde.slice(0, 10)) vigente = t
  }
  return vigente
}

/** Copia en la franja los valores de su tarifa, salvo los campos editados. */
export function copiarTarifa(
  franja: FranjaFormValues,
  tarifas: readonly Tarifa[],
  fecha: string,
  editados: ReadonlySet<CampoValor>
): FranjaFormValues {
  const t = tarifaVigente(tarifas, franja.tarifaNombre, fecha)
  return {
    ...franja,
    valorEnergia: editados.has("valorEnergia") ? franja.valorEnergia : own(t?.valorEnergia),
    valorInyeccion: editados.has("valorInyeccion") ? franja.valorInyeccion : own(t?.valorInyeccion),
    unidad: editados.has("unidad") ? franja.unidad : unidadPermitida(own(t?.unidad)),
  }
}

/** Franjas efectivas como punto de partida: valores del catálogo y encima los propios. */
export function franjasDesdeEfectiva(
  precarga: readonly FranjaEfectiva[],
  tarifas: readonly Tarifa[],
  fecha: string
): { franjas: Record<TipoFranja, FranjaFormValues>; editados: FranjasCopiadas } {
  const franjas = franjasToForm(precarga)
  const editados: FranjasCopiadas = {}
  for (const { tipo } of precarga) {
    const propios = new Set<CampoValor>(
      (["valorEnergia", "valorInyeccion", "unidad"] as const).filter((campo) => franjas[tipo][campo] !== "")
    )
    editados[tipo] = propios
    franjas[tipo] = copiarTarifa(franjas[tipo], tarifas, fecha, propios)
  }
  return { franjas, editados }
}

/** Copia las franjas escribiendo solo los horarios de cada tipo. */
export function aplicarHorarios(
  franjas: Record<TipoFranja, FranjaFormValues>,
  horarios: readonly BandaHoraria[]
): Record<TipoFranja, FranjaFormValues> {
  const result = { ...franjas }
  for (const { tipo, horaInicio, horaFin } of horarios) result[tipo] = { ...result[tipo], horaInicio, horaFin }
  return result
}

function validateValor(raw: string, label: string, tipo: string): string | null {
  if (raw.trim() === "") return null
  const n = Number(raw)
  if (!Number.isFinite(n)) return `${label} de ${tipo} debe ser un número.`
  if (n < 0) return `${label} de ${tipo} debe ser ≥ 0.`
  return null
}

/** Valida el formulario; devuelve un mensaje de error o null. El backend sigue siendo la autoridad. */
export function validateFranjas(form: EsquemaFormValues, catalogo: readonly string[]): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.vigenteDesde)) return "Indica la fecha de vigencia."
  if (catalogo.length === 0) return "Este parque no tiene tarifas: crea una antes de definir un esquema."

  for (const tipo of TIPOS) {
    const f = form.franjas[tipo]
    if (!f.tarifaNombre) return `Elige la tarifa de la franja ${tipo}.`
    if (!catalogo.includes(f.tarifaNombre)) return `La tarifa "${f.tarifaNombre}" no está en las tarifas de este parque.`
    for (const [raw, label] of [
      [f.valorEnergia, "El valor de energía"],
      [f.valorInyeccion, "El valor de inyección"],
    ] as const) {
      const err = validateValor(raw, label, tipo)
      if (err) return err
    }
  }

  const withHours = TIPOS.filter((t) => form.franjas[t].horaInicio || form.franjas[t].horaFin)
  if (withHours.length === 0) return null // el backend aplica los horarios habituales
  if (withHours.length !== TIPOS.length) return "Informa el horario de las tres franjas, o deja las tres vacías."

  const intervals: Array<[number, number]> = []
  for (const tipo of TIPOS) {
    const { horaInicio, horaFin } = form.franjas[tipo]
    if (!horaInicio || !horaFin) return `La franja ${tipo} necesita hora de inicio y fin.`
    if (!HHMM.test(horaInicio) || !HHMM.test(horaFin)) return `Las horas de ${tipo} deben tener formato HH:MM.`
    const start = toMinutes(horaInicio)
    const end = toMinutes(horaFin)
    if (start === end) return `La franja ${tipo} necesita hora de inicio y fin distintas.`
    if (start < end) intervals.push([start, end])
    else {
      intervals.push([start, MINUTES_PER_DAY])
      if (end > 0) intervals.push([0, end])
    }
  }

  intervals.sort((a, b) => a[0] - b[0])
  let cursor = 0
  for (const [start, end] of intervals) {
    if (start !== cursor) return "Los horarios deben cubrir las 24 horas sin huecos ni solapes."
    cursor = end
  }
  if (cursor !== MINUTES_PER_DAY) return "Los horarios deben cubrir las 24 horas sin huecos ni solapes."
  return null
}

function toFranjaDtos(form: EsquemaFormValues): FranjaDto[] {
  return TIPOS.map((tipo) => {
    const f = form.franjas[tipo]
    const dto: FranjaDto = { tipo, tarifaNombre: f.tarifaNombre }
    if (f.horaInicio) dto.horaInicio = f.horaInicio
    if (f.horaFin) dto.horaFin = f.horaFin
    if (f.valorEnergia.trim() !== "") dto.valorEnergia = Number(f.valorEnergia)
    if (f.valorInyeccion.trim() !== "") dto.valorInyeccion = Number(f.valorInyeccion)
    if (f.unidad.trim() !== "") dto.unidad = f.unidad.trim()
    return dto
  })
}

export function toCreateDto(form: EsquemaFormValues): CreateEsquemaDto {
  return { vigenteDesde: form.vigenteDesde, franjas: toFranjaDtos(form) }
}

/** `vigenteDesde` solo se envía si cambió. */
export function toUpdateDto(form: EsquemaFormValues, esquema: Esquema): UpdateEsquemaDto {
  const dto: UpdateEsquemaDto = { franjas: toFranjaDtos(form) }
  if (form.vigenteDesde !== esquema.vigenteDesde) dto.vigenteDesde = form.vigenteDesde
  return dto
}

const esFechaHasta = (fecha: string | undefined, hoy: string): boolean =>
  !!fecha && /^\d{4}-\d{2}-\d{2}$/.test(fecha) && fecha <= hoy

/** Guardar recalcula ingresos si la fecha nueva o la original es hoy o anterior. */
export function afectaIngresos(fechaNueva: string, hoy: string, fechaOriginal?: string): boolean {
  return esFechaHasta(fechaNueva, hoy) || esFechaHasta(fechaOriginal, hoy)
}

export function avisoBorrado({ esSocio, tieneAnterior }: { esSocio: boolean; tieneAnterior: boolean }): string {
  if (tieneAnterior) return "El esquema anterior pasará a cubrir ese período y se recalcularán los ingresos."
  return esSocio
    ? "En los días que queden sin esquema propio regirá el del parque y se recalcularán los ingresos."
    : "Los días que queden sin esquema perderán sus ingresos."
}

/** El historial llega del más reciente al más antiguo. */
export function tieneEsquemaAnterior(page: number, limit: number, total: number, index: number): boolean {
  return (page - 1) * limit + index + 1 < total
}
