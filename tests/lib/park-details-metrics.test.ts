import { describe, it, expect } from "vitest"

import { parqueToDetailsMetrics, parqueToDetalleItems } from "@/lib/park-details-metrics"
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

describe("parqueToDetalleItems", () => {
  const valores = (parque: Parque) => parqueToDetalleItems(parque).map((i) => i.value)
  const completo = {
    fabricante: "Canadian Solar",
    modelo: "HiKu7 CS7N-655MB-AG",
    potenciaNominalWp: 655,
    cantidadModulos: 1496,
    tecnologiaCelda: "Mono PERC bifacial",
    inversores: "Huawei SUN2000-100KTL × 10",
    estructuraMontaje: "Fixed-tilt, aluminio anodizado",
    sistemaDcV: 1500,
    ratioDcAc: 1.2,
    garantiaPotencia: "30 años (80%)",
  }

  it("devuelve los 10 campos del diseño en orden", () => {
    expect(parqueToDetalleItems(base).map((i) => i.label)).toEqual([
      "Fabricante",
      "Modelo",
      "Potencia nominal",
      "Cantidad de módulos",
      "Tecnología celda",
      "Inversores",
      "Estructura de montaje",
      "Sistema DC",
      "Ratio DC/AC",
      "Garantía de potencia",
    ])
  })

  it("formatea números con unidad", () => {
    expect(valores({ ...base, equipamientoDetalle: completo })).toEqual([
      "Canadian Solar",
      "HiKu7 CS7N-655MB-AG",
      "655 Wp",
      "1.496 u.",
      "Mono PERC bifacial",
      "Huawei SUN2000-100KTL × 10",
      "Fixed-tilt, aluminio anodizado",
      "1.500 V",
      "1,20",
      "30 años (80%)",
    ])
  })

  it.each([undefined, null])("detalle %s → todo «—»", (equipamientoDetalle) => {
    expect(valores({ ...base, equipamientoDetalle })).toEqual(Array(10).fill("—"))
  })

  it("detalle parcial → «—» en lo que falta", () => {
    const v = valores({ ...base, equipamientoDetalle: { modelo: "HiKu7", ratioDcAc: null } })
    expect(v[0]).toBe("—")
    expect(v[1]).toBe("HiKu7")
    expect(v[8]).toBe("—")
  })
})

describe("parqueToDetailsMetrics", () => {
  const tarjeta = (parque: Parque) =>
    Object.fromEntries(parqueToDetailsMetrics(parque).map((i) => [i.label, i.value]))

  it("devuelve los 4 datos del diseño en orden", () => {
    expect(parqueToDetailsMetrics(base).map((i) => i.label)).toEqual([
      "Capacidad Instalada",
      "Potencia Acople",
      "Equipamiento",
      "Inicio de operaciones",
    ])
  })

  it("formatea potencias e inicio", () => {
    const v = tarjeta({ ...base, potenciaAcopleKw: 1020 })
    expect(v["Capacidad Instalada"]).toBe("1.250 kWp")
    expect(v["Potencia Acople"]).toBe("1.020 kWp")
    expect(v["Inicio de operaciones"]).toBe("Mayo 2026")
  })

  it("sin inicioOperaciones usa fechaPuestaEnMarcha; sin acople «—»", () => {
    const v = tarjeta({
      ...base,
      inicioOperaciones: undefined,
      fechaPuestaEnMarcha: "2024-03-15T00:00:00.000Z",
      potenciaAcopleKw: null,
    })
    expect(v["Inicio de operaciones"]).toBe("Marzo 2024")
    expect(v["Potencia Acople"]).toBe("—")
  })

  it.each([
    [{ fabricante: "Canadian Solar", modelo: "HiKu7" }, "Canadian Solar HiKu7"],
    [{ fabricante: "Canadian Solar", modelo: null }, "Canadian Solar"],
    [{ modelo: "HiKu7" }, "HiKu7"],
    [{ fabricante: "  ", modelo: null }, "—"],
    [null, "—"],
  ])("equipamiento %o → %s, sin usar el texto libre", (equipamientoDetalle, esperado) => {
    expect(tarjeta({ ...base, equipamiento: "REVISAR", equipamientoDetalle })["Equipamiento"]).toBe(esperado)
  })
})
