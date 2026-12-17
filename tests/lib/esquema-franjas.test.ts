import { describe, it, expect } from "vitest"

import {
  afectaIngresos,
  aplicarHorarios,
  avisoBorrado,
  copiarTarifa,
  franjasDesdeEfectiva,
  nombresTarifa,
  tarifaVigente,
  tieneEsquemaAnterior,
  emptyFranjasForm,
  franjasToForm,
  toCreateDto,
  toUpdateDto,
  validateFranjas,
  type CampoValor,
  type EsquemaFormValues,
} from "@/lib/esquema-franjas"
import type { Esquema, FranjaEfectiva, Tarifa } from "@/lib/api/types"

const TARIFAS = ["Resto", "Pico", "Valle"]

function valid(): EsquemaFormValues {
  const f = emptyFranjasForm()
  f.vigenteDesde = "2026-11-01"
  f.franjas.RESTO = { ...f.franjas.RESTO, tarifaNombre: "Resto", horaInicio: "05:00", horaFin: "18:00" }
  f.franjas.PICO = { ...f.franjas.PICO, tarifaNombre: "Pico", horaInicio: "18:00", horaFin: "23:00" }
  f.franjas.VALLE = { ...f.franjas.VALLE, tarifaNombre: "Valle", horaInicio: "23:00", horaFin: "05:00" }
  return f
}

describe("validateFranjas", () => {
  it("acepta cobertura exacta de 24 h con cruce de medianoche", () => {
    expect(validateFranjas(valid(), TARIFAS)).toBeNull()
  })

  it("acepta las tres horas omitidas", () => {
    const f = valid()
    for (const t of ["RESTO", "PICO", "VALLE"] as const) {
      f.franjas[t].horaInicio = ""
      f.franjas[t].horaFin = ""
    }
    expect(validateFranjas(f, TARIFAS)).toBeNull()
  })

  it("rechaza si solo algunas horas se omiten", () => {
    const f = valid()
    f.franjas.PICO.horaInicio = ""
    f.franjas.PICO.horaFin = ""
    expect(validateFranjas(f, TARIFAS)).toMatch(/las tres franjas/i)
  })

  it("rechaza una franja con solo una de las dos horas", () => {
    const f = valid()
    f.franjas.PICO.horaFin = ""
    expect(validateFranjas(f, TARIFAS)).toMatch(/inicio y fin/i)
  })

  it("rechaza hueco", () => {
    const f = valid()
    f.franjas.PICO.horaFin = "22:00"
    expect(validateFranjas(f, TARIFAS)).toMatch(/24 horas/i)
  })

  it("rechaza solape", () => {
    const f = valid()
    f.franjas.PICO.horaInicio = "17:00"
    expect(validateFranjas(f, TARIFAS)).toMatch(/24 horas/i)
  })

  it("inicio inclusivo / fin exclusivo: franjas contiguas son válidas", () => {
    const f = valid()
    f.franjas.RESTO = { ...f.franjas.RESTO, horaInicio: "00:00", horaFin: "12:00" }
    f.franjas.PICO = { ...f.franjas.PICO, horaInicio: "12:00", horaFin: "20:00" }
    f.franjas.VALLE = { ...f.franjas.VALLE, horaInicio: "20:00", horaFin: "00:00" }
    expect(validateFranjas(f, TARIFAS)).toBeNull()
  })

  it("rechaza hora inválida", () => {
    const f = valid()
    f.franjas.RESTO.horaInicio = "25:00"
    expect(validateFranjas(f, TARIFAS)).toMatch(/HH:MM/)
  })

  it("rechaza inicio igual a fin", () => {
    const f = valid()
    f.franjas.RESTO.horaFin = "05:00"
    expect(validateFranjas(f, TARIFAS)).toMatch(/inicio y fin/i)
  })

  it("requiere fecha de vigencia", () => {
    const f = valid()
    f.vigenteDesde = ""
    expect(validateFranjas(f, TARIFAS)).toMatch(/vigencia/i)
  })

  it("requiere tarifa del catálogo en cada franja", () => {
    const f = valid()
    f.franjas.VALLE.tarifaNombre = ""
    expect(validateFranjas(f, TARIFAS)).toMatch(/tarifa/i)
    f.franjas.VALLE.tarifaNombre = "Inexistente"
    expect(validateFranjas(f, TARIFAS)).toBe('La tarifa "Inexistente" no está en las tarifas de este parque.')
  })

  it("rechaza parque sin tarifas", () => {
    expect(validateFranjas(valid(), [])).toBe("Este parque no tiene tarifas: crea una antes de definir un esquema.")
  })

  it("valor propio negativo inválido; 0 válido; vacío válido", () => {
    const f = valid()
    f.franjas.PICO.valorEnergia = "-1"
    expect(validateFranjas(f, TARIFAS)).toMatch(/≥ 0/)
    f.franjas.PICO.valorEnergia = "0"
    expect(validateFranjas(f, TARIFAS)).toBeNull()
    f.franjas.PICO.valorEnergia = ""
    expect(validateFranjas(f, TARIFAS)).toBeNull()
  })

  it("rechaza valor propio no numérico", () => {
    const f = valid()
    f.franjas.PICO.valorInyeccion = "abc"
    expect(validateFranjas(f, TARIFAS)).toMatch(/número/i)
  })
})

