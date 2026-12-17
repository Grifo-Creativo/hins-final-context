---
description: "Task list for 019-parque-equipamiento-diseno"
---

# Tasks: Tarjeta y detalle de equipamiento del parque según diseño

**Input**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [research.md](./research.md), [quickstart.md](./quickstart.md)

**Tests**: incluidos. La constitución (principio III) exige test antes del código en lógica de datos: escribirlo, verlo fallar, implementar.

**Rutas**: relativas a la raíz del repositorio.

## Phase 1: Setup

- [X] T001 Ejecutar `npm test` y `npm run lint` y anotar las fallas previas (línea base) en `specs/019-parque-equipamiento-diseno/tasks.md`, sección Notes

## Phase 2: Foundational

- [X] T002 En `lib/api/types.ts` agregar y exportar `interface EquipamientoDetalle` con los campos opcionales y nullables `fabricante`, `modelo`, `tecnologiaCelda`, `inversores`, `estructuraMontaje`, `garantiaPotencia` (string) y `potenciaNominalWp`, `cantidadModulos`, `sistemaDcV`, `ratioDcAc` (number); agregar `equipamientoDetalle?: EquipamientoDetalle | null` a `Parque` y a `UpdateParqueDto`

**Checkpoint**: tipos disponibles para las tres historias.

## Phase 3: User Story 1 - Datos clave en la tarjeta (P1) 🎯 MVP

**Goal**: la tarjeta GDD/GDCV muestra los 4 datos del diseño.

**Independent Test**: parque de 30000 kWp iniciado en junio 2025 muestra "Capacidad Instalada: 30.000 kWp", "Potencia Acople", "Equipamiento", "Inicio de operaciones: Junio 2025".

- [X] T003 [US1] En `tests/lib/park-details-metrics.test.ts` agregar `describe("parqueToDetailsMetrics")`: etiquetas y orden "Capacidad Instalada", "Potencia Acople", "Equipamiento", "Inicio de operaciones"; "1.250 kWp"; "Mayo 2026"; sin `inicioOperaciones` usa `fechaPuestaEnMarcha`; acople null → "—"; Equipamiento = "fabricante modelo" del `equipamientoDetalle`, solo el que exista, sin ninguno "—" aunque exista el texto `equipamiento`. Ejecutar y ver que falla
- [X] T004 [US1] En `lib/park-details-metrics.ts` reescribir `parqueToDetailsMetrics` según T003, reusando `formatNumeroEsAr`, `MESES`, `desdeInicioOperaciones` y `formatNullable`; extraer a una función local `textoInicioOperaciones(parque)` la lógica de inicio que hoy está en `parqueToDetalleItems` y usarla en ambas; borrar `formatFechaPuestaEnMarcha` y el comentario obsoleto sobre "Potencia Acople"/"Equipamiento"; no usar `formatNullable(parque.equipamiento)` para la métrica

**Checkpoint**: tarjeta correcta sin depender del backend. El truncado y el `title` de "Equipamiento" ya los aplica `components/ui/park-details-card.tsx`.

## Phase 4: User Story 2 - Detalle de equipamiento (P1)

**Goal**: botón "Detalle de equipamiento" y modal "{Parque} · Equipamiento" con 10 campos.

**Independent Test**: abrir el modal en GDD, GDCV y socio y comparar título, botón, campos y orden con [ui-contracts.md](./contracts/ui-contracts.md).

- [X] T005 [US2] En `tests/lib/park-details-metrics.test.ts` reemplazar el `describe("parqueToDetalleItems")` actual: 10 etiquetas en orden "Fabricante", "Modelo", "Potencia nominal", "Cantidad de módulos", "Tecnología celda", "Inversores", "Estructura de montaje", "Sistema DC", "Ratio DC/AC", "Garantía de potencia"; formatos "655 Wp", "1.496 u.", "1.500 V", ratio `1.2` → "1,20"; `equipamientoDetalle` ausente, null o parcial → "—" en lo que falte. Ejecutar y ver que falla
- [X] T006 [US2] En `lib/park-details-metrics.ts` reescribir `parqueToDetalleItems` para devolver los 10 items de T005 (ratio con `toFixed(2)` y coma decimal; el resto de números con `formatNumeroEsAr`)
- [X] T007 [P] [US2] En `components/ui/park-equipment-dialog.tsx` agregar la prop opcional `onEditar?: () => void`: si existe, botón "Editar" con `PencilIcon` después de "Cerrar"; agregar `valueClassName="break-words"` a `KpiSecondaryMetric`
- [X] T008 [P] [US2] En `components/ui/park-details-card.tsx` unificar los dos botones del pie en uno solo, `ServerCrashIcon` + "Detalle de equipamiento", que llama a `onDetalle` si existe y si no abre `ParkEquipmentDialog` (vista socio); no renderizarlo si no hay `onDetalle` ni `equipmentDetail`; quitar el import de `InfoIcon` y actualizar el comentario de `onDetalle`
- [X] T009 [US2] En `components/parque-edicion/ParqueTarjeta.tsx` reemplazar `ParqueDetalleDialog` por `ParkEquipmentDialog` con `detail={{ parkName: parque.nombreExterno ?? "Parque", metrics: parqueToDetalleItems(parque) }}` y `onEditar={puedeEditar ? () => setOverlay("editar") : undefined}`; eliminar `components/parque-edicion/ParqueDetalleDialog.tsx` (depende de T006, T007)

