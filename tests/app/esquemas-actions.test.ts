import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`)
  }),
}))
vi.mock("@/lib/api/esquemas-tarifarios", () => ({
  createEsquema: vi.fn(),
  updateEsquema: vi.fn(),
  deleteEsquema: vi.fn(),
  getBandasHorarias: vi.fn(),
}))

import { revalidatePath } from "next/cache"
import { UnauthorizedError } from "@/lib/api/client"
import { createEsquema, deleteEsquema, getBandasHorarias, updateEsquema } from "@/lib/api/esquemas-tarifarios"
import {
  createEsquemaAction,
  deleteEsquemaAction,
  getBandasAction,
  updateEsquemaAction,
} from "@/components/esquemas/esquema-actions"

const destino = { tipo: "SOCIO", parqueId: "p1", socioId: "s1" } as const
const dto = { vigenteDesde: "2026-11-01", franjas: [] }

describe("esquema actions", () => {
  beforeEach(() => vi.clearAllMocks())

  it("create pasa destino y DTO y revalida las rutas de tarifas", async () => {
    vi.mocked(createEsquema).mockResolvedValue({ id: "e1" } as never)
    expect(await createEsquemaAction(destino, dto)).toEqual({ entidad: { id: "e1" } })
    expect(createEsquema).toHaveBeenCalledWith(destino, dto)
    for (const path of ["/gdd/tarifas", "/gdc/tarifas", "/gdcv/tarifas"]) {
      expect(revalidatePath).toHaveBeenCalledWith(path)
    }
  })

  it("update pasa id y DTO", async () => {
    vi.mocked(updateEsquema).mockResolvedValue({ id: "e1" } as never)
    await updateEsquemaAction("e1", { franjas: [] })
    expect(updateEsquema).toHaveBeenCalledWith("e1", { franjas: [] })
  })

  it("reenvía el mensaje del backend sin ocultarlo", async () => {
    vi.mocked(createEsquema).mockRejectedValue(new Error("Vigente desde igual o anterior al último esquema"))
    expect(await createEsquemaAction(destino, dto)).toEqual({
      error: "Vigente desde igual o anterior al último esquema",
    })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it("delete: null (204) es éxito", async () => {
    vi.mocked(deleteEsquema).mockResolvedValue(null)
    expect(await deleteEsquemaAction("e1")).toEqual({})
  })

  it("sesión expirada redirige a /login", async () => {
    vi.mocked(updateEsquema).mockRejectedValue(new UnauthorizedError())
    await expect(updateEsquemaAction("e1", {})).rejects.toThrow("REDIRECT:/login")
  })

  it("create con respuesta null (404) da un mensaje claro", async () => {
    vi.mocked(createEsquema).mockResolvedValue(null)
    expect(await createEsquemaAction(destino, dto)).toEqual({
      error: "No se pudo crear el esquema: la tarifa elegida o el destino no existen en este parque.",
    })
  })

  it("update con respuesta null (404) da un mensaje claro", async () => {
    vi.mocked(updateEsquema).mockResolvedValue(null)
    expect(await updateEsquemaAction("e1", {})).toEqual({
      error: "No se pudo guardar el esquema: la tarifa elegida o el esquema ya no existen en este parque.",
    })
  })

  describe("getBandasAction", () => {
    const aviso = "No se pudieron obtener los horarios del parque. Complétalos a mano."
    const bandas = [{ tipo: "PICO", horaInicio: "18:00", horaFin: "23:00" }]

    it("devuelve las bandas sin revalidar", async () => {
      vi.mocked(getBandasHorarias).mockResolvedValue({ bandas } as never)
      expect(await getBandasAction("p1", "2026-11-01")).toEqual({ bandas })
      expect(getBandasHorarias).toHaveBeenCalledWith("p1", "2026-11-01")
      expect(revalidatePath).not.toHaveBeenCalled()
    })

    it("null o error devuelven el aviso", async () => {
      vi.mocked(getBandasHorarias).mockResolvedValue(null)
      expect(await getBandasAction("p1")).toEqual({ error: aviso })
      vi.mocked(getBandasHorarias).mockRejectedValue(new Error("boom"))
      expect(await getBandasAction("p1")).toEqual({ error: aviso })
    })

    it("sesión expirada redirige a /login", async () => {
      vi.mocked(getBandasHorarias).mockRejectedValue(new UnauthorizedError())
      await expect(getBandasAction("p1")).rejects.toThrow("REDIRECT:/login")
    })
  })
})
