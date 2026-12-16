import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({ redirect: vi.fn() }))
vi.mock("@/lib/api/tipos-cambio", () => ({
  createTipoCambio: vi.fn(),
  updateTipoCambio: vi.fn(),
  deleteTipoCambio: vi.fn(),
}))
vi.mock("@/lib/api/costos", () => ({ createCosto: vi.fn(), updateCosto: vi.fn(), deleteCosto: vi.fn() }))

import { revalidatePath } from "next/cache"
import { createCosto, deleteCosto, updateCosto } from "@/lib/api/costos"
import { createTipoCambio, deleteTipoCambio, updateTipoCambio } from "@/lib/api/tipos-cambio"
import { createCostoAction, deleteCostoAction, updateCostoAction } from "@/app/actions/costos"
import {
  createTipoCambioAction,
  deleteTipoCambioAction,
  updateTipoCambioAction,
} from "@/app/main/tipos-cambio/actions"

describe("actions de configuración", () => {
  beforeEach(() => vi.clearAllMocks())

  it("tipos de cambio: create/update/delete", async () => {
    vi.mocked(createTipoCambio).mockResolvedValue({ id: "1" } as never)
    vi.mocked(updateTipoCambio).mockResolvedValue({ id: "1" } as never)
    vi.mocked(deleteTipoCambio).mockResolvedValue(null)
    await createTipoCambioAction({ periodo: "2026-10" } as never)
    await updateTipoCambioAction("1", { valor: 1 })
    expect(await deleteTipoCambioAction("1")).toEqual({})
    expect(revalidatePath).toHaveBeenCalledWith("/main/tipos-cambio")
  })

  it("costos: revalida las tres rutas", async () => {
    vi.mocked(createCosto).mockResolvedValue({ id: "1" } as never)
    vi.mocked(updateCosto).mockResolvedValue({ id: "1" } as never)
    vi.mocked(deleteCosto).mockResolvedValue(null)
    await createCostoAction({} as never)
    await updateCostoAction("1", { valor: 2 })
    expect(await deleteCostoAction("1")).toEqual({})
    expect(revalidatePath).toHaveBeenCalledWith("/gdd/costos")
    expect(revalidatePath).toHaveBeenCalledWith("/gdc/costos")
    expect(revalidatePath).toHaveBeenCalledWith("/gdcv/costos")
  })
})
