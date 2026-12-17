import { describe, it, expect, vi, beforeEach } from "vitest"

vi.mock("@/lib/api/usuarios", () => ({ getMe: vi.fn() }))
vi.mock("@/lib/api/esquemas-tarifarios", () => ({ getFranjasEfectivas: vi.fn(), listEsquemas: vi.fn() }))
vi.mock("@/lib/api/esquema-catalogo", () => ({ listTarifasCatalogo: vi.fn() }))

import { GET } from "@/app/api/parques/[parqueId]/socios/[socioId]/tarifas/route"
import { getFranjasEfectivas, listEsquemas } from "@/lib/api/esquemas-tarifarios"
import { listTarifasCatalogo } from "@/lib/api/esquema-catalogo"
import { getMe } from "@/lib/api/usuarios"

const params = { params: Promise.resolve({ parqueId: "p1", socioId: "s1" }) }

describe("GET tarifas de socio", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getMe).mockResolvedValue({ role: "HINS_ADMIN" } as never)
    vi.mocked(getFranjasEfectivas).mockResolvedValue(null)
    vi.mocked(listTarifasCatalogo).mockResolvedValue([])
  })

  it("si la página quedó vacía tras borrar, devuelve la última válida", async () => {
    vi.mocked(listEsquemas)
      .mockResolvedValueOnce({ items: [], total: 20, page: 2, limit: 20 })
      .mockResolvedValueOnce({ items: [{ id: "e1" }] as never, total: 20, page: 1, limit: 20 })
    const res = await GET(new Request("http://x/api?page=2"), params)
    expect(vi.mocked(listEsquemas).mock.calls[1][1]).toEqual({ page: 1 })
    expect((await res.json()).historial.page).toBe(1)
  })
})
