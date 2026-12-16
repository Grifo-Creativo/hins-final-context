import { describe, it, expect } from "vitest"

import { ORIGEN_LABEL } from "@/lib/admin-options"

describe("ORIGEN_LABEL", () => {
  it("no menciona propio ni catálogo", () => {
    expect(ORIGEN_LABEL).toEqual({ PROPIO: "Ajustado en franja", CATALOGO: "Tarifa" })
  })
})
