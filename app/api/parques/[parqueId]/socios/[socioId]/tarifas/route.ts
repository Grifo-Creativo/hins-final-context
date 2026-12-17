import { NextResponse } from "next/server"

import { ForbiddenError, UnauthorizedError } from "@/lib/api/client"
import { listTarifasCatalogo } from "@/lib/api/esquema-catalogo"
import { getFranjasEfectivas, listEsquemas } from "@/lib/api/esquemas-tarifarios"
import { clampPage, parsePage } from "@/lib/api/paginated"
import { getMe } from "@/lib/api/usuarios"
import type { Destino } from "@/lib/api/types"
import { getArgentinaTodayIso } from "@/lib/argentina-day-range"

interface RouteParams {
  params: Promise<{ parqueId: string; socioId: string }>
}

/**
 * Boundary Server/Client (Principio II) para el diálogo "Tarifas" de un socio:
 * agrega tarifa efectiva, historial y catálogo (este último solo para admin).
 * Lectura: HINS_ADMIN y AGC.
 */
export async function GET(request: Request, { params }: RouteParams) {
  const { parqueId, socioId } = await params
  const { searchParams } = new URL(request.url)
  const fechaParam = searchParams.get("fecha")
  const fecha = fechaParam && /^\d{4}-\d{2}-\d{2}$/.test(fechaParam) ? fechaParam : getArgentinaTodayIso()
  const destino: Destino = { tipo: "SOCIO", parqueId, socioId }

  try {
    const role = (await getMe())?.role
    if (role !== "HINS_ADMIN" && role !== "AGC") {
      return NextResponse.json({ message: "Sin permisos" }, { status: 403 })
    }
    const canWrite = role === "HINS_ADMIN"
    const page = parsePage(searchParams.get("page") ?? undefined)
    const [efectivas, primera, catalogo] = await Promise.all([
      getFranjasEfectivas(destino, fecha),
      listEsquemas(destino, { page }),
      canWrite ? listTarifasCatalogo(parqueId) : Promise.resolve([]),
    ])
    // Tras borrar el último registro de una página se retrocede a la última válida.
    let historial = primera
    const valida = clampPage(page, historial.total, historial.limit)
    if (historial.items.length === 0 && historial.total > 0 && valida !== page) {
      historial = await listEsquemas(destino, { page: valida })
    }
    return NextResponse.json({ efectivas, historial, catalogo, canWrite, fecha })
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ message: error.message }, { status: 401 })
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ message: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Error al consultar las tarifas del socio" },
      { status: 500 }
    )
  }
}
