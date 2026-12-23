import type {
  ConsolidadoMedidorPrincipal,
  RegistroEnergiaDia,
  RegistroEnergiaDiario,
  RegistroEnergiaMensual,
  RegistroMedidorMensual,
  RegistroMedidorPrincipal,
} from "@/lib/api/types"
import { formatPeriodoLabel, MONTH_NAMES_ES } from "@/lib/format-periodo"

/** Estado de la consulta DIMMs para el período actual — ver app/gdcv/performance/page.tsx. */
export type RegistroDimmsMesActual =
  | { status: "ok"; registro: ConsolidadoMedidorPrincipal }
  | { status: "sin-medidor" }
  | { status: "error" }

/** Estado de la serie mensual del medidor principal; sin medidor = "ok" con lista vacía. */
export type EstadoMedidorMensual =
  | { status: "ok"; registros: RegistroMedidorMensual[] }
  | { status: "error" }

/**
 * Punto de comparación DIMMs (principal) vs Huawei (secundario) para un mismo
 * período — null en cualquiera de los dos campos significa "sin dato para ese
 * período en esa fuente", nunca un valor inventado/interpolado (FR-010).
 */
export interface ComparativaGeneracionPunto {
  periodo: string
  label: string
  dimmsKwh: number | null
  huaweiKwh: number | null
}

/** Punto de comparación para el período actualmente consultado (card KPI). */
export function buildComparativaGeneracionMesActual(
  periodo: string,
  dimms: ConsolidadoMedidorPrincipal | null,
  huawei: RegistroEnergiaMensual | null
): ComparativaGeneracionPunto {
  return {
    periodo,
    label: formatPeriodoLabel(periodo),
    dimmsKwh: dimms?.energiaActivaExportadaKwh ?? null,
    huaweiKwh: huawei?.energiaMesKwh ?? null,
  }
}

export type RangoMensual = "6m" | "1a" | "todo"

const MESES_POR_RANGO = { "6m": 6, "1a": 12 } as const

/** Meses desde el año 0 — permite restar y recorrer períodos "YYYY-MM". */
function indiceDeMes(periodo: string): number {
  const [year, month] = periodo.split("-").map(Number)
  return year * 12 + month - 1
}

function periodoDeIndice(indice: number): string {
  return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, "0")}`
}

/** "2026-03" → "Mar 26" (el tooltip del gráfico lo expande a "Marzo 2026"). */
function formatPeriodoCorto(periodo: string): string {
  const [year, month] = periodo.split("-").map(Number)
  return `${MONTH_NAMES_ES[month - 1].slice(0, 3)} ${String(year).slice(-2)}`
}

/**
 * Serie del gráfico 6M/1A/TODO: un punto por cada mes calendario de la ventana,
 * que termina en `periodoActual`. TODO arranca en el inicio de operaciones, o
 * antes si ya hay datos. `[]` si ningún mes de la ventana tiene valor.
 * Ver specs/024-rangos-grafico-energia/data-model.md.
 */
export function buildSerieRango({
  range,
  periodoActual,
  inicioOperaciones,
  medidor,
  huawei,
}: {
  range: RangoMensual
  periodoActual: string
  inicioOperaciones: string
  medidor: RegistroMedidorMensual[]
  huawei: RegistroEnergiaMensual[]
}): { label: string; dimmsKwh: number | null; huaweiKwh: number | null }[] {
  const dimmsByPeriodo = new Map(medidor.map((r) => [r.periodo, r.energiaExportadaKwh]))
  const huaweiByPeriodo = new Map(huawei.map((r) => [r.periodo, r.energiaMesKwh]))

  const ultimo = indiceDeMes(periodoActual)
  let primero: number
  if (range === "todo") {
    const conDato = [...dimmsByPeriodo, ...huaweiByPeriodo]
      .filter(([, kwh]) => kwh !== null && kwh !== undefined)
      .map(([periodo]) => indiceDeMes(periodo))
    primero = Math.min(indiceDeMes(inicioOperaciones), ...conDato)
  } else {
    primero = ultimo - MESES_POR_RANGO[range] + 1
  }

  const serie = Array.from({ length: Math.max(0, ultimo - primero + 1) }, (_, i) => {
    const periodo = periodoDeIndice(primero + i)
    return {
      label: formatPeriodoCorto(periodo),
      dimmsKwh: dimmsByPeriodo.get(periodo) ?? null,
      huaweiKwh: huaweiByPeriodo.get(periodo) ?? null,
    }
  })

  return serie.some((p) => p.dimmsKwh !== null || p.huaweiKwh !== null) ? serie : []
}

/**
 * Hora del día en Argentina (UTC-3 fijo, sin DST) para un timestamp ISO
 * 8601, sea cual sea su offset original (DIMMs trae `-03:00` explícito,
 * Huawei trae `Z`/UTC) — parsea a instante UTC real y resta 3hs, en vez de
 * leer los dígitos crudos del string o depender de `Date#getHours()`
 * (que usa la zona horaria del runtime, no necesariamente Argentina).
 */
function hourOf(iso: string): number {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return Number.NaN
  return (date.getUTCHours() + 24 - 3) % 24
}

export interface ComparativaGeneracionDiariaPunto {
  label: string
  dimmsKwh: number | null
  huaweiKwh: number | null
}