**Checkpoint**: tarjeta y modal iguales al diseño; sin datos cargados el modal muestra "—".

## Phase 5: User Story 3 - Cargar datos de equipamiento (P2)

**Goal**: editar los 10 campos; reemplazan al texto libre ([backend-contract.md](./contracts/backend-contract.md)).

**Independent Test**: cargar, guardar y borrar los 10 campos; guardar otros datos no los altera.

- [X] T010 [US3] En `tests/lib/parque-edicion.test.ts` agregar casos: `parqueAFormState` precarga los 10 campos como string (vacío si ausente/null; ratio `1.2` → "1,2"); `validarParqueForm` rechaza no numérico, 0 y negativo en `potenciaNominalWp`, `cantidadModulos`, `sistemaDcV`, `ratioDcAc`, módulos con decimales y textos de más de 200 caracteres, acepta todo vacío y trata un texto solo con espacios como vacío; quitar los casos existentes del campo `equipamiento`; `diffParqueForm` omite `equipamientoDetalle` sin cambios, envía el objeto completo (números como number, vacíos como null) si cambia uno, y `null` si quedan todos vacíos. Ejecutar y ver que falla
- [X] T011 [US3] En `lib/parque-edicion.ts` agregar a `ParqueFormState` y `ParqueFormErrores` (quitando `equipamiento` del estado, la validación y el diff) los 10 campos con los mismos nombres que `EquipamientoDetalle`, e implementar precarga, validación (`parseNumeroEsAr`, mensajes como los existentes) y diff según T010
- [X] T012 [US3] En `components/parque-edicion/EditarParqueSheet.tsx` reemplazar el campo de texto "Equipamiento" por una sección "Equipamiento" con los 10 campos (`CampoFormulario` + `Input`; `InputConUnidad` para los numéricos con sufijos `Wp`, `u.`, `V` y sin sufijo el ratio; errores visibles con el mismo criterio `mostrar()`)

**Checkpoint**: las tres historias completas.

## Phase 6: Polish

- [X] T013 [P] En `BACKEND_INTEGRATION.md` agregar una sección para `equipamientoDetalle` con un resumen y enlace a `specs/019-parque-equipamiento-diseno/contracts/backend-contract.md`
- [X] T014 [P] En `specs/018-parque-foto-detalle-alta/spec.md` anotar en User Story 2, FR-009 y FR-010 que fueron reemplazados por la spec 019
- [X] T015 [P] Actualizar `docs/openapi.json` copiando `docs/openapi.json` del repositorio `../backend` y revisar que el diff solo agregue `equipamientoDetalle` (si trae otros cambios, avisar)
- [X] T016 Ejecutar `npm test`, `npm run lint` y `npm run build`; comparar con la línea base de T001
- [ ] T017 Seguir los pasos manuales 1 a 8 de `specs/019-parque-equipamiento-diseno/quickstart.md` (requiere el backend reiniciado con la migración aplicada)

## Dependencies & Execution Order

- T001 → T002 → historias.
- US1 (T003–T004) y US2 (T005–T009) comparten `lib/park-details-metrics.ts` y su test: hacer US1 primero.
- US3 (T010–T012) solo depende de T002.
- Polish al final.

### Parallel Opportunities

- T007 y T008 (componentes distintos).
- US3 en paralelo con US1/US2.
- T013 y T014.

```text
Task: "T007 onEditar en components/ui/park-equipment-dialog.tsx"
Task: "T008 botón único en components/ui/park-details-card.tsx"
```

## Implementation Strategy

1. **MVP**: T001–T004 (tarjeta según diseño, con datos actuales).
2. US2: botón y modal.
3. US3: formulario.
4. Polish.

## Notes

- Commits solo si el usuario los pide.
- Línea base (T001): 514 tests OK; lint con 22 problemas previos (7 errores, 15 avisos). Tras implementar: 537 tests OK, lint igual, build OK.
- T017 pendiente: el backend en localhost:3000 debe reiniciarse.
