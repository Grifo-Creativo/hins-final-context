# Tasks: Esquemas tarifarios históricos y retroactivos

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: obligatorios para lógica, actions y rutas (constitución, principio III). Se escriben antes y deben fallar primero. Vitest corre en entorno `node`: los componentes no llevan tests y se validan con [quickstart.md](quickstart.md).

## Phase 1: Setup

- [X] T001 Comparar `docs/openapi.json` con `../backend/docs/openapi.json` (spec 028) y actualizar la copia si difieren.

## Phase 2: Foundational

Sin tareas: no hay infraestructura nueva.

## Phase 3: User Story 1 - Corregir o eliminar cualquier esquema (P1) 🎯 MVP

**Goal**: editar y eliminar cualquier esquema, con fecha editable y avisos de recálculo.

**Independent Test**: escenarios 1, 2, 3, 5, 6, 8 y 9 de `quickstart.md`.

### Tests

- [X] T002 [US1] En `tests/lib/esquema-franjas.test.ts`: (a) `toUpdateDto` envía `vigenteDesde` solo si difiere del original, con cualquier estado (reemplaza el test "solo si el esquema es FUTURO"); (b) `afectaIngresos(fechaNueva, hoy, fechaOriginal?)` es verdadero si alguna es una fecha `YYYY-MM-DD` menor o igual que `hoy`, falso con fecha vacía o ambas futuras; (c) `avisoBorrado({ esSocio, tieneAnterior })` devuelve los tres textos de `data-model.md`; (d) `tieneEsquemaAnterior(page, limit, total, index)` para historial de más reciente a más antiguo: falso solo en el último registro de la última página; (e) `franjasToForm` convierte `unidad` "ars/kwh" en "ARS/kWh" y cualquier otra, como "USD/kWh", en "".
- [X] T003 [P] [US1] En `tests/app/esquemas-actions.test.ts`: `updateEsquemaAction` con `updateEsquema` devolviendo `null` responde "No se pudo guardar el esquema: la tarifa elegida o el esquema ya no existen en este parque.".
- [X] T004 [P] [US1] Crear `tests/app/api/socio-tarifas-route.test.ts` para `app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts`: mockear `@/lib/api/usuarios`, `@/lib/api/esquemas-tarifarios` y `@/lib/api/esquema-catalogo`; con `?page=2`, primera respuesta `items: []`, `total: 20`, `limit: 20`, la ruta vuelve a pedir la página 1 y la devuelve en `historial`.

### Implementation

- [X] T005 [US1] En `lib/esquema-franjas.ts` implementar T002: `toUpdateDto`, `afectaIngresos`, `avisoBorrado`, `tieneEsquemaAnterior` y la normalización de unidad en `franjasToForm`.
- [X] T006 [US1] En `components/esquemas/esquema-actions.ts`, `updateEsquemaAction` lanza el error de T003 ante `null`, dentro de `runCrudAction`.
- [X] T007 [P] [US1] En `app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts`, si `items` está vacío, `total > 0` y `clampPage(page, total, limit)` difiere de la página pedida, volver a llamar a `listEsquemas` con esa página.
- [X] T008 [P] [US1] En `components/esquemas/FranjaFields.tsx` reemplazar el `TextField` "Unidad" por `SelectField` con `label="Unidad"`, `placeholder="Según tarifa"` y única opción `{ value: "ARS/kWh", label: "ARS/kWh" }`.
- [X] T009 [US1] En `components/esquemas/EsquemaEditorDialog.tsx`: eliminar `fechaLocked` (la fecha queda siempre habilitada) y, sobre el `DialogFooter`, mostrar con `role="status"` "Al guardar se recalcularán los ingresos de los días afectados." cuando `afectaIngresos(form.vigenteDesde, getArgentinaTodayIso(), esquema?.vigenteDesde)`.
- [X] T010 [US1] En `components/esquemas/EsquemaPanel.tsx`: quitar la condición `e.estado !== "HISTORICA"` de las acciones; guardar en el estado de borrado el esquema y `tieneEsquemaAnterior(historial.page, historial.limit, historial.total, index)`; usar `avisoBorrado` como `warning` de `ConfirmDeleteDialog`.

**Checkpoint**: `npm test` verde; históricos editables.

## Phase 4: User Story 2 - Crear esquemas con fecha pasada (P1)

**Goal**: cargar esquemas retroactivos, con horarios de esa fecha y aviso.

**Independent Test**: escenario 4 de `quickstart.md`.

La creación ya admite cualquier fecha, precarga las bandas al cambiarla (feature 020) y muestra el aviso de T009. Solo queda verificarlo.

- [X] T011 [US2] Verificar en `components/esquemas/EsquemaEditorDialog.tsx` que al crear no hay `min` en la fecha ni validación en `lib/esquema-franjas.ts` que rechace fechas pasadas, y que una respuesta 409 conserva el formulario; agregar en `tests/lib/esquema-franjas.test.ts` un caso de `validateFranjas` con fecha pasada que devuelve `null`.

## Phase 5: User Story 3 - Aviso de ingresos en actualización (P2)

**Goal**: avisar en rendimiento y ROI mientras haya un recálculo pendiente.

**Independent Test**: escenario 7 de `quickstart.md`.

- [X] T012 [US3] En `tests/lib/ingresos-kpis.test.ts`: `hayRecalculoPendiente(cobertura)` es verdadero solo con `recalculoPendiente: true`; falso con `false`, sin el campo, `null` o `undefined`.
- [X] T013 [US3] Agregar `recalculoPendiente?: boolean` a `CoberturaIngresos` en `lib/api/types.ts` y `hayRecalculoPendiente` en `lib/ingresos-kpis.ts`.
- [X] T014 [US3] Crear `components/ingresos/RecalculoPendienteAlert.tsx` con props `cobertura` y `className`, sobre `Alert variant="warning"`: título "Ingresos en actualización", texto "Las cifras se están recalculando. Vuelve a cargar en unos minutos."; devuelve `null` si no hay pendiente.
- [X] T015 [P] [US3] Renderizarlo junto a `IngresosIncompletosAlert` en `components/gdd/ParkPerformanceView.tsx` (con `cobertura`) y en `components/gdcv/GdcvPerformanceView.tsx` (con `ingresosCobertura`).
- [X] T016 [P] [US3] En `app/gdd/roi/page.tsx` y `app/gdcv/roi/page.tsx` pedir en paralelo con el ROI `cargarBloqueIngresos(() => getIngresosKpis(context.parque.id, { alcance: "PARQUE" }))` y renderizar `RecalculoPendienteAlert` entre el encabezado y la vista, con la cobertura solo si el bloque está `ok`.

## Phase 6: Polish

- [X] T017 Ejecutar los scripts de `package.json`: `npm test && npm run lint && npm run build`; el lint no debe sumar hallazgos a los existentes.
- [ ] T018 Validar `quickstart.md` contra el backend con specs 027 y 028 desplegadas.

## Dependencies & Execution Order

- US1: T002 → T005; T003 → T006; T004 → T007; T005 → T009, T010.
- US2 depende de T009.
- US3 es independiente: T012 → T013 → T014 → T015, T016.

## Parallel Examples

- US1: T003 y T004 en paralelo con T002; T007 y T008 en paralelo con T005.
- US3: T015 y T016.

## Implementation Strategy

MVP: US1 (con US2, que casi no agrega trabajo). Después US3. Publicar junto con el backend de la spec 028: sin él, editar un histórico devuelve el rechazo del sistema.