describe("toCreateDto / toUpdateDto", () => {
  it("omite campos vacíos y respeta 0", () => {
    const f = valid()
    f.franjas.PICO.valorEnergia = "0"
    f.franjas.PICO.unidad = "ARS/kWh"
    const dto = toCreateDto(f)
    expect(dto.vigenteDesde).toBe("2026-11-01")
    expect(dto.franjas).toHaveLength(3)
    const pico = dto.franjas.find((x) => x.tipo === "PICO")!
    expect(pico).toEqual({
      tipo: "PICO",
      tarifaNombre: "Pico",
      horaInicio: "18:00",
      horaFin: "23:00",
      valorEnergia: 0,
      unidad: "ARS/kWh",
    })
    expect("valorInyeccion" in pico).toBe(false)
  })

  it("omite horas cuando están vacías", () => {
    const f = valid()
    f.franjas.RESTO.horaInicio = ""
    f.franjas.RESTO.horaFin = ""
    const resto = toCreateDto(f).franjas.find((x) => x.tipo === "RESTO")!
    expect("horaInicio" in resto).toBe(false)
  })

  it("toUpdateDto envía vigenteDesde solo si cambió, con cualquier estado", () => {
    const f = valid()
    const base = { id: "1", destino: { tipo: "PARQUE", id: "p" }, vigenteHasta: null, franjas: [] }
    for (const estado of ["HISTORICA", "VIGENTE", "FUTURA"]) {
      const igual = { ...base, estado, vigenteDesde: "2026-11-01" } as unknown as Esquema
      const distinto = { ...base, estado, vigenteDesde: "2026-10-01" } as unknown as Esquema
      expect(toUpdateDto(f, igual).vigenteDesde).toBeUndefined()
      expect(toUpdateDto(f, distinto).vigenteDesde).toBe("2026-11-01")
      expect(toUpdateDto(f, igual).franjas).toHaveLength(3)
    }
  })
})

describe("franjasToForm", () => {
  it("desde efectivas: CATÁLOGO queda vacío, PROPIO conserva valor", () => {
    const efectivas: FranjaEfectiva[] = [
      {
        tipo: "PICO",
        horaInicio: "18:00",
        horaFin: "23:00",
        tarifaNombre: "Pico",
        versionCatalogoDesde: null,
        valorEnergia: { valor: 120, origen: "PROPIO" },
        valorInyeccion: { valor: 5, origen: "CATALOGO" },
        unidad: { valor: "ARS/kWh", origen: "CATALOGO" },
      },
    ]
    const form = franjasToForm(efectivas)
    expect(form.PICO).toMatchObject({ tarifaNombre: "Pico", horaInicio: "18:00", valorEnergia: "120", valorInyeccion: "", unidad: "" })
    expect(form.RESTO.tarifaNombre).toBe("")
  })

  it("desde franjas de un esquema: null queda vacío", () => {
    const form = franjasToForm([
      { tipo: "VALLE", horaInicio: "23:00", horaFin: "05:00", tarifaNombre: "Valle", valorEnergia: null, valorInyeccion: 3, unidad: null },
    ])
    expect(form.VALLE).toMatchObject({ valorEnergia: "", valorInyeccion: "3", unidad: "" })
  })
})

