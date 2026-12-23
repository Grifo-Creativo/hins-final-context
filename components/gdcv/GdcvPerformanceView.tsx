// components/gdcv/GdcvPerformanceView.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { DailyEnergyTotalsBlock } from "@/components/charts/DailyEnergyTotalsBlock"
import { MonthlyEnergyBlock } from "@/components/charts/MonthlyEnergyBlock"
import { ParkEnergyBarChart } from "@/components/charts/ParkEnergyBarChart"
import { SocioDetailSheet } from "@/components/gdcv/SocioDetailSheet"
import { SociosTable } from "@/components/gdcv/SociosTable"
import { CardWithResponsiveTabs } from "@/components/ui/card-with-responsive-tabs"
import { ParqueTarjeta } from "@/components/parque-edicion/ParqueTarjeta"
import { GDD_PERFORMANCE_TOP_ROW_GRID } from "@/components/ui/performance-placeholder-card"
import { KpiPrimary } from "@/components/ui/kpi-primary"
import { KpiSecondary } from "@/components/ui/kpi-secondary"
import {
  gdcvParkDetails,
  type MedidorDetalle,
  type SocioRow,
} from "@/data/gdcv-mock"
import { buildSociosTotals, mapSocioToRow } from "@/lib/socio-presentation"
import { formatPeriodoLabel } from "@/lib/format-periodo"
import { BloqueConError } from "@/components/ingresos/BloqueConError"
import { IngresosIncompletosAlert } from "@/components/ingresos/IngresosIncompletosAlert"
import { RecalculoPendienteAlert } from "@/components/ingresos/RecalculoPendienteAlert"
import { UltimaActualizacion } from "@/components/ingresos/UltimaActualizacion"
import type { BloqueIngresos } from "@/lib/ingresos-bloque"
import {
  energiaAcumuladaFromBloque,
  ingresosMesCardFromBloque,
  promedioPorUsuarioCard,
  tarifaCardFromBloque,
} from "@/lib/ingresos-kpis"
import { CHART_RANGE_TABS } from "@/components/gdd/chart-range-options"
import type { ChartRangeChip } from "@/types/chart-range"
import { toDateKey } from "@/data/gdcv-daily-mock"
import { getMonthNameEs } from "@/lib/format-periodo"
import {
  getMonthlyGenerationTotal,
  getMonthlySparklinePoints,
  getRegistroDelMesActual,
} from "@/lib/park-energy-series"
import {
  buildComparativaGeneracionMesActual,
  buildSerieRango,
} from "@/lib/energia-comparativa"
import type { EstadoMedidorMensual, RegistroDimmsMesActual } from "@/lib/energia-comparativa"
import { energiaComparativaChartConfig } from "@/data/chart-config"
import type {
  IngresosPorSocio,
  KpisIngresos,
  Parque,
  RegistroEnergiaDia,
  RegistroEnergiaDiario,
  RegistroEnergiaMensual,
  RegistroMedidorPrincipal,
  Socio,
} from "@/lib/api/types"
import { DollarSignIcon, ZapIcon } from "lucide-react"

type DailyEnergiaResult =
  | { key: string; status: "ok"; registros: RegistroEnergiaDia[]; registrosDimms: RegistroMedidorPrincipal[] }
  | { key: string; status: "error" }

