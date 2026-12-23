import { describe, it, expect, vi, afterEach, beforeEach } from "vitest"

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`)
  }),
}))

vi.mock("@/lib/api/client", () => ({
  UnauthorizedError: class UnauthorizedError extends Error {
    constructor(message = "Sesión expirada o inválida") {
      super(message)
      this.name = "UnauthorizedError"
    }
  },
  ForbiddenError: class ForbiddenError extends Error {},
}))

// Ingresos por inyección: bloque aislado, sin datos en estos tests (cubiertos en tests/lib).
vi.mock("@/lib/api/ingresos", () => ({
  getIngresosKpis: vi.fn(async () => null),
  getIngresosResumen: vi.fn(async () => null),
  getIngresosPorSocio: vi.fn(async () => null),
}))

vi.mock("@/lib/api/guards", () => ({
  getCurrentRole: vi.fn(async () => "AGC"),
}))

vi.mock("@/lib/api/dashboard-context", () => ({
  resolveDashboardContext: vi.fn(),
}))

vi.mock("@/lib/api/energia", () => ({
  listEnergia: vi.fn(),
  listEnergiaDiaria: vi.fn(),
}))

vi.mock("@/lib/api/socios", () => ({
  listSocios: vi.fn(),
}))

vi.mock("@/lib/api/medidor-principal", () => ({
  getConsolidadoMedidorPrincipal: vi.fn(),
  listEnergiaMedidorMensual: vi.fn(),
}))

vi.mock("@/components/gdcv/GdcvPerformanceView", () => ({
  GdcvPerformanceView: vi.fn(() => null),
}))

vi.mock("@/components/gdcv/GdcvPageHeading", () => ({
  GdcvPageHeading: () => null,
}))

import { redirect } from "next/navigation"
import { UnauthorizedError } from "@/lib/api/client"
import { resolveDashboardContext } from "@/lib/api/dashboard-context"
import { listEnergia, listEnergiaDiaria } from "@/lib/api/energia"
import { listSocios } from "@/lib/api/socios"
import { getConsolidadoMedidorPrincipal, listEnergiaMedidorMensual } from "@/lib/api/medidor-principal"
import { getIngresosKpis, getIngresosPorSocio } from "@/lib/api/ingresos"
import { getCurrentRole } from "@/lib/api/guards"
import { GdcvPerformancePage } from "@/components/gdcv/GdcvPerformancePage"
import type { ReactElement } from "react"

function findViewProps(element: ReactElement): Record<string, unknown> {
  const children = (element.props as { children: ReactElement[] }).children
  const view = children[children.length - 1]
  return view.props as Record<string, unknown>
}

const parque = {
  id: "parque-1",
  proyectoId: "proy-1",
  potenciaTotalKwp: 100,
  fechaPuestaEnMarcha: "2026-01-01",
  stationExternalId: null,
  nombreExterno: null,
  direccion: null,
  longitud: null,
  latitud: null,
  contactoNombre: null,
  contactoInfo: null,
}

const proyecto = {
  id: "proy-1",
  nombre: "PSF Test",
  modelo: "GDCV" as const,
  ubicacion: "",
  fechaAlta: "2026-01-01",
  activo: true,
}

describe("app/gdcv/performance/page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getConsolidadoMedidorPrincipal).mockResolvedValue(null)
  })
  afterEach(() => vi.restoreAllMocks())

  it("passes registrosEnergia, registrosEnergiaDiaria and periodoActual to GdcvPerformanceView", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    const registrosEnergia = [{ periodo: "2026-07", energiaMesKwh: 100, ingresoMes: 200 }]
    const registrosEnergiaDiaria = [{ fecha: "2026-07-01", energiaDiaKwh: 10, ingresoDia: 20 }]
    vi.mocked(listEnergia).mockResolvedValue(registrosEnergia)
    vi.mocked(listEnergiaDiaria).mockResolvedValue(registrosEnergiaDiaria)
    vi.mocked(listSocios).mockResolvedValue([])

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({
        parque,
        registrosEnergia,
        registrosEnergiaDiaria,
        periodoActual: expect.stringMatching(/^\d{4}-\d{2}$/),
      })
    )
  })

  it("pasa el modelo GDC a la vista cuando el parque es GDC", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDC" })

    expect(findViewProps(element)).toEqual(expect.objectContaining({ modelo: "GDC" }))
  })

  it("renders with registrosEnergia: null when listEnergia throws a non-Unauthorized error", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockRejectedValue(new Error("boom"))
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({ registrosEnergia: null })
    )
  })

  it("redirects to /login when listEnergia throws UnauthorizedError", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockRejectedValue(new UnauthorizedError())
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])

    await expect(
      GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })
    ).rejects.toThrow("REDIRECT:/login")
    expect(redirect).toHaveBeenCalledWith("/login")
  })

  it("redirects to /login when listEnergiaDiaria throws UnauthorizedError", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockRejectedValue(new UnauthorizedError())
    vi.mocked(listSocios).mockResolvedValue([])

    await expect(
      GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })
    ).rejects.toThrow("REDIRECT:/login")
  })

  it("passes socios: Socio[] to GdcvPerformanceView when listSocios succeeds", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    const socios = [
      {
        id: "s1",
        parqueId: "parque-1",
        nombre: "Alfredo Isaac SA",
        participacionPorcentaje: 15,
        tipoCargo: "SIN_POTENCIA" as const,
        medidorNumero: "3543871",
        suministroNumero: "",
        contratoNumero: "",
        usuarioId: null,
      },
    ]
    vi.mocked(listSocios).mockResolvedValue(socios)

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(expect.objectContaining({ socios }))
  })

  it("passes socios: null when listSocios throws a non-Unauthorized error", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockRejectedValue(new Error("boom"))

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(expect.objectContaining({ socios: null }))
  })

  it("passes socios: [] (vacío, distinto de error) when listSocios resolves an empty array", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(expect.objectContaining({ socios: [] }))
  })

  it("redirects to /login when listSocios throws UnauthorizedError", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockRejectedValue(new UnauthorizedError())

    await expect(
      GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })
    ).rejects.toThrow("REDIRECT:/login")
  })

  it("passes registroDimmsMesActual to GdcvPerformanceView when getConsolidadoMedidorPrincipal succeeds", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    const registroDimms = {
      desde: "2026-09-01T00:00:00.000Z",
      hasta: "2026-10-01T00:00:00.000Z",
      totalRegistros: 100,
      energiaActivaExportadaKwh: 1234,
    }
    vi.mocked(getConsolidadoMedidorPrincipal).mockResolvedValue(registroDimms)

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({
        registroDimmsMesActual: { status: "ok", registro: registroDimms },
      })
    )
  })

  it("passes registroDimmsMesActual status 'sin-medidor' (not an error) when getConsolidadoMedidorPrincipal resolves null (404)", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    vi.mocked(getConsolidadoMedidorPrincipal).mockResolvedValue(null)

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({
        registroDimmsMesActual: { status: "sin-medidor" },
      })
    )
  })

  it("passes registroDimmsMesActual status 'error' (distinct from sin-medidor) when getConsolidadoMedidorPrincipal throws a non-Unauthorized error, without tumbling the page", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    vi.mocked(getConsolidadoMedidorPrincipal).mockRejectedValue(new Error("boom"))

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({
        registroDimmsMesActual: { status: "error" },
      })
    )
  })

  it("redirects to /login when getConsolidadoMedidorPrincipal throws UnauthorizedError", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    vi.mocked(getConsolidadoMedidorPrincipal).mockRejectedValue(new UnauthorizedError())

    await expect(
      GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })
    ).rejects.toThrow("REDIRECT:/login")
  })

  it("passes the whole monthly meter history as medidorMensual to GdcvPerformanceView, in a single call", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    const registros = [{ periodo: "2024-09", energiaExportadaKwh: 50 }]
    vi.mocked(listEnergiaMedidorMensual).mockResolvedValue(registros)

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({ medidorMensual: { status: "ok", registros } })
    )
    expect(listEnergiaMedidorMensual).toHaveBeenCalledExactlyOnceWith("parque-1")
    expect(getConsolidadoMedidorPrincipal).toHaveBeenCalledTimes(1) // solo la card del mes
  })

  it("passes medidorMensual: error when the monthly meter query fails, without tumbling the page", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    vi.mocked(listEnergiaMedidorMensual).mockRejectedValueOnce(new Error("boom"))

    const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

    expect(findViewProps(element)).toEqual(
      expect.objectContaining({ medidorMensual: { status: "error" } })
    )
  })

  it("redirects to /login when the monthly meter query throws UnauthorizedError", async () => {
    vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
    vi.mocked(listEnergia).mockResolvedValue([])
    vi.mocked(listEnergiaDiaria).mockResolvedValue([])
    vi.mocked(listSocios).mockResolvedValue([])
    vi.mocked(listEnergiaMedidorMensual).mockRejectedValueOnce(new UnauthorizedError())

    await expect(
      GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })
    ).rejects.toThrow("REDIRECT:/login")
  })
  describe("ingresos por inyección (specs/015)", () => {
    beforeEach(() => {
      vi.mocked(resolveDashboardContext).mockResolvedValue({ proyecto, parque })
      vi.mocked(listEnergia).mockResolvedValue([])
      vi.mocked(listEnergiaDiaria).mockResolvedValue([])
      vi.mocked(listSocios).mockResolvedValue([])
    })

    it("consulta KPIs con alcance PARQUE y por-socio para AGC", async () => {
      vi.mocked(getCurrentRole).mockResolvedValue("AGC")
      const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

      expect(getIngresosKpis).toHaveBeenCalledWith("parque-1", { alcance: "PARQUE" })
      expect(getIngresosPorSocio).toHaveBeenCalledWith("parque-1")
      expect(findViewProps(element)).toEqual(expect.objectContaining({ verSocios: true }))
    })

    it("no consulta por-socio ni socios si el rol no es HINS Admin/AGC (FR-007b)", async () => {
      vi.mocked(getCurrentRole).mockResolvedValue("GDD_OWNER")
      const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

      expect(getIngresosPorSocio).not.toHaveBeenCalled()
      expect(listSocios).not.toHaveBeenCalled()
      expect(findViewProps(element)).toEqual(
        expect.objectContaining({ verSocios: false, ingresosPorSocio: { status: "sin-acceso" } })
      )
    })

    it("una falla de ingresos queda aislada: status error y la pantalla sigue", async () => {
      vi.mocked(getCurrentRole).mockResolvedValue("AGC")
      vi.mocked(getIngresosKpis).mockRejectedValue(new Error("boom"))
      const element = await GdcvPerformancePage({ searchParams: Promise.resolve({ proyectoId: "proy-1" }), modelo: "GDCV" })

      expect(findViewProps(element)).toEqual(expect.objectContaining({ ingresosKpis: { status: "error" } }))
    })
  })
})
