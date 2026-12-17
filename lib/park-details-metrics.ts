import type { Parque } from "@/lib/api/types"
import type { ParkDetailsMetric } from "@/components/ui/park-details-card"
import { formatNumeroEsAr } from "@/lib/numero-es-ar"
import { MESES, desdeInicioOperaciones } from "@/lib/parque-edicion"

function textoInicioOperaciones(parque: Parque): string {
  const inicio = parque.inicioOperaciones ?? parque.fechaPuestaEnMarcha.slice(0, 7)
  const { mes, anio } = desdeInicioOperaciones(inicio)
  return mes >= 1 && mes <= 12 && Number.isFinite(anio) ? `${MESES[mes - 1]} ${anio}` : "—"
}

function textoKwp(valor: number | null | undefined): string {
  return valor == null ? "—" : `${formatNumeroEsAr(valor)} kWp`
}

/** Fabricante y modelo (o el que exista). El texto libre `equipamiento` ya no se muestra. */
function textoEquipamiento(parque: Parque): string {
  const { fabricante, modelo } = parque.equipamientoDetalle ?? {}
  return [fabricante, modelo].map((v) => v?.trim()).filter(Boolean).join(" ") || "—"
}

/** Los cuatro datos de la tarjeta del parque según el diseño (spec 019). */
export function parqueToDetailsMetrics(
  parque: Parque
): readonly [ParkDetailsMetric, ParkDetailsMetric, ParkDetailsMetric, ParkDetailsMetric] {
  return [
    { label: "Capacidad Instalada", value: textoKwp(parque.potenciaTotalKwp) },
    { label: "Potencia Acople", value: textoKwp(parque.potenciaAcopleKw) },
    { label: "Equipamiento", value: textoEquipamiento(parque) },
    { label: "Inicio de operaciones", value: textoInicioOperaciones(parque) },
  ] as const
}

/** Los diez datos técnicos del modal "Equipamiento" (spec 019); lo no cargado es «—». */
export function parqueToDetalleItems(parque: Parque): { label: string; value: string }[] {
  const d = parque.equipamientoDetalle ?? {}
  const texto = (valor?: string | null) => valor?.trim() || "—"
  const numero = (valor: number | null | undefined, unidad: string) =>
    valor == null ? "—" : `${formatNumeroEsAr(valor)} ${unidad}`
  return [
    { label: "Fabricante", value: texto(d.fabricante) },
    { label: "Modelo", value: texto(d.modelo) },
    { label: "Potencia nominal", value: numero(d.potenciaNominalWp, "Wp") },
    { label: "Cantidad de módulos", value: numero(d.cantidadModulos, "u.") },
    { label: "Tecnología celda", value: texto(d.tecnologiaCelda) },
    { label: "Inversores", value: texto(d.inversores) },
    { label: "Estructura de montaje", value: texto(d.estructuraMontaje) },
    { label: "Sistema DC", value: numero(d.sistemaDcV, "V") },
    // Dos decimales fijos ("1,20"): formatNumeroEsAr recorta los ceros.
    { label: "Ratio DC/AC", value: d.ratioDcAc == null ? "—" : d.ratioDcAc.toFixed(2).replace(".", ",") },
    { label: "Garantía de potencia", value: texto(d.garantiaPotencia) },
  ]
}
