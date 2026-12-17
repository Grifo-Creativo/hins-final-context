import type { EquipamientoDetalle, Parque, UpdateParqueDto } from "@/lib/api/types"
import { formatNumeroEsAr, parseNumeroEsAr } from "@/lib/numero-es-ar"

/** Campos del detalle de equipamiento, en el orden del diseño (spec 019). */
export const CAMPOS_EQUIPAMIENTO = [
  { campo: "fabricante", label: "Fabricante" },
  { campo: "modelo", label: "Modelo" },
  { campo: "potenciaNominalWp", label: "Potencia nominal", numerico: true, sufijo: "Wp" },
  { campo: "cantidadModulos", label: "Cantidad de módulos", numerico: true, entero: true, sufijo: "u." },
  { campo: "tecnologiaCelda", label: "Tecnología celda" },
  { campo: "inversores", label: "Inversores" },
  { campo: "estructuraMontaje", label: "Estructura de montaje" },
  { campo: "sistemaDcV", label: "Sistema DC", numerico: true, sufijo: "V" },
  { campo: "ratioDcAc", label: "Ratio DC/AC", numerico: true },
  { campo: "garantiaPotencia", label: "Garantía de potencia" },
] as const satisfies readonly {
  campo: keyof EquipamientoDetalle
  label: string
  numerico?: boolean
  entero?: boolean
  sufijo?: string
}[]

type CampoEquipamiento = (typeof CAMPOS_EQUIPAMIENTO)[number]["campo"]

/** Valores tal como se tipean/seleccionan en el panel "Editar datos del parque". */
export interface ParqueFormState extends Record<CampoEquipamiento, string> {
  nombre: string
  /** Mes de inicio, "1".."12". */
  mesInicio: string
  /** Año de inicio, ej. "2024". */
  anioInicio: string
  capacidadKwp: string
  acopleKwp: string
}

export type ParqueFormErrores = Partial<
  Record<"nombre" | "inicio" | "capacidadKwp" | "acopleKwp" | CampoEquipamiento, string>
>

export const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const

/** Clase del `select` nativo de mes/año (panel de edición y alta de proyecto). */
export const SELECT_NATIVO_CLASS =
  "h-8 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"

const NOMBRE_MAX = 200
const TEXTO_EQUIPAMIENTO_MAX = 200

export function aInicioOperaciones(mes: number, anio: number): string {
  return `${anio}-${String(mes).padStart(2, "0")}`
}

export function desdeInicioOperaciones(inicio: string): { mes: number; anio: number } {
  const [anio, mes] = inicio.split("-").map(Number)
  return { mes, anio }
}

/** Años seleccionables para el inicio de operaciones (FR-007): 2000 … año actual + 5. */
export function aniosDisponibles(anioActual: number): number[] {
  const hasta = anioActual + 5
  return Array.from({ length: hasta - 2000 + 1 }, (_, i) => 2000 + i)
}

function detalleAFormState(detalle?: EquipamientoDetalle | null): Record<CampoEquipamiento, string> {
  return Object.fromEntries(
    CAMPOS_EQUIPAMIENTO.map(({ campo }) => {
      const valor = detalle?.[campo]
      return [campo, typeof valor === "number" ? formatNumeroEsAr(valor) : (valor ?? "")]
    })
  ) as Record<CampoEquipamiento, string>
}

export function parqueAFormState(parque: Parque): ParqueFormState {
  const inicio = parque.inicioOperaciones ?? parque.fechaPuestaEnMarcha.slice(0, 7)
  const { mes, anio } = desdeInicioOperaciones(inicio)
  return {
    nombre: parque.nombreExterno ?? "",
    mesInicio: String(mes),
    anioInicio: String(anio),
    capacidadKwp: formatNumeroEsAr(parque.potenciaTotalKwp),
    acopleKwp: formatNumeroEsAr(parque.potenciaAcopleKw ?? null),
    ...detalleAFormState(parque.equipamientoDetalle),
  }
}

