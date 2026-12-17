import { describe, it, expect } from "vitest"

import { baseModelo, rutaModelo } from "@/lib/modelo-rutas"

describe("modelo-rutas", () => {
  it("base por modelo", () => {
    expect(baseModelo("GDD")).toBe("/gdd")
    expect(baseModelo("GDC")).toBe("/gdc")
    expect(baseModelo("GDCV")).toBe("/gdcv")
  })

  it("ruta de cada pestaña por modelo", () => {
    expect(rutaModelo("GDC", "performance")).toBe("/gdc/performance")
    expect(rutaModelo("GDC", "roi")).toBe("/gdc/roi")
    expect(rutaModelo("GDCV", "roi")).toBe("/gdcv/roi")
  })
})
