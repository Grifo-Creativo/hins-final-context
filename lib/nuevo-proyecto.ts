import type { CreateProyectoDto, ModeloNegocio } from "@/lib/api/types"
import { parseNumeroEsAr } from "@/lib/numero-es-ar"
import { aInicioOperaciones, aniosDisponibles } from "@/lib/parque-edicion"

/** Valores tal como se tipean/seleccionan en el modal "Nuevo Proyecto". */
export interface NuevoProyectoFormState {
  nombre: string
  ubicacion: string
  modelo?: ModeloNegocio
  /** Potencia instalada en kWp, formato es-AR (ej. "1.250,5"). */
  potenciaKwp: string
  /** Mes de inicio, "1".."12". */
  mesInicio: string
  /** Año de inicio, ej. "2026". */
  anioInicio: string
  /** GDD: no forma parte de `CreateProyectoDto`. */
  medidor?: string
  /** GDCV: no forma parte de `CreateProyectoDto`. */
  socios?: string
}

export type NuevoProyectoErrores = Partial<
  Record<"nombre" | "ubicacion" | "modelo" | "potenciaKwp" | "inicio" | "medidor", string>
>

/** Lo que recibe `createProyectoAction`: el proyecto y los datos con los que nace su parque. */
export interface CreateProyectoActionInput {
  proyecto: CreateProyectoDto
  parque: {
    potenciaTotalKwp: number
    /** `YYYY-MM`. */
    inicioOperaciones: string
  }
}

export function nuevoProyectoInicial(hoy: Date): NuevoProyectoFormState {
  return {
    nombre: "",
    ubicacion: "",
    modelo: undefined,
    potenciaKwp: "",
    mesInicio: String(hoy.getMonth() + 1),
    anioInicio: String(hoy.getFullYear()),
    medidor: "",
    socios: "",
  }
}

export function validarNuevoProyecto(state: NuevoProyectoFormState, anioActual: number): NuevoProyectoErrores {
  const errores: NuevoProyectoErrores = {}

  if (!state.nombre.trim()) errores.nombre = "Por favor ingresa el nombre del parque"
  if (!state.ubicacion.trim()) errores.ubicacion = "Por favor ingresa la ubicación del parque"
  if (!state.modelo) errores.modelo = "Por favor selecciona el tipo de parque"
  if (state.modelo === "GDD" && !state.medidor?.trim()) errores.medidor = "Por favor ingresa el número de medidor"

  const potencia = parseNumeroEsAr(state.potenciaKwp)
  if (potencia === null) errores.potenciaKwp = "Ingresá la potencia instalada."
  else if (potencia === "invalido") errores.potenciaKwp = "Ingresá un número válido."
  else if (potencia <= 0) errores.potenciaKwp = "Debe ser mayor que 0."

  const mes = Number(state.mesInicio)
  const anio = Number(state.anioInicio)
  const anios = aniosDisponibles(anioActual)
  if (!Number.isInteger(mes) || mes < 1 || mes > 12 || !anios.includes(anio)) {
    errores.inicio = "Elegí el mes y el año de inicio."
  }

  return errores
}

/** Solo con estado válido (`validarNuevoProyecto` sin errores). */
export function nuevoProyectoAInput(state: NuevoProyectoFormState): CreateProyectoActionInput {
  const potencia = parseNumeroEsAr(state.potenciaKwp)
  return {
    proyecto: {
      nombre: state.nombre.trim(),
      modelo: state.modelo as ModeloNegocio,
      ubicacion: state.ubicacion.trim(),
    },
    parque: {
      potenciaTotalKwp: typeof potencia === "number" ? potencia : 0,
      inicioOperaciones: aInicioOperaciones(Number(state.mesInicio), Number(state.anioInicio)),
    },
  }
}
