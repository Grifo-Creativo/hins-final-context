"use server"

import { redirect } from "next/navigation"

import { UnauthorizedError } from "@/lib/api/client"
import { createEsquema, deleteEsquema, getBandasHorarias, updateEsquema } from "@/lib/api/esquemas-tarifarios"
import type { BandaHoraria, CreateEsquemaDto, Destino, Esquema, UpdateEsquemaDto } from "@/lib/api/types"
import { runCrudAction } from "@/lib/crud-action"

// El backend responde 403 a no-admin (mismo criterio que las actions de 013).
const PATHS = ["/gdd/tarifas", "/gdc/tarifas", "/gdcv/tarifas"]

export async function createEsquemaAction(destino: Destino, dto: CreateEsquemaDto) {
  return runCrudAction<Esquema>(async () => {
    const esquema = await createEsquema(destino, dto)
    // apiFetch devuelve null ante 404.
    if (!esquema) {
      throw new Error("No se pudo crear el esquema: la tarifa elegida o el destino no existen en este parque.")
    }
    return esquema
  }, PATHS)
}

export async function updateEsquemaAction(id: string, dto: UpdateEsquemaDto) {
  return runCrudAction<Esquema>(async () => {
    const esquema = await updateEsquema(id, dto)
    if (!esquema) {
      throw new Error("No se pudo guardar el esquema: la tarifa elegida o el esquema ya no existen en este parque.")
    }
    return esquema
  }, PATHS)
}

export async function deleteEsquemaAction(id: string) {
  return runCrudAction<Esquema>(() => deleteEsquema(id), PATHS, { allowNull: true })
}

/** Lectura para precargar el editor; no revalida rutas. */
export async function getBandasAction(parqueId: string, fecha?: string): Promise<{ bandas?: BandaHoraria[]; error?: string }> {
  const error = "No se pudieron obtener los horarios del parque. Complétalos a mano."
  try {
    const result = await getBandasHorarias(parqueId, fecha)
    return result ? { bandas: result.bandas } : { error }
  } catch (e) {
    if (e instanceof UnauthorizedError) redirect("/login")
    return { error }
  }
}
