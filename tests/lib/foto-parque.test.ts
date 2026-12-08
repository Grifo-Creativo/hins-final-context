import { afterEach, describe, it, expect, vi } from "vitest"

import {
  MAX_BYTES_FOTO,
  resolverSeleccionFoto,
  rutaFotoParque,
  subirFotoParque,
  validarArchivoFoto,
} from "@/lib/foto-parque"

describe("validarArchivoFoto", () => {
  it("acepta JPG, PNG y WebP", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validarArchivoFoto({ type, size: 1000 })).toBeNull()
    }
  })

  it("rechaza otros formatos", () => {
    for (const type of ["application/pdf", "image/gif", "image/svg+xml", ""]) {
      expect(validarArchivoFoto({ type, size: 1000 })).toBe("Formato no permitido. Usá JPG, PNG o WebP.")
    }
  })

  it("5 MB exactos es válido; 5 MB + 1 no", () => {
    expect(MAX_BYTES_FOTO).toBe(5 * 1024 * 1024)
    expect(validarArchivoFoto({ type: "image/png", size: MAX_BYTES_FOTO })).toBeNull()
    expect(validarArchivoFoto({ type: "image/png", size: MAX_BYTES_FOTO + 1 })).toBe("La foto supera los 5 MB.")
  })

  it("archivo vacío", () => {
    expect(validarArchivoFoto({ type: "image/png", size: 0 })).toBe("El archivo está vacío.")
  })
})

describe("rutaFotoParque", () => {
  it("arma la ruta del proxy conservando la versión", () => {
    expect(rutaFotoParque("p1", "/parques/p1/foto?v=3")).toBe("/api/parques/p1/foto?v=3")
  })

  it("sin versión o sin foto", () => {
    expect(rutaFotoParque("p1", "/parques/p1/foto")).toBe("/api/parques/p1/foto")
    expect(rutaFotoParque("p1", null)).toBeNull()
    expect(rutaFotoParque("p1", undefined)).toBeNull()
  })
})

function archivo(type: string, size: number): File {
  return new File([new Uint8Array(size)], "foto", { type })
}

describe("subirFotoParque", () => {
  afterEach(() => vi.unstubAllGlobals())

  function stubFetch(impl: () => Promise<unknown>) {
    const fetchMock = vi.fn(impl)
    vi.stubGlobal("fetch", fetchMock)
    return fetchMock
  }

  it("envía PUT multipart con el campo foto y devuelve la nueva fotoUrl", async () => {
    const fetchMock = stubFetch(async () => ({
      ok: true,
      json: async () => ({ fotoUrl: "/parques/p1/foto?v=2" }),
    }))
    const file = archivo("image/jpeg", 100)

    const result = await subirFotoParque("p1", file)

    expect(result).toEqual({ ok: true, fotoUrl: "/parques/p1/foto?v=2" })
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe("/api/parques/p1/foto")
    expect(init.method).toBe("PUT")
    expect((init.body as FormData).get("foto")).toBeInstanceOf(File)
  })

  it("respuesta ok sin fotoUrl → fotoUrl null", async () => {
    stubFetch(async () => ({ ok: true, json: async () => ({}) }))
    expect(await subirFotoParque("p1", archivo("image/png", 10))).toEqual({ ok: true, fotoUrl: null })
  })

  it("error HTTP con message → ese mensaje", async () => {
    stubFetch(async () => ({ ok: false, json: async () => ({ message: "Muy grande" }) }))
    expect(await subirFotoParque("p1", archivo("image/png", 10))).toEqual({ ok: false, error: "Muy grande" })
  })

  it("error HTTP sin JSON → mensaje genérico", async () => {
    stubFetch(async () => ({
      ok: false,
      json: async () => {
        throw new Error("no json")
      },
    }))
    expect(await subirFotoParque("p1", archivo("image/png", 10))).toEqual({
      ok: false,
      error: "No se pudo guardar la foto",
    })
  })

  it("fallo de red → mensaje de conexión", async () => {
    stubFetch(async () => {
      throw new Error("offline")
    })
    expect(await subirFotoParque("p1", archivo("image/png", 10))).toEqual({
      ok: false,
      error: "No se pudo guardar la foto. Revisá tu conexión.",
    })
  })
})

describe("resolverSeleccionFoto", () => {
  it("archivo válido → lo toma y limpia el error", () => {
    const elegido = archivo("image/webp", 1000)
    expect(resolverSeleccionFoto(null, elegido)).toEqual({ archivo: elegido, error: null })
  })

  it("formato inválido → conserva la selección previa y devuelve el error", () => {
    const previo = archivo("image/jpeg", 1000)
    expect(resolverSeleccionFoto(previo, archivo("image/gif", 1000))).toEqual({
      archivo: previo,
      error: "Formato no permitido. Usá JPG, PNG o WebP.",
    })
  })

  it("más de 5 MB → conserva la previa y devuelve el error", () => {
    expect(resolverSeleccionFoto(null, archivo("image/png", MAX_BYTES_FOTO + 1))).toEqual({
      archivo: null,
      error: "La foto supera los 5 MB.",
    })
  })

  it("archivo vacío → error", () => {
    expect(resolverSeleccionFoto(null, archivo("image/png", 0)).error).toBe("El archivo está vacío.")
  })

  it("un válido después de un error → error null", () => {
    const valido = archivo("image/png", 1000)
    const primero = resolverSeleccionFoto(null, archivo("image/gif", 10))
    expect(primero.error).not.toBeNull()
    expect(resolverSeleccionFoto(primero.archivo, valido)).toEqual({ archivo: valido, error: null })
  })
})