interface GdcvPerformanceViewProps {
  modelo: "GDC" | "GDCV"
  /** Parque real — la tarjeta (ParqueTarjeta) se alimenta de acá. */
  parque: Parque
  /** Spec 018: HINS Admin y AGC pueden cambiar la foto y editar el parque desde la tarjeta. */
  puedeEditar: boolean
  /**
   * Registros reales de energía mensual (GET /parques/{id}/energia), usados
   * por 6M/1A/TODO y por 1M (registro del mes calendario actual dentro de
   * esta misma serie). `null` = la consulta falló (estado de error, distinto
   * de lista vacía = sin datos).
   */
  registrosEnergia: RegistroEnergiaMensual[] | null
  /**
   * Registros diarios reales del mes actual (GET /parques/{id}/energia?periodo=YYYY-MM),
   * usados por la card destacada "Generada en [mes]". `null` = falló la carga.
   */
  registrosEnergiaDiaria: RegistroEnergiaDiario[] | null
  /** Mes consultado para registrosEnergiaDiaria, formato "YYYY-MM" — resuelto en el servidor. */
  periodoActual: string
  /**
   * Socios reales del parque (GET /parques/{id}/socios). `null` = la consulta
   * falló (estado de error, distinto de lista vacía = sin socios registrados).
   */
  socios: Socio[] | null
  /**
   * Estado de la consulta al medidor principal (DIMMs) para `periodoActual` —
   * fuente principal de la comparativa de la card KPI. Ver
   * specs/012-comparativa-dimms-huawei.
   */
  registroDimmsMesActual: RegistroDimmsMesActual
  /**
   * Registros crudos del medidor principal de todo `periodoActual` — fuente de
   * las barras por día de 1M (specs/017-energia-nominal-barras-mes). `null` =
   * falló la consulta; `[]` = sin medidor o sin registros.
   */
  registrosDimmsMesDetalle: RegistroMedidorPrincipal[] | null
  /**
   * Historial mensual del medidor principal — fuente principal de la
   * comparativa del gráfico 6M/1A/TODO (specs/024).
   */
  medidorMensual: EstadoMedidorMensual
  /** KPIs de ingresos por inyección del mes en curso (alcance PARQUE). Falla aislada. */
  ingresosKpis: BloqueIngresos<KpisIngresos>
  /** Ingresos por socio del mes (alcance SOCIOS, solo HINS Admin/AGC). Falla aislada. */
  ingresosPorSocio: BloqueIngresos<IngresosPorSocio>
  /** FR-007b: tabla/detalle de socios solo para HINS Admin y AGC. */
  verSocios: boolean
}

