# Tasks: Copiar valores de la tarifa en la franja

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/ui-editor-franja.md](./contracts/ui-editor-franja.md)

Tests primero en lógica pura y route handler (constitución III). Sin tests de componentes.

## Phase 1: Setup

- [ ] T001 Ejecutar `npm test` y `npx tsc --noEmit` como línea base; confirmar que los cambios de la spec 021 están en un commit (si no, avisar al usuario antes de seguir)

## Phase 2: Foundational (catálogo con valores)

- [ ] T002 Test que falle para `nombresTarifa(tarifas)` (únicos, orden `es`) y `tarifaVigente(tarifas, nombre, fecha)` (mayor `vigenteDesde` ≤ fecha; `undefined` si ninguna) en tests/lib/esquema-franjas.test.ts
- [ ] T003 Implementar `nombresTarifa` y `tarifaVigente` en lib/esquema-franjas.ts
- [ ] T004 Actualizar el mock a `listTarifasCatalogo` en tests/app/api/socio-tarifas-route.test.ts
- [ ] T005 Reemplazar `listNombresTarifa` por `listTarifasCatalogo(parqueId): Promise<Tarifa[]>` (todas las versiones, misma paginación) en lib/api/esquema-catalogo.ts
- [ ] T006 Propagar `catalogo: Tarifa[]` en app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts, components/esquemas/EsquemaTarifarioView.tsx, components/gdcv/SocioTarifasDialog.tsx y components/esquemas/EsquemaPanel.tsx; en components/esquemas/EsquemaEditorDialog.tsx recibir `Tarifa[]` y derivar los nombres con `nombresTarifa` para FranjaFields y `validateFranjas`

**Checkpoint**: `tsc` limpio; el editor se comporta igual que antes.

## Phase 3: User Story 1 - Ver los valores al elegir la tarifa (P1) MVP

**Goal**: elegir tarifa carga energía, inyección y unidad.

**Independent Test**: elegir tarifa en una franja y comparar con el catálogo; guardar y reabrir muestra lo mismo.

- [ ] T007 [US1] Test que falle para `copiarTarifa(franja, tarifas, fecha, editados)`: copia los tres campos no editados; `0` → `"0"`; unidad distinta de `ARS/kWh` → `""`; sin versión vigente → `""`; no toca tarifa ni horarios; en tests/lib/esquema-franjas.test.ts
- [ ] T008 [US1] Implementar `copiarTarifa` en lib/esquema-franjas.ts
- [ ] T009 [US1] En components/esquemas/EsquemaEditorDialog.tsx: al cambiar `tarifaNombre`, marcar la franja como copiada, reiniciar sus editados y aplicar `copiarTarifa` con la fecha válida del formulario o, si falta, `getArgentinaTodayIso()`
- [ ] T010 [US1] Al cambiar "vigente desde", recopiar solo las franjas marcadas como copiadas en components/esquemas/EsquemaEditorDialog.tsx (un esquema abierto sin elegir tarifa no se toca)

**Checkpoint**: MVP funcional.

## Phase 4: User Story 2 - Ajustar los valores copiados (P2)

**Goal**: lo editado a mano se conserva y se guarda.

**Independent Test**: ajustar energía, cambiar fecha, guardar y reabrir: el ajuste sigue.

- [ ] T011 [US2] Tests en tests/lib/esquema-franjas.test.ts: `copiarTarifa` respeta campos editados (incluido vaciado a mano); `franjasDesdeEfectiva(precarga, tarifas, fecha)` copia catálogo y encima los valores de origen `PROPIO`
- [ ] T012 [US2] Implementar `franjasDesdeEfectiva` en lib/esquema-franjas.ts
- [ ] T013 [US2] En components/esquemas/EsquemaEditorDialog.tsx: registrar como editado cada cambio manual de `valorEnergia`, `valorInyeccion` y `unidad`; "Partir de la tarifa efectiva" usa `franjasDesdeEfectiva`, marca las franjas como copiadas y como editados los valores propios
- [ ] T014 [US2] Cambiar el texto de ayuda en components/esquemas/EsquemaEditorDialog.tsx a: "Al elegir una tarifa se copian sus valores; puedes ajustarlos. Si dejas uno vacío, se usa el de la tarifa." (conservando la frase de horarios)

## Phase 5: Polish

- [ ] T015 `npm test`, `npx tsc --noEmit`, `npm run lint` (sin hallazgos nuevos), `npm run build`
- [ ] T016 Validación manual de specs/022-copiar-valores-tarifa/quickstart.md (parque y socio; requiere sesión admin)

## Dependencies

Setup → Foundational → US1 → US2 → Polish. US2 depende de US1. Sin tareas paralelas útiles: casi todo cae en dos archivos.

## Implementation Strategy

MVP = fases 1-3. US2 completa la conservación de ajustes; no publicar US1 sola, porque cambiar la fecha no tiene aún cómo proteger ediciones manuales.
