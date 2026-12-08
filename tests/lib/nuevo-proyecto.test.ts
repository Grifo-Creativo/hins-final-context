import { describe, it, expect } from "vitest"

import {
  nuevoProyectoAInput,
  nuevoProyectoInicial,
  validarNuevoProyecto,
  type NuevoProyectoFormState,
} from "@/lib/nuevo-proyecto"

const valido: NuevoProyectoFormState = {
  nombre: "  Parque San Francisco ",
  ubicacion: " Río Cuarto, Córdoba ",
  modelo: "GDD",
  potenciaKwp: "1.250,5",
  mesInicio: "5",
  anioInicio: "2026",
  medidor: "MED-1",
}

describe("nuevoProyectoInicial", () => {
  it("campos vacíos y mes/año actuales", () => {
    expect(nuevoProyectoInicial(new Date(2026, 11, 8))).toEqual({
      nombre: "",
      ubicacion: "",
      modelo: undefined,
      potenciaKwp: "",
      mesInicio: "12",
      anioInicio: "2026",
      medidor: "",
      socios: "",
    })
  })
})

describe("validarNuevoProyecto", () => {
  it("estado válido → sin errores", () => {
    expect(validarNuevoProyecto(valido, 2026)).toEqual({})
  })

  it("conserva los mensajes actuales de nombre, ubicación, tipo y medidor GDD", () => {
    const errores = validarNuevoProyecto(
      { ...valido, nombre: " ", ubicacion: "", modelo: undefined },
      2026
    )
    expect(errores.nombre).toBe("Por favor ingresa el nombre del parque")
    expect(errores.ubicacion).toBe("Por favor ingresa la ubicación del parque")
    expect(errores.modelo).toBe("Por favor selecciona el tipo de parque")
    expect(validarNuevoProyecto({ ...valido, medidor: " " }, 2026).medidor).toBe(
      "Por favor ingresa el número de medidor"
    )
  })

  it("GDCV no exige medidor", () => {
    expect(validarNuevoProyecto({ ...valido, modelo: "GDCV", medidor: "" }, 2026)).toEqual({})
  })

  it("potencia vacía → obligatoria", () => {
    expect(validarNuevoProyecto({ ...valido, potenciaKwp: "" }, 2026).potenciaKwp).toBe(
      "Ingresá la potencia instalada."
    )
  })

  it("potencia no numérica → número válido", () => {
    expect(validarNuevoProyecto({ ...valido, potenciaKwp: "abc" }, 2026).potenciaKwp).toBe(
      "Ingresá un número válido."
    )
  })

  it("potencia 0 o negativa → mayor que 0", () => {
    for (const potenciaKwp of ["0", "-5"]) {
      expect(validarNuevoProyecto({ ...valido, potenciaKwp }, 2026).potenciaKwp).toBe("Debe ser mayor que 0.")
    }
  })

  it("acepta formato argentino con miles y coma", () => {
    expect(validarNuevoProyecto({ ...valido, potenciaKwp: "1.250" }, 2026).potenciaKwp).toBeUndefined()
    expect(validarNuevoProyecto({ ...valido, potenciaKwp: "1.250,5" }, 2026).potenciaKwp).toBeUndefined()
  })

  it("mes o año fuera de rango → elegí mes y año", () => {
    for (const patch of [{ mesInicio: "13" }, { mesInicio: "0" }, { anioInicio: "1999" }, { anioInicio: "2032" }]) {
      expect(validarNuevoProyecto({ ...valido, ...patch }, 2026).inicio).toBe("Elegí el mes y el año de inicio.")
    }
  })

  it("año hasta el actual + 5 es válido", () => {
    expect(validarNuevoProyecto({ ...valido, anioInicio: "2031" }, 2026).inicio).toBeUndefined()
  })
})

describe("nuevoProyectoAInput", () => {
  it("arma proyecto (trim) y parque (potencia numérica, inicio YYYY-MM)", () => {
    expect(nuevoProyectoAInput(valido)).toEqual({
      proyecto: { nombre: "Parque San Francisco", modelo: "GDD", ubicacion: "Río Cuarto, Córdoba" },
      parque: { potenciaTotalKwp: 1250.5, inicioOperaciones: "2026-05" },
    })
  })
})
