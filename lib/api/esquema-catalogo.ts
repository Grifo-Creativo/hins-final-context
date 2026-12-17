import { apiFetch } from "@/lib/api/client"
import { buildQuery, toNumber, type PaginatedResponse } from "@/lib/api/paginated"
import type { Tarifa } from "@/lib/api/types"

const PAGE_LIMIT = 100
const MAX_PAGES = 20

/** Todas las versiones de las tarifas del parque: nombres del selector y valores a copiar. */
export async function listTarifasCatalogo(parqueId: string): Promise<Tarifa[]> {
  const tarifas: Tarifa[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await apiFetch<PaginatedResponse<Tarifa>>(`/parques/${parqueId}/tarifas${buildQuery({ page, limit: PAGE_LIMIT })}`)
    if (!result) break
    tarifas.push(...result.items.map((t) => ({ ...t, valorEnergia: toNumber(t.valorEnergia), valorInyeccion: toNumber(t.valorInyeccion) })))
    if (page * result.limit >= result.total) break
  }
  return tarifas
}
