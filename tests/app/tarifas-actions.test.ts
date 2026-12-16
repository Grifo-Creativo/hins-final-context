import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({ redirect: vi.fn() }))
vi.mock("@/lib/api/tarifas", () => ({ createTarifa: vi.fn(), updateTarifa: vi.fn(), deleteTarifa: vi.fn() }))

import { revalidatePath } from "next/cache"
import { createTarifa, deleteTarifa, updateTarifa } from "@/lib/api/tarifas"
import { createTarifaAction, deleteTarifaAction, updateTarifaAction } from "@/components/tarifas/tarifa-actions"

const dto = { nombre: "R", valorEnergia: 1, valorInyeccion: 1, unidad: "u", vigenteDesde: "2026-01-01" }

describe("tarifa actions (por parque)", () => {
  beforeEach(() => vi.clearAllMocks())

  it("create/update pasan parqueId y DTO y revalidan las rutas de parque", async () => {
    vi.mocked(createTarifa).mockResolvedValue({ id: "1" } as never)
    vi.mocked(updateTarifa).mockResolvedValue({ id: "1" } as never)
    expect(await createTarifaAction("p1", dto)).toEqual({ entidad: { id: "1" } })
    expect(createTarifa).toHaveBeenCalledWith("p1", dto)
    await updateTarifaAction("p1", "1", { unidad: "x" })
    expect(updateTarifa).toHaveBeenCalledWith("p1", "1", { unidad: "x" })
    for (const path of ["/gdd/tarifas", "/gdc/tarifas", "/gdcv/tarifas"]) {
      expect(revalidatePath).toHaveBeenCalledWith(path)
    }
  })

  it("respuesta null (404) da un mensaje claro", async () => {
    vi.mocked(createTarifa).mockResolvedValue(null)
    vi.mocked(updateTarifa).mockResolvedValue(null)
    expect(await createTarifaAction("p1", dto)).toEqual({ error: "No se encontró el parque." })
    expect(await updateTarifaAction("p1", "1", {})).toEqual({ error: "No se encontró la tarifa en este parque." })
  })

  it("reenvía el mensaje de conflicto del backend", async () => {
    vi.mocked(createTarifa).mockRejectedValue(new Error("Versión duplicada"))
    expect(await createTarifaAction("p1", dto)).toEqual({ error: "Versión duplicada" })
  })

  it("delete con null (204) es éxito", async () => {
    vi.mocked(deleteTarifa).mockResolvedValue(null)
    expect(await deleteTarifaAction("p1", "1")).toEqual({})
    expect(deleteTarifa).toHaveBeenCalledWith("p1", "1")
  })
})
