"use server"

import { createTarifa, deleteTarifa, updateTarifa } from "@/lib/api/tarifas"
import type { CreateTarifaDto, Tarifa, UpdateTarifaDto } from "@/lib/api/types"
import { runCrudAction } from "@/lib/crud-action"

const PATHS = ["/gdd/tarifas", "/gdc/tarifas", "/gdcv/tarifas"]

/** apiFetch devuelve null ante 404: se traduce a un mensaje comprensible. */
async function requerido(result: Promise<Tarifa | null>, mensaje: string): Promise<Tarifa> {
  const tarifa = await result
  if (!tarifa) throw new Error(mensaje)
  return tarifa
}

export async function createTarifaAction(parqueId: string, dto: CreateTarifaDto) {
  return runCrudAction<Tarifa>(() => requerido(createTarifa(parqueId, dto), "No se encontró el parque."), PATHS)
}

export async function updateTarifaAction(parqueId: string, id: string, dto: UpdateTarifaDto) {
  return runCrudAction<Tarifa>(
    () => requerido(updateTarifa(parqueId, id, dto), "No se encontró la tarifa en este parque."),
    PATHS
  )
}

export async function deleteTarifaAction(parqueId: string, id: string) {
  return runCrudAction<Tarifa>(() => deleteTarifa(parqueId, id), PATHS, { allowNull: true })
}