export function validarParqueForm(state: ParqueFormState): ParqueFormErrores {
  const errores: ParqueFormErrores = {}

  const nombre = state.nombre.trim()
  if (nombre === "") errores.nombre = "Ingresá el nombre del parque."
  else if (nombre.length > NOMBRE_MAX) errores.nombre = `Máximo ${NOMBRE_MAX} caracteres.`

  const mes = Number(state.mesInicio)
  const anio = Number(state.anioInicio)
  if (!Number.isInteger(mes) || mes < 1 || mes > 12 || !Number.isInteger(anio) || anio < 2000) {
    errores.inicio = "Elegí el mes y el año de inicio."
  }

  const capacidad = parseNumeroEsAr(state.capacidadKwp)
  if (capacidad === null) errores.capacidadKwp = "Ingresá la capacidad instalada."
  else if (capacidad === "invalido") errores.capacidadKwp = "Ingresá un número válido."
  else if (capacidad <= 0) errores.capacidadKwp = "Debe ser mayor que 0."

  const acople = parseNumeroEsAr(state.acopleKwp)
  if (acople === "invalido") errores.acopleKwp = "Ingresá un número válido."
  else if (acople !== null && acople < 0) errores.acopleKwp = "No puede ser negativa."

  for (const config of CAMPOS_EQUIPAMIENTO) {
    const texto = state[config.campo].trim()
    if (!("numerico" in config)) {
      if (texto.length > TEXTO_EQUIPAMIENTO_MAX) {
        errores[config.campo] = `Máximo ${TEXTO_EQUIPAMIENTO_MAX} caracteres.`
      }
      continue
    }
    const numero = parseNumeroEsAr(texto)
    if (numero === "invalido") errores[config.campo] = "Ingresá un número válido."
    else if (numero !== null && numero <= 0) errores[config.campo] = "Debe ser mayor que 0."
    else if (numero !== null && "entero" in config && !Number.isInteger(numero)) {
      errores[config.campo] = "Debe ser un número entero."
    }
  }

  return errores
}

/** El backend reemplaza el detalle completo: se envían los diez campos, o `null` si no queda ninguno. */
function formStateADetalle(state: ParqueFormState): EquipamientoDetalle | null {
  const entradas = CAMPOS_EQUIPAMIENTO.map((config) => {
    const texto = state[config.campo].trim()
    if (!("numerico" in config)) return [config.campo, texto || null] as const
    const numero = parseNumeroEsAr(texto)
    return [config.campo, typeof numero === "number" ? numero : null] as const
  })
  return entradas.every(([, valor]) => valor === null) ? null : Object.fromEntries(entradas)
}

/** Solo los campos modificados (FR-008). Vaciar un opcional que tenía valor → `null`. */
export function diffParqueForm(inicial: ParqueFormState, actual: ParqueFormState): UpdateParqueDto {
  const dto: UpdateParqueDto = {}

  const nombre = actual.nombre.trim()
  if (nombre !== inicial.nombre.trim()) dto.nombreExterno = nombre

  if (actual.mesInicio !== inicial.mesInicio || actual.anioInicio !== inicial.anioInicio) {
    dto.inicioOperaciones = aInicioOperaciones(Number(actual.mesInicio), Number(actual.anioInicio))
  }

  const capInicial = parseNumeroEsAr(inicial.capacidadKwp)
  const capActual = parseNumeroEsAr(actual.capacidadKwp)
  if (typeof capActual === "number" && capActual !== capInicial) dto.potenciaTotalKwp = capActual

  const acopleInicial = parseNumeroEsAr(inicial.acopleKwp)
  const acopleActual = parseNumeroEsAr(actual.acopleKwp)
  if (acopleActual !== "invalido" && acopleActual !== acopleInicial) dto.potenciaAcopleKw = acopleActual

  const cambioDetalle = CAMPOS_EQUIPAMIENTO.some(({ campo }) => actual[campo].trim() !== inicial[campo].trim())
  if (cambioDetalle) dto.equipamientoDetalle = formStateADetalle(actual)

  return dto
}
