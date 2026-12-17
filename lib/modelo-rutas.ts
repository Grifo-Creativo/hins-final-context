// lib/modelo-rutas.ts — rutas de un parque según su modelo de negocio (spec 023)
import type { ModeloNegocio } from "@/lib/api/types"

export type PestanaParque = "performance" | "roi"

export const baseModelo = (modelo: ModeloNegocio): string => `/${modelo.toLowerCase()}`

export const rutaModelo = (modelo: ModeloNegocio, pestana: PestanaParque): string => `${baseModelo(modelo)}/${pestana}`
