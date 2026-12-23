// app/gdd/performance/page.tsx
import { redirect } from "next/navigation"
import { GddPageHeading } from "@/components/gdd/GddPageHeading"
import { GddPerformanceView } from "@/components/gdd/GddPerformanceView"
import { resolveDashboardContext, type DashboardContext } from "@/lib/api/dashboard-context"
import { UnauthorizedError } from "@/lib/api/client"
import { listEnergia, listEnergiaDiaria } from "@/lib/api/energia"
import {
  getConsolidadoMedidorPrincipal,
  listEnergiaMedidorMensual,
  listRegistrosMedidorPrincipal,
} from "@/lib/api/medidor-principal"
import { getArgentinaMonthRangeIso } from "@/lib/argentina-day-range"
import { getIngresosKpis, getIngresosResumen } from "@/lib/api/ingresos"
import { cargarBloqueIngresos } from "@/lib/ingresos-bloque"
import { getCurrentRole } from "@/lib/api/guards"
import { puedeEditarParque } from "@/lib/parque-permisos"
import type { EstadoMedidorMensual, RegistroDimmsMesActual } from "@/lib/energia-comparativa"
import type { RegistroEnergiaDiario, RegistroEnergiaMensual, RegistroMedidorPrincipal } from "@/lib/api/types"

interface GddPerformancePageProps {
  searchParams: Promise<{ proyectoId?: string }>
}

async function loadContext(proyectoId: string): Promise<DashboardContext | null> {
  try {
    return await resolveDashboardContext(proyectoId)
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login")
    }
    throw error
  }
}

/**
 * Carga los registros de energía por separado del contexto proyecto/parque:
 * una falla acá no debe tumbar toda la página, solo mostrar el estado de
 * error del gráfico (User Story 3 — distinto del estado vacío).
 */
async function loadRegistrosEnergia(parqueId: string): Promise<{ registros: RegistroEnergiaMensual[] | null }> {
  try {
    const registros = await listEnergia(parqueId)
    return { registros }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login")
    }
    return { registros: null }
  }
}

function currentPeriodo(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

/**
 * Igual criterio que loadRegistrosEnergia: una falla acá no debe tumbar la
 * página, solo el estado de error de la card de energía del mes actual.
 */
async function loadRegistrosEnergiaDiaria(
  parqueId: string,
  periodo: string
): Promise<{ registros: RegistroEnergiaDiario[] | null }> {
  try {
    const registros = await listEnergiaDiaria(parqueId, periodo)
    return { registros }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login")
    }
    return { registros: null }
  }
}

/**
 * Igual criterio que loadRegistrosEnergia: una falla acá no debe tumbar la
 * página, solo el estado de la card KPI comparativa. 404 (sin medidor
 * principal configurado) es una condición de negocio, distinta de un fallo
 * transitorio — ver specs/012-comparativa-dimms-huawei/contracts/medidor-principal-consolidado.md.
 */
async function loadRegistroDimmsMesActual(
  parqueId: string,
  periodo: string
): Promise<RegistroDimmsMesActual> {
  try {
    const registro = await getConsolidadoMedidorPrincipal(parqueId, periodo)
    return registro ? { status: "ok", registro } : { status: "sin-medidor" }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login")
    }
    return { status: "error" }
  }
}

/**
 * Registros crudos del medidor principal de todo el mes — fuente de las barras
 * por día de 1M (specs/017-energia-nominal-barras-mes). Mismo aislamiento:
 * `null` = falló la consulta (la otra serie se sigue mostrando), `[]` = parque
 * sin medidor principal o sin registros.
 */
async function loadRegistrosDimmsMesDetalle(
  parqueId: string,
  periodo: string
): Promise<RegistroMedidorPrincipal[] | null> {
  const { desde, hasta } = getArgentinaMonthRangeIso(periodo)
  try {
    return await listRegistrosMedidorPrincipal(parqueId, desde, hasta)
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login")
    }
    return null
  }
}

/**
 * Historial mensual del medidor principal para el gráfico 6M/1A/TODO
 * (specs/024). Falla aislada: el gráfico muestra igual la serie de FusionSolar.
 */
async function loadMedidorMensual(parqueId: string): Promise<EstadoMedidorMensual> {
  try {
    return { status: "ok", registros: await listEnergiaMedidorMensual(parqueId) }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login")
    }
    return { status: "error" }
  }
}

export default async function GddPerformancePage({ searchParams }: GddPerformancePageProps) {
  const { proyectoId } = await searchParams
  if (!proyectoId) {
    return <p className="text-sm text-muted-foreground">Falta el parámetro proyectoId.</p>
  }

  const context = await loadContext(proyectoId)
  if (!context) {
    return <p className="text-sm text-muted-foreground">Proyecto o parque no encontrado.</p>
  }

  const periodoActual = currentPeriodo()
  // Edición de parque/ROI (spec 016): el nombre viene del servidor; el menú solo para HINS Admin y AGC.
  const edicion = { parque: context.parque, puedeEditar: puedeEditarParque(await getCurrentRole()) }
  const [
    { registros: registrosEnergia },
    { registros: registrosEnergiaDiaria },
    registroDimmsMesActual,
    registrosDimmsMesDetalle,
    medidorMensual,
    ingresosKpis,
    ingresosMensuales,
  ] = await Promise.all([
    loadRegistrosEnergia(context.parque.id),
    loadRegistrosEnergiaDiaria(context.parque.id, periodoActual),
    loadRegistroDimmsMesActual(context.parque.id, periodoActual),
    loadRegistrosDimmsMesDetalle(context.parque.id, periodoActual),
    loadMedidorMensual(context.parque.id),
    // Ingresos por inyección: alcance PARQUE (medidor principal), mes en curso (hora Argentina).
    cargarBloqueIngresos(() => getIngresosKpis(context.parque.id, { alcance: "PARQUE" })),
    cargarBloqueIngresos(() => getIngresosResumen(context.parque.id, { alcance: "PARQUE", agrupar: "mes" })),
  ])

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <GddPageHeading edicion={edicion} />
      <GddPerformanceView
        parque={context.parque}
        puedeEditar={edicion.puedeEditar}
        registrosEnergia={registrosEnergia}
        registrosEnergiaDiaria={registrosEnergiaDiaria}
        periodoActual={periodoActual}
        registroDimmsMesActual={registroDimmsMesActual}
        registrosDimmsMesDetalle={registrosDimmsMesDetalle}
        medidorMensual={medidorMensual}
        ingresosKpis={ingresosKpis}
        ingresosMensuales={ingresosMensuales}
      />
    </div>
  )
}