/**
 * Serie comparativa por hora para el gráfico 1D — valores NOMINALES (energía
 * generada en cada hora, no acumulado del día; specs/017-energia-nominal-barras-mes).
 * - Medidor principal (DIMMs): cada registro ya es el delta de su intervalo;
 *   la hora suma solo los registros de esa hora (Wh→kWh).
 * - Huawei (FusionSolar): su campo es acumulado del día; la hora es la
 *   diferencia con el último acumulado conocido de una hora anterior (la
 *   primera hora es su propio acumulado). Nunca negativo: si el acumulado
 *   baja (reinicio/corrección) la hora vale 0.
 * Un punto solo por cada hora con al menos un registro en alguna de las dos
 * fuentes — no se fabrica una grilla de 24 horas ni se interpola (FR-010):
 * ante un hueco, el delta de la hora siguiente abarca el hueco. `null` en un
 * campo significa "esa fuente no tiene datos para ese punto"; un registro con
 * delta `null` cuenta como 0.
 */
export function buildComparativaGeneracionDiaria(
  dimmsRegistros: RegistroMedidorPrincipal[],
  huaweiRegistros: RegistroEnergiaDia[]
): ComparativaGeneracionDiariaPunto[] {
  const huaweiSorted = [...huaweiRegistros].sort((a, b) => a.capturadoEn.localeCompare(b.capturadoEn))

  const hours = [
    ...new Set([
      ...dimmsRegistros.map((r) => hourOf(r.fechaHora)),
      ...huaweiSorted.map((r) => hourOf(r.capturadoEn)),
    ]),
  ]
    .filter((h) => !Number.isNaN(h))
    .sort((a, b) => a - b)

  let previousHuaweiCumulative = 0

  return hours.map((hour) => {
    const dimmsKwh =
      dimmsRegistros.length === 0
        ? null
        : dimmsRegistros
            .filter((r) => hourOf(r.fechaHora) === hour)
            .reduce((sum, r) => sum + (r.energiaActivaExportadaWh ?? 0), 0) / 1000

    const huaweiUpToHour = huaweiSorted.filter((r) => hourOf(r.capturadoEn) <= hour)
    const huaweiCumulative = huaweiUpToHour.length === 0 ? null : (huaweiUpToHour.at(-1)?.energiaDiaKwh ?? null)

    let huaweiKwh: number | null = null
    if (huaweiCumulative !== null) {
      huaweiKwh = Math.max(0, huaweiCumulative - previousHuaweiCumulative)
      previousHuaweiCumulative = huaweiCumulative
    }

    return {
      label: `${String(hour).padStart(2, "0")}:00`,
      dimmsKwh,
      huaweiKwh,
    }
  })
}

/** Fila por día de 1M — specs/017: dos barras agrupadas (medidor principal y FusionSolar). */
export interface ComparativaGeneracionDiaMesPunto {
  /** Número de día sin ceros a la izquierda ("1".."31") — eje X. */
  label: string
  /** YYYY-MM-DD. */
  fecha: string
  /** `null` = sin registros ese día en la fuente; `0` = generación cero real. */
  dimmsKwh: number | null
  huaweiKwh: number | null
}

/** Día calendario en Argentina (UTC-3 fijo) de un timestamp ISO — YYYY-MM-DD, o null si es inválido. */
function argentinaDayOf(iso: string): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Date(date.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function daysInPeriodo(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/**
 * Serie por día del mes para 1M. Una fila por día calendario (hasta `hoy` si
 * es el mes en curso). Medidor principal: suma de los deltas de sus registros
 * de ese día en hora Argentina (Wh→kWh); FusionSolar: `energiaDiaKwh` del
 * registro diario de esa `fecha`. `null` de una fuente (falló) o `[]` (sin
 * medidor) deja esa serie en `null` sin afectar a la otra; los registros
 * fuera del mes se ignoran.
 */
export function buildComparativaGeneracionMensualDiaria(
  periodo: string,
  hoy: Date,
  dimmsRegistros: RegistroMedidorPrincipal[] | null,
  huaweiDiario: RegistroEnergiaDiario[] | null
): ComparativaGeneracionDiaMesPunto[] {
  const [year, month] = periodo.split("-").map(Number)
  const isCurrentMonth = hoy.getFullYear() === year && hoy.getMonth() + 1 === month
  const lastDay = isCurrentMonth ? Math.min(hoy.getDate(), daysInPeriodo(year, month)) : daysInPeriodo(year, month)

  const dimmsWhByDay = new Map<string, number>()
  for (const registro of dimmsRegistros ?? []) {
    const day = argentinaDayOf(registro.fechaHora)
    if (!day) continue
    dimmsWhByDay.set(day, (dimmsWhByDay.get(day) ?? 0) + (registro.energiaActivaExportadaWh ?? 0))
  }

  const huaweiByDay = new Map<string, number | null>()
  for (const registro of huaweiDiario ?? []) {
    huaweiByDay.set(registro.fecha.slice(0, 10), registro.energiaDiaKwh)
  }

  return Array.from({ length: lastDay }, (_, index) => {
    const day = index + 1
    const fecha = `${periodo}-${String(day).padStart(2, "0")}`
    const dimmsWh = dimmsWhByDay.get(fecha)
    return {
      label: String(day),
      fecha,
      dimmsKwh: dimmsWh === undefined ? null : dimmsWh / 1000,
      huaweiKwh: huaweiByDay.get(fecha) ?? null,
    }
  })
}