export function GdcvPerformanceView({
  modelo,
  parque,
  puedeEditar,
  registrosEnergia,
  registrosEnergiaDiaria,
  periodoActual,
  socios,
  registroDimmsMesActual,
  registrosDimmsMesDetalle,
  medidorMensual,
  ingresosKpis,
  ingresosPorSocio,
  verSocios,
}: GdcvPerformanceViewProps) {
  const router = useRouter()
  const today = useMemo(() => new Date(), [])
  const [chartRange, setChartRange] = useState<ChartRangeChip>("6m")
  const [activeDay, setActiveDay] = useState<Date>(today)
  const [dailyEnergia, setDailyEnergia] = useState<DailyEnergiaResult | null>(null)
  const [selectedSocio, setSelectedSocio] = useState<SocioRow | null>(null)
  const [selectedMedidor, setSelectedMedidor] = useState<MedidorDetalle | null>(
    null
  )
  const [sheetOpen, setSheetOpen] = useState(false)
  const [medidoresSheetSocio, setMedidoresSheetSocio] =
    useState<SocioRow | null>(null)

  const ingresosCard = ingresosMesCardFromBloque(ingresosKpis)
  const tarifaCard = tarifaCardFromBloque(ingresosKpis)
  const promedioCard = ingresosKpis.status === "ok" ? promedioPorUsuarioCard(ingresosKpis.data) : null
  const ingresosCobertura = ingresosKpis.status === "ok" ? ingresosKpis.data.cobertura : null

  const dailyEnergiaKey = `${parque.id}:${toDateKey(activeDay)}`
  const isDailyLoading = chartRange === "1d" && dailyEnergia?.key !== dailyEnergiaKey

  const registroMesActual = useMemo(
    () => getRegistroDelMesActual(registrosEnergia ?? [], periodoActual),
    [registrosEnergia, periodoActual]
  )

  const monthlyGenerationFailed = registrosEnergiaDiaria === null

  const monthlyGenerationTotal = useMemo(
    () => getMonthlyGenerationTotal(registrosEnergiaDiaria ?? []),
    [registrosEnergiaDiaria]
  )

  const monthlySparklinePoints = useMemo(
    () => getMonthlySparklinePoints(registrosEnergiaDiaria ?? []),
    [registrosEnergiaDiaria]
  )

  const socioRows = useMemo(() => {
    const porSocio = new Map(
      (ingresosPorSocio.status === "ok" ? ingresosPorSocio.data.items : []).map((i) => [i.socioId, i])
    )
    return (socios ?? []).map((s) => mapSocioToRow(s, porSocio.get(s.id)))
  }, [socios, ingresosPorSocio])

  const sociosTotals = useMemo(
    () => (ingresosPorSocio.status === "ok" ? buildSociosTotals(ingresosPorSocio.data) : null),
    [ingresosPorSocio]
  )

  const sociosLoadFailed = socios === null

  const comparativaMesActual = useMemo(
    () =>
      buildComparativaGeneracionMesActual(
        periodoActual,
        registroDimmsMesActual.status === "ok" ? registroDimmsMesActual.registro : null,
        registroMesActual
      ),
    [periodoActual, registroDimmsMesActual, registroMesActual]
  )

  const dimmsMesActualNoDisponible = registroDimmsMesActual.status === "error"

  const medidorNoDisponible = medidorMensual.status === "error"
  const huaweiNoDisponible = registrosEnergia === null
  const inicioOperaciones = parque.inicioOperaciones ?? parque.fechaPuestaEnMarcha.slice(0, 7)

  const comparativeChartData = useMemo(() => {
    if (chartRange !== "6m" && chartRange !== "1a" && chartRange !== "todo") {
      return []
    }
    return buildSerieRango({
      range: chartRange,
      periodoActual,
      inicioOperaciones,
      medidor: medidorMensual.status === "ok" ? medidorMensual.registros : [],
      huawei: registrosEnergia ?? [],
    })
  }, [chartRange, periodoActual, inicioOperaciones, medidorMensual, registrosEnergia])

  useEffect(() => {
    if (chartRange !== "1d") return

    const controller = new AbortController()
    const key = dailyEnergiaKey

    fetch(`/api/parques/${parque.id}/energia-dia?periodo=${toDateKey(activeDay)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Falla al consultar la energía del día")
        return response.json() as Promise<{
          registros: RegistroEnergiaDia[]
          registrosDimms: RegistroMedidorPrincipal[]
        }>
      })
      .then(({ registros, registrosDimms }) => setDailyEnergia({ key, status: "ok", registros, registrosDimms }))
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setDailyEnergia({ key, status: "error" })
      })

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dailyEnergiaKey deriva de activeDay/parque.id, ya listados
  }, [chartRange, activeDay, parque.id])

  function handleRowClick(socio: SocioRow) {
    setSelectedSocio(socio)
    setSelectedMedidor(null)
    setSheetOpen(true)
  }

  function handleMedidorClick(socio: SocioRow, medidor: MedidorDetalle) {
    setSelectedSocio(socio)
    setSelectedMedidor(medidor)
    setSheetOpen(true)
  }

  function handleDetailOpenChange(open: boolean) {
    setSheetOpen(open)
    if (!open) {
      setSelectedMedidor(null)
    }
  }

  function handleBackToMedidores() {
    if (!selectedSocio) return
    setSheetOpen(false)
    setSelectedMedidor(null)
    setMedidoresSheetSocio(selectedSocio)
  }

  return (
    <div className="flex flex-1 flex-col gap-4 sm:gap-6">
      {ingresosKpis.status === "error" && <BloqueConError titulo="los ingresos por inyección" />}
      <IngresosIncompletosAlert cobertura={ingresosCobertura} />
      <RecalculoPendienteAlert cobertura={ingresosCobertura} />
      <UltimaActualizacion ultimoIngresoCalculadoEn={ingresosCobertura?.ultimoIngresoCalculadoEn} />
      <div className={GDD_PERFORMANCE_TOP_ROW_GRID}>
        <ParqueTarjeta
          parque={parque}
          modelo={modelo}
          puedeEditar={puedeEditar}
          imageFallbackSrc={gdcvParkDetails.imageSrc}
          imageAlt={gdcvParkDetails.imageAlt}
          className="h-full"
        />
        <CardWithResponsiveTabs
          title="Energía Generada del Parque"
          tabs={CHART_RANGE_TABS}
          activeTab={chartRange}
          defaultTab="6m"
          onTabChange={(v) => setChartRange(v as ChartRangeChip)}
          className="h-full"
        >
          {chartRange === "1d" ? (
            isDailyLoading ? (
              <div className="flex min-h-[300px] w-full flex-1 items-center justify-center">
                <p className="text-sm text-muted-foreground">Cargando…</p>
              </div>
            ) : dailyEnergia?.status === "error" ? (
              <div className="flex min-h-[300px] w-full flex-1 flex-col items-center justify-center gap-3 text-center">
                <p className="text-sm text-muted-foreground">
                  No se pudo cargar la energía del día.
                </p>
                <Button variant="outline" size="sm" onClick={() => setActiveDay(new Date(activeDay))}>
                  Reintentar
                </Button>
              </div>
            ) : (
              <div className="min-h-[300px] w-full flex-1">
                <DailyEnergyTotalsBlock
                  activeDay={activeDay}
                  today={today}
                  onActiveDayChange={setActiveDay}
                  registros={dailyEnergia?.status === "ok" ? dailyEnergia.registros : []}
                  registrosDimms={dailyEnergia?.status === "ok" ? dailyEnergia.registrosDimms : []}
                  className="h-full min-h-[300px]"
                />
              </div>
            )
          ) : chartRange === "1m" ? (
            <MonthlyEnergyBlock
              parqueId={parque.id}
              today={today}
              periodoActual={periodoActual}
              registrosDiariosActual={registrosEnergiaDiaria}
              registrosDimmsActual={registrosDimmsMesDetalle}
              className="h-full min-h-[300px]"
            />
          ) : huaweiNoDisponible && medidorNoDisponible ? (
            <div className="flex min-h-[300px] w-full flex-1 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">
                No se pudo cargar la energía del parque.
              </p>
              <Button variant="outline" size="sm" onClick={() => router.refresh()}>
                Reintentar
              </Button>
            </div>
          ) : comparativeChartData.length === 0 ? (
            <div className="flex min-h-[300px] w-full flex-1 items-center justify-center">
              <p className="text-sm text-muted-foreground">
                Sin registros de energía para este período.
              </p>
            </div>
          ) : (
            <div className="min-h-[300px] w-full flex-1">
              {medidorNoDisponible && (
                <p className="mb-2 text-xs text-muted-foreground">
                  Medidor principal no disponible — mostrando solo FusionSolar.
                </p>
              )}
              {huaweiNoDisponible && (
                <p className="mb-2 text-xs text-muted-foreground">
                  FusionSolar no disponible — mostrando solo el medidor principal.
                </p>
              )}
              <ParkEnergyBarChart
                variant="comparative"
                data={comparativeChartData}
                chartConfig={energiaComparativaChartConfig}
                className="h-full min-h-[300px]"
              />
            </div>
          )}
        </CardWithResponsiveTabs>

        {/* Right column — KPI primary + 2× secondary */}
        <div className="flex flex-col gap-4 sm:gap-6 h-full">
          <KpiPrimary
            icon={ZapIcon}
            label={`Generada en ${getMonthNameEs(periodoActual)}`}
            value={
              comparativaMesActual.dimmsKwh === null
                ? "—"
                : comparativaMesActual.dimmsKwh.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
            }
            unit="kWh"
            primaryUnavailable={registroDimmsMesActual.status !== "ok"}
            comparativeLabel="FusionSolar"
            comparativeValue={
              monthlyGenerationFailed
                ? undefined
                : monthlyGenerationTotal.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
            }
            delta={
              dimmsMesActualNoDisponible
                ? "No se pudo cargar el medidor principal"
                : registroDimmsMesActual.status === "sin-medidor"
                  ? "Parque sin medidor principal"
                  : monthlyGenerationFailed
                    ? "No se pudo cargar este mes"
                    : energiaAcumuladaFromBloque(ingresosKpis)
            }
            sparklineData={monthlyGenerationFailed ? [] : monthlySparklinePoints}
          />

          <div className="grid grid-cols-2 gap-4 sm:gap-6 flex-1">
            <div className={promedioCard ? "" : "col-span-2"}>
              <KpiSecondary
                icon={DollarSignIcon}
                label={ingresosCard.label}
                value={ingresosCard.value}
                delta={ingresosCard.delta}
              />
            </div>
            {promedioCard && (
              <KpiSecondary
                icon={DollarSignIcon}
                label={promedioCard.label}
                value={promedioCard.value}
                delta={promedioCard.delta}
              />
            )}
            <div className="col-span-2">
              <KpiSecondary
                icon={DollarSignIcon}
                label={tarifaCard.label}
                value={tarifaCard.value}
                delta={tarifaCard.delta}
                layout="horizontal"
              />
            </div>
          </div>
        </div>
      </div>

      {verSocios && (
        <>
          {ingresosPorSocio.status === "error" && <BloqueConError titulo="los ingresos por socio" />}
          {/* Socios del Parque table */}
          <SociosTable
            parqueId={parque.id}
            data={socioRows}
            loadFailed={sociosLoadFailed}
            onRetry={() => router.refresh()}
            onRowClick={handleRowClick}
            onMedidorClick={handleMedidorClick}
            medidoresSheetSocio={medidoresSheetSocio}
            onMedidoresSheetOpenChange={setMedidoresSheetSocio}
            totals={sociosTotals}
          />

          {/* Socio detail sheet */}
          <SocioDetailSheet
            socio={selectedSocio}
            selectedMedidor={selectedMedidor}
            periodoLabel={formatPeriodoLabel(periodoActual)}
            open={sheetOpen}
            onOpenChange={handleDetailOpenChange}
            onBack={selectedMedidor ? handleBackToMedidores : undefined}
          />
        </>
      )}
    </div>
  )
}