describe("aplicarHorarios", () => {
  const bandas = [
    { tipo: "RESTO", horaInicio: "06:00", horaFin: "17:00" },
    { tipo: "PICO", horaInicio: "17:00", horaFin: "23:00" },
    { tipo: "VALLE", horaInicio: "23:00", horaFin: "06:00" },
  ] as const

  it("escribe solo los horarios, sin mutar la entrada", () => {
    const f = valid()
    f.franjas.PICO.valorEnergia = "9"
    const original = structuredClone(f.franjas)
    const result = aplicarHorarios(f.franjas, bandas)
    expect(result.PICO).toEqual({ ...original.PICO, horaInicio: "17:00", horaFin: "23:00" })
    expect(result.VALLE.tarifaNombre).toBe("Valle")
    expect(f.franjas).toEqual(original)
    expect(validateFranjas({ ...f, franjas: result }, TARIFAS)).toBeNull()
  })
})

describe("afectaIngresos", () => {
  const hoy = "2026-12-16"
  it("es verdadero si la fecha nueva u original es hoy o pasada", () => {
    expect(afectaIngresos("2026-12-16", hoy)).toBe(true)
    expect(afectaIngresos("2026-01-01", hoy)).toBe(true)
    expect(afectaIngresos("2027-01-01", hoy, "2026-10-01")).toBe(true)
  })
  it("es falso sin fecha o con ambas futuras", () => {
    expect(afectaIngresos("", hoy)).toBe(false)
    expect(afectaIngresos("2027-01-01", hoy)).toBe(false)
    expect(afectaIngresos("2027-01-01", hoy, "2027-02-01")).toBe(false)
  })
})

describe("borrado de esquemas", () => {
  it("describe el efecto según destino y esquema anterior", () => {
    const conAnterior = "El esquema anterior pasará a cubrir ese período y se recalcularán los ingresos."
    expect(avisoBorrado({ esSocio: false, tieneAnterior: true })).toBe(conAnterior)
    expect(avisoBorrado({ esSocio: true, tieneAnterior: true })).toBe(conAnterior)
    expect(avisoBorrado({ esSocio: false, tieneAnterior: false })).toBe(
      "Los días que queden sin esquema perderán sus ingresos."
    )
    expect(avisoBorrado({ esSocio: true, tieneAnterior: false })).toBe(
      "En los días que queden sin esquema propio regirá el del parque y se recalcularán los ingresos."
    )
  })
  it("tieneEsquemaAnterior: historial del más reciente al más antiguo", () => {
    expect(tieneEsquemaAnterior(1, 20, 2, 0)).toBe(true)
    expect(tieneEsquemaAnterior(1, 20, 2, 1)).toBe(false)
    expect(tieneEsquemaAnterior(1, 20, 21, 19)).toBe(true)
    expect(tieneEsquemaAnterior(2, 20, 21, 0)).toBe(false)
  })
})

describe("unidad de franja", () => {
  const franja = { tipo: "PICO", horaInicio: "18:00", horaFin: "23:00", tarifaNombre: "Pico", valorEnergia: null, valorInyeccion: 1 } as const
  it("normaliza ARS/kWh y descarta otras unidades", () => {
    expect(franjasToForm([{ ...franja, unidad: "ars/kwh" }]).PICO.unidad).toBe("ARS/kWh")
    expect(franjasToForm([{ ...franja, unidad: "USD/kWh" }]).PICO.unidad).toBe("")
  })
})

describe("fechas pasadas", () => {
  it("validateFranjas las acepta", () => {
    expect(validateFranjas({ ...valid(), vigenteDesde: "2020-01-01" }, TARIFAS)).toBeNull()
  })
})

const tarifa = (nombre: string, vigenteDesde: string, extra: Partial<Tarifa> = {}) =>
  ({ nombre, vigenteDesde, valorEnergia: 10, valorInyeccion: 5, unidad: "ARS/kWh", ...extra }) as Tarifa

