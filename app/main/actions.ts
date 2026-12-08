"use server"

import { revalidatePath } from "next/cache"
import { createProyecto } from "@/lib/api/proyectos"
import { createParque, updateParque } from "@/lib/api/parques"
import type { Proyecto, Parque } from "@/lib/api/types"
import type { CreateProyectoActionInput } from "@/lib/nuevo-proyecto"

export interface CreateProyectoActionResult {
  proyecto?: Proyecto
  error?: string
  parque?: Parque
  parqueError?: string
}

export async function createProyectoAction({
  proyecto: dto,
  parque: datosParque,
}: CreateProyectoActionInput): Promise<CreateProyectoActionResult> {
  let proyecto: Proyecto
  try {
    const created = await createProyecto(dto)
    if (!created) {
      return { error: "El backend no devolvió el proyecto creado" }
    }
    proyecto = created
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error al crear el proyecto" }
  }
  revalidatePath("/main")

  try {
    const parque = await createParque({
      proyectoId: proyecto.id,
      potenciaTotalKwp: datosParque.potenciaTotalKwp,
      fechaPuestaEnMarcha: `${datosParque.inicioOperaciones}-01`,
    })
    if (!parque) {
      return { proyecto, parqueError: "El backend no devolvió el parque creado" }
    }
    // `fechaPuestaEnMarcha` está deprecado para escritura (spec 016): si el backend no lo reflejó en
    // `inicioOperaciones`, se fija explícitamente.
    if (parque.inicioOperaciones === datosParque.inicioOperaciones) {
      return { proyecto, parque }
    }
    try {
      const actualizado = await updateParque(parque.id, { inicioOperaciones: datosParque.inicioOperaciones })
      return { proyecto, parque: actualizado ?? parque }
    } catch (error) {
      const motivo = error instanceof Error ? error.message : "error desconocido"
      return {
        proyecto,
        parqueError: `El proyecto se creó, pero no se pudo guardar el inicio de operaciones: ${motivo}`,
      }
    }
  } catch (error) {
    return { proyecto, parqueError: error instanceof Error ? error.message : "Error al crear el parque" }
  }
}
