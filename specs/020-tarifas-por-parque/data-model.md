# Data Model

## Tarifa (cambia)
`id`, **`parqueId`** (nuevo), `nombre`, `valorEnergia`, `valorInyeccion`, `unidad`, `vigenteDesde`, `vigenteHasta`, `estado` (HISTORICA | VIGENTE | FUTURA).
- Única por `(parqueId, nombre, vigenteDesde)`.
- HISTORICA: sin editar ni borrar. `vigenteDesde` editable solo en FUTURA.
- Validación de formulario: sin cambios (`validateTarifa`).

## BandasHorarias (nueva, solo lectura)
`fecha`, `origen` (ESQUEMA | HABITUAL), `esquemaId` (string | null), `bandas`: tres `{ tipo, horaInicio, horaFin }` en orden RESTO, PICO, VALLE. Una banda puede cruzar medianoche.

## Estado del formulario de esquema (cambia)
- `horasTocadas: boolean`: pasa a true al editar un horario o usar "Partir de la tarifa efectiva"; bloquea la precarga.
- `cargandoBandas: boolean`, `avisoBandas: string | null`.
- La precarga escribe solo `horaInicio` y `horaFin`; conserva tarifa y valores.
- En modo edición no hay precarga.

## Sin cambios
`Esquema`, `Franja`, `FranjaEfectiva` y sus DTO. `OrigenValor` mantiene `PROPIO | CATALOGO`; cambian solo sus etiquetas.