const CATALOGO_TARIFAS = [
  tarifa("Pico", "2026-06-01", { valorEnergia: 20, valorInyeccion: 8 }),
  tarifa("Pico", "2026-01-01"),
  tarifa("Étnica", "2026-01-01", { valorInyeccion: 0, unidad: "$/MWh" }),
]

const franjaPico = () => ({ ...emptyFranjasForm().franjas.PICO, tarifaNombre: "Pico", horaInicio: "18:00", horaFin: "23:00" })
const sinEditar = new Set<CampoValor>()

describe("nombresTarifa y tarifaVigente", () => {
  it("nombres únicos en orden español", () => {
    expect(nombresTarifa(CATALOGO_TARIFAS)).toEqual(["Étnica", "Pico"])
  })

  it("elige la versión de mayor vigenteDesde hasta la fecha, inclusive", () => {
    expect(tarifaVigente(CATALOGO_TARIFAS, "Pico", "2026-05-31")?.valorEnergia).toBe(10)
    expect(tarifaVigente(CATALOGO_TARIFAS, "Pico", "2026-06-01")?.valorEnergia).toBe(20)
  })

  it("acepta vigenteDesde con hora y rige el mismo día", () => {
    const conHora = [tarifa("Pico", "2026-12-17T00:00:00.000Z", { valorEnergia: 7 })]
    expect(tarifaVigente(conHora, "Pico", "2026-12-17")?.valorEnergia).toBe(7)
    expect(tarifaVigente(conHora, "Pico", "2026-12-16")).toBeUndefined()
  })

  it("sin versión vigente devuelve undefined", () => {
    expect(tarifaVigente(CATALOGO_TARIFAS, "Pico", "2025-12-31")).toBeUndefined()
  })
})

describe("copiarTarifa", () => {
  it("copia los tres campos sin tocar tarifa ni horarios", () => {
    expect(copiarTarifa(franjaPico(), CATALOGO_TARIFAS, "2026-07-01", sinEditar)).toEqual({
      ...franjaPico(),
      valorEnergia: "20",
      valorInyeccion: "8",
      unidad: "ARS/kWh",
    })
  })

  it("copia el 0 y deja vacía una unidad no admitida", () => {
    const r = copiarTarifa({ ...franjaPico(), tarifaNombre: "Étnica" }, CATALOGO_TARIFAS, "2026-07-01", sinEditar)
    expect(r.valorInyeccion).toBe("0")
    expect(r.unidad).toBe("")
  })

  it("sin versión vigente vacía los campos", () => {
    const r = copiarTarifa({ ...franjaPico(), valorEnergia: "20" }, CATALOGO_TARIFAS, "2025-01-01", sinEditar)
    expect([r.valorEnergia, r.valorInyeccion, r.unidad]).toEqual(["", "", ""])
  })

  it("respeta los campos editados, incluso vaciados a mano", () => {
    const editada = { ...franjaPico(), valorEnergia: "33", valorInyeccion: "" }
    const r = copiarTarifa(editada, CATALOGO_TARIFAS, "2026-07-01", new Set<CampoValor>(["valorEnergia", "valorInyeccion"]))
    expect([r.valorEnergia, r.valorInyeccion, r.unidad]).toEqual(["33", "", "ARS/kWh"])
  })
})

describe("franjasDesdeEfectiva", () => {
  it("copia el catálogo y encima los valores propios", () => {
    const precarga = [
      {
        tipo: "PICO",
        tarifaNombre: "Pico",
        horaInicio: "18:00",
        horaFin: "23:00",
        valorEnergia: { valor: 99, origen: "PROPIO" },
        valorInyeccion: { valor: 8, origen: "CATALOGO" },
        unidad: { valor: "ARS/kWh", origen: "CATALOGO" },
      },
    ] as unknown as FranjaEfectiva[]
    const r = franjasDesdeEfectiva(precarga, CATALOGO_TARIFAS, "2026-07-01")
    expect([r.franjas.PICO.valorEnergia, r.franjas.PICO.valorInyeccion, r.franjas.PICO.unidad]).toEqual(["99", "8", "ARS/kWh"])
    expect([...(r.editados.PICO ?? [])]).toEqual(["valorEnergia"])
    expect(r.editados.RESTO).toBeUndefined()
  })
})
