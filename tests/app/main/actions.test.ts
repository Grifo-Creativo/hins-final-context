import { describe, it, expect, vi, afterEach } from "vitest"

vi.mock("@/lib/api/proyectos", () => ({
  createProyecto: vi.fn(),
}))
vi.mock("@/lib/api/parques", () => ({
  createParque: vi.fn(),
  updateParque: vi.fn(),
}))
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}))

import { createProyecto } from "@/lib/api/proyectos"
import { createParque, updateParque } from "@/lib/api/parques"
import { createProyectoAction } from "@/app/main/actions"
import type { CreateProyectoActionInput } from "@/lib/nuevo-proyecto"
import type { CreateProyectoDto, Proyecto, Parque } from "@/lib/api/types"

const dto: CreateProyectoDto = {
  nombre: "Parque Arroyo Cabral",
  modelo: "GDD",
  ubicacion: "Arroyo Cabral",
}

const input: CreateProyectoActionInput = {
  proyecto: dto,
  parque: { potenciaTotalKwp: 1250, inicioOperaciones: "2026-05" },
}

const proyecto: Proyecto = {
  id: "proj-1",
  nombre: dto.nombre,
  modelo: dto.modelo,
  ubicacion: dto.ubicacion,
  fechaAlta: "2026-09-15T00:00:00.000Z",
  activo: true,
}

const parque: Parque = {
  id: "parque-1",
  proyectoId: proyecto.id,
  potenciaTotalKwp: 1250,
  fechaPuestaEnMarcha: "2026-05-01",
  inicioOperaciones: "2026-05",
  stationExternalId: null,
  nombreExterno: null,
  direccion: null,
  longitud: null,
  latitud: null,
  contactoNombre: null,
  contactoInfo: null,
}

describe("createProyectoAction", () => {
  afterEach(() => vi.resetAllMocks())

  it("happy path: creates proyecto and parque, returns { proyecto, parque }", async () => {
    vi.mocked(createProyecto).mockResolvedValue(proyecto)
    vi.mocked(createParque).mockResolvedValue(parque)

    const result = await createProyectoAction(input)

    expect(createParque).toHaveBeenCalledWith({
      proyectoId: proyecto.id,
      potenciaTotalKwp: 1250,
      fechaPuestaEnMarcha: "2026-05-01",
    })
    expect(createProyecto).toHaveBeenCalledWith(dto)
    expect(updateParque).not.toHaveBeenCalled()
    expect(result).toEqual({ proyecto, parque })
    expect(result.error).toBeUndefined()
    expect(result.parqueError).toBeUndefined()
  })

  it("si el backend no refleja inicioOperaciones, lo fija con updateParque", async () => {
    const sinInicio: Parque = { ...parque, inicioOperaciones: undefined }
    const actualizado: Parque = { ...parque, inicioOperaciones: "2026-05" }
    vi.mocked(createProyecto).mockResolvedValue(proyecto)
    vi.mocked(createParque).mockResolvedValue(sinInicio)
    vi.mocked(updateParque).mockResolvedValue(actualizado)

    const result = await createProyectoAction(input)

    expect(updateParque).toHaveBeenCalledWith("parque-1", { inicioOperaciones: "2026-05" })
    expect(result).toEqual({ proyecto, parque: actualizado })
  })

  it("si el backend devuelve otro inicioOperaciones, lo corrige con updateParque", async () => {
    vi.mocked(createProyecto).mockResolvedValue(proyecto)
    vi.mocked(createParque).mockResolvedValue({ ...parque, inicioOperaciones: "2026-09" })
    vi.mocked(updateParque).mockResolvedValue(parque)

    await createProyectoAction(input)

    expect(updateParque).toHaveBeenCalledWith("parque-1", { inicioOperaciones: "2026-05" })
  })

  it("falla guardar el inicio: returns { proyecto, parqueError } con el motivo", async () => {
    vi.mocked(createProyecto).mockResolvedValue(proyecto)
    vi.mocked(createParque).mockResolvedValue({ ...parque, inicioOperaciones: undefined })
    vi.mocked(updateParque).mockRejectedValue(new Error("403"))

    const result = await createProyectoAction(input)

    expect(result.proyecto).toEqual(proyecto)
    expect(result.parqueError).toBe("El proyecto se creó, pero no se pudo guardar el inicio de operaciones: 403")
  })

  it("returns { error } and never calls createParque when createProyecto fails", async () => {
    vi.mocked(createProyecto).mockResolvedValue(null)

    const result = await createProyectoAction(input)

    expect(result.error).toBeTruthy()
    expect(result.proyecto).toBeUndefined()
    expect(result.parque).toBeUndefined()
    expect(createParque).not.toHaveBeenCalled()
  })

  it("returns { error } and never calls createParque when createProyecto throws", async () => {
    vi.mocked(createProyecto).mockRejectedValue(new Error("nombre duplicado"))

    const result = await createProyectoAction(input)

    expect(result).toEqual({ error: "nombre duplicado" })
    expect(createParque).not.toHaveBeenCalled()
  })

  it("proyecto OK, parque falla: returns { proyecto, parqueError } without throwing", async () => {
    vi.mocked(createProyecto).mockResolvedValue(proyecto)
    vi.mocked(createParque).mockRejectedValue(new Error("backend no disponible"))

    const result = await createProyectoAction(input)

    expect(result.proyecto).toEqual(proyecto)
    expect(result.parque).toBeUndefined()
    expect(result.parqueError).toBe("backend no disponible")
  })

  it("proyecto OK, createParque resuelve null: returns { proyecto, parqueError }", async () => {
    vi.mocked(createProyecto).mockResolvedValue(proyecto)
    vi.mocked(createParque).mockResolvedValue(null)

    const result = await createProyectoAction(input)

    expect(result.proyecto).toEqual(proyecto)
    expect(result.parque).toBeUndefined()
    expect(result.parqueError).toBeTruthy()
  })
})
