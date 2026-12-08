import type { Parque } from "@/lib/api/types"
import type { ParkDetailsMetric } from "@/components/ui/park-details-card"
import { formatNumeroEsAr } from "@/lib/numero-es-ar"
import { MESES, desdeInicioOperaciones } from "@/lib/parque-edicion"
import { formatNullable } from "@/lib/utils"

function formatFechaPuestaEnMarcha(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString("es-AR", { month: "long", year: "numeric" })
}

/**
 * Métricas reales del Parque para ParkDetailsCard. "Potencia Acople" y
 * "Equipamiento" del mock original eran a nivel Dispositivo, sin equivalente
 * en Parque — se reemplazan por Dirección y Contacto (también reales).
 */
export function parqueToDetailsMetrics(
  parque: Parque
): readonly [ParkDetailsMetric, ParkDetailsMetric, ParkDetailsMetric, ParkDetailsMetric] {
  return [
    { label: "Capacidad Instalada", value: `${parque.potenciaTotalKwp} kWp` },
    { label: "Fecha de Inicio", value: formatFechaPuestaEnMarcha(parque.fechaPuestaEnMarcha) },
    { label: "Dirección", value: formatNullable(parque.direccion) },
    { label: "Contacto", value: formatNullable(parque.contactoNombre) },
  ] as const
}

/**
 * Datos del modal "Detalle" del parque (spec 018). El tipo (GDD/GDCV) va como badge en el título;
 * lo que no está cargado se muestra como «—».
 */
export function parqueToDetalleItems(parque: Parque): { label: string; value: string }[] {
  const inicio = parque.inicioOperaciones ?? parque.fechaPuestaEnMarcha.slice(0, 7)
  const { mes, anio } = desdeInicioOperaciones(inicio)
  const inicioTexto = mes >= 1 && mes <= 12 && Number.isFinite(anio) ? `${MESES[mes - 1]} ${anio}` : "—"
  const acople = parque.potenciaAcopleKw
  return [
    { label: "Inicio de operaciones", value: inicioTexto },
    { label: "Capacidad instalada", value: `${formatNumeroEsAr(parque.potenciaTotalKwp)} kWp` },
    { label: "Potencia de acople", value: acople == null ? "—" : `${formatNumeroEsAr(acople)} kWp` },
    { label: "Equipamiento", value: formatNullable(parque.equipamiento) },
    { label: "N° de medidor", value: formatNullable(parque.numeroMedidor) },
  ]
}
