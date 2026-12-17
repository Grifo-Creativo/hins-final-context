// components/gdcv/GdcvRoiPage.tsx — Retorno de inversión de parques con socios (GDC y GDCV, spec 023)
import { redirect } from "next/navigation"
import { GdcvPageHeading } from "@/components/gdcv/GdcvPageHeading"
import { GdcvRoiView } from "@/components/gdcv/GdcvRoiView"
import { resolveDashboardContext, type DashboardContext } from "@/lib/api/dashboard-context"
import { UnauthorizedError } from "@/lib/api/client"
import { RecalculoPendienteAlert } from "@/components/ingresos/RecalculoPendienteAlert"
import { getIngresosKpis } from "@/lib/api/ingresos"
import { getRoiRealizado } from "@/lib/api/roi"
import { getCurrentRole } from "@/lib/api/guards"
import { puedeEditarParque } from "@/lib/parque-permisos"
import { datosRoiFaltantes } from "@/lib/roi-edicion"
import { cargarBloqueIngresos } from "@/lib/ingresos-bloque"

interface GdcvRoiPageProps {
  searchParams: Promise<{ proyectoId?: string }>
  modelo: "GDC" | "GDCV"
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

export async function GdcvRoiPage({ searchParams, modelo }: GdcvRoiPageProps) {
  const { proyectoId } = await searchParams
  if (!proyectoId) {
    return <p className="text-sm text-muted-foreground">Falta el parámetro proyectoId.</p>
  }

  const context = await loadContext(proyectoId)
  if (!context) {
    return <p className="text-sm text-muted-foreground">Proyecto o parque no encontrado.</p>
  }

  // Edición de parque/ROI (spec 016): el nombre viene del servidor; el menú solo para HINS Admin y AGC.
  const puedeEditar = puedeEditarParque(await getCurrentRole())
  const faltantes = datosRoiFaltantes(context.parque)
  // Si faltan datos obligatorios, el encabezado muestra un modal (con acceso directo a "Editar ROI" si puede editar).
  const edicion = { parque: context.parque, puedeEditar, faltantesRoi: faltantes }

  // ROI realizado (alcance PARQUE): falla aislada, no tumba la pantalla.
  // Los KPIs solo aportan el indicador de recálculo pendiente, que el ROI no trae.
  const [roi, kpis] = await Promise.all([
    cargarBloqueIngresos(() => getRoiRealizado(context.parque.id)),
    cargarBloqueIngresos(() => getIngresosKpis(context.parque.id, { alcance: "PARQUE" })),
  ])

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <GdcvPageHeading modelo={modelo} edicion={edicion} />
      <RecalculoPendienteAlert cobertura={kpis.status === "ok" ? kpis.data.cobertura : null} />
      <GdcvRoiView roi={roi} parque={context.parque} />
    </div>
  )
}
