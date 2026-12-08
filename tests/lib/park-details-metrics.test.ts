import { describe, it, expect } from "vitest"

import { parqueToDetalleItems } from "@/lib/park-details-metrics"
import type { Parque } from "@/lib/api/types"

const base: Parque = {
  id: "p1",
  proyectoId: "pr1",
  potenciaTotalKwp: 1250,
  fechaPuestaEnMarcha: "2026-05-01T00:00:00.000Z",
  inicioOperaciones: "2026-05",
  stationExternalId: null,
  nombreExterno: "Parque General Roca",
  direccion: null,
  longitud: null,
  latitud: null,
  contactoNombre: null,
  contactoInfo: null,
}

function valores(parque: Parque) {
  return Object.fromEntries(parqueToDetalleItems(parque).map((i) => [i.label, i.value]))
}

describe("parqueToDetalleItems", () => {
  it("devuelve los 5 datos en orden", () => {
    expect(parqueToDetalleItems(base).map((i) => i.label)).toEqual([
      "Inicio de operaciones",
      "Capacidad instalada",
      "Potencia de acople",
      "Equipamiento",
      "N° de medidor",
    ])
  })

  it("formatea inicio, capacidad y acople", () => {
    const v = valores({ ...base, potenciaAcopleKw: 800, equipamiento: "Jinko 580 Wp", numeroMedidor: "MED-1" })
    expect(v["Inicio de operaciones"]).toBe("Mayo 2026")
    expect(v["Capacidad instalada"]).toBe("1.250 kWp")
    expect(v["Potencia de acople"]).toBe("800 kWp")
    expect(v["Equipamiento"]).toBe("Jinko 580 Wp")
    expect(v["N° de medidor"]).toBe("MED-1")
  })

  it("sin inicioOperaciones usa fechaPuestaEnMarcha", () => {
    expect(valores({ ...base, inicioOperaciones: undefined, fechaPuestaEnMarcha: "2024-11-15T00:00:00.000Z" })[
      "Inicio de operaciones"
    ]).toBe("Noviembre 2024")
  })

  it("datos vacíos o ausentes → «—»", () => {
    const v = valores({ ...base, potenciaAcopleKw: null, equipamiento: "", numeroMedidor: undefined })
    expect(v["Potencia de acople"]).toBe("—")
    expect(v["Equipamiento"]).toBe("—")
    expect(v["N° de medidor"]).toBe("—")
  })
})
