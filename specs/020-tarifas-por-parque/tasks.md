# Tasks: Tarifas por parque y horarios precargados

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: obligatorios para API, actions y lógica (constitución, principio III). Se escriben antes y deben fallar primero. Vitest corre en entorno `node`: los componentes no llevan tests y se validan con [quickstart.md](quickstart.md).

## Phase 1: Setup

- [ ] T001 Actualizar `docs/openapi.json` desde `../backend/docs/openapi.json`. El archivo tiene cambios sin confirmar de la feature 019: comparar antes, y si hay algo que solo existe en la copia del frontend, conservarlo.

## Phase 2: Foundational

- [ ] T002 En `lib/api/types.ts` agregar `parqueId: string` a `Tarifa` y los tipos `BandaHoraria { tipo: TipoFranja; horaInicio: string; horaFin: string }` y `BandasHorarias { fecha: string; origen: "ESQUEMA" | "HABITUAL"; esquemaId: string | null; bandas: BandaHoraria[] }`.

**Checkpoint**: tipos listos; US1, US2 y US3 pueden empezar.

## Phase 3: User Story 1 - Tarifas de cada parque (P1) 🎯 MVP

**Goal**: el catálogo se administra en la página de tarifas del parque y desaparece la pantalla general.

**Independent Test**: escenarios 1, 6, 7, 8, 9 y 10 de `quickstart.md`.

### Tests

- [ ] T003 [P] [US1] Reescribir `tests/lib/api/tarifas.test.ts` con las firmas `listTarifas(parqueId, params)`, `createTarifa(parqueId, dto)`, `updateTarifa(parqueId, id, dto)`, `deleteTarifa(parqueId, id)` sobre `/parques/{parqueId}/tarifas`.
- [ ] T004 [P] [US1] Crear `tests/app/tarifas-actions.test.ts` para `components/tarifas/tarifa-actions.ts`: `createTarifaAction(parqueId, dto)`, `updateTarifaAction(parqueId, id, dto)`, `deleteTarifaAction(parqueId, id)`; revalidan `/gdd/tarifas`, `/gdc/tarifas`, `/gdcv/tarifas`; crear con respuesta `null` devuelve "No se encontró el parque."; actualizar con `null` devuelve "No se encontró la tarifa en este parque.". Quitar los casos de tarifa de `tests/app/actions/crud-entity-actions.test.ts` (mock, imports y tests).
- [ ] T005 [P] [US1] En `tests/app/esquemas-actions.test.ts`: `createEsquemaAction` con `createEsquema` devolviendo `null` responde "No se pudo crear el esquema: la tarifa elegida o el destino no existen en este parque.".
- [ ] T006 [P] [US1] En `tests/lib/admin-nav.test.ts`: el menú principal de admin es `["/main", "/main/tipos-cambio"]`. En `tests/lib/esquema-franjas.test.ts`: con catálogo vacío el mensaje es "Este parque no tiene tarifas: crea una antes de definir un esquema.". En `tests/lib/crud-action.test.ts` cambiar la ruta de ejemplo `/main/tarifas` por `/gdd/tarifas`.

### Implementation

- [ ] T007 [US1] En `lib/api/tarifas.ts` recibir `parqueId` como primer argumento en las cuatro funciones y usar `/parques/${parqueId}/tarifas`.
- [ ] T008 [P] [US1] En `lib/api/esquema-catalogo.ts` cambiar a `listNombresTarifa(parqueId)` sobre la misma ruta.
- [ ] T009 [US1] Pasar `parqueId` a `listNombresTarifa` en `components/esquemas/EsquemaTarifarioView.tsx` y en `app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts`.
- [ ] T010 [US1] Crear `components/tarifas/tarifa-actions.ts` (`"use server"`, usa `runCrudAction`; `parqueId` primer argumento) según T004.
- [ ] T011 [US1] En `components/tarifas/tarifaConfig.tsx` exportar la fábrica `tarifaConfig(parqueId)` cuyas `actions` llaman a las de T010 con ese `parqueId`; ajustar `IMPACT_WARNING` a "los esquemas tarifarios del parque y de sus socios".
- [ ] T012 [P] [US1] Agregar prop opcional `readOnly` a `components/admin/EntityCrudView.tsx` (sin botón crear) y a `components/admin/PaginatedTable.tsx` (sin columna "Acciones", `colSpan` ajustado), y prop opcional `emptyMessage` a `EntityCrudView` que reemplace el texto por defecto. Sin las props, el comportamiento no cambia (lo usan tipos de cambio y costos).
- [ ] T013 [US1] En `components/tarifas/TarifasView.tsx` recibir `parqueId` y `canWrite`; usar `useMemo(() => tarifaConfig(parqueId), [parqueId])`, pasar `readOnly={!canWrite}` y, si `!canWrite`, `emptyMessage="Este parque aún no tiene tarifas."`. El título de la config pasa a "Tarifas".
- [ ] T014 [US1] En `components/esquemas/EsquemaTarifarioView.tsx`: cargar el catálogo con `loadList((p) => listTarifas(parqueId, { page: p }), parsePage(page))`; renderizar `TarifasView` arriba del panel con `key={parqueId}`; dar `key={parqueId}` a `EsquemaParquePanel`; el historial de esquemas usa el search param `esquemasPage` en vez de `page`.
- [ ] T015 [US1] En `components/esquemas/EsquemaParquePanel.tsx` paginar con `esquemasPage` (también borrarlo al cambiar `fecha`).
- [ ] T016 [US1] En `components/esquemas/esquema-actions.ts`, dentro de `createEsquemaAction`, si `createEsquema` devuelve `null` lanzar el error de T005.
- [ ] T017 [US1] En `lib/esquema-franjas.ts` actualizar el mensaje de catálogo vacío y el de tarifa ausente a `La tarifa "X" no está en las tarifas de este parque.`.
- [ ] T018 [US1] En el diálogo de socio, mantener el catálogo al día: comprobar que `components/gdcv/SocioTarifasDialog.tsx` usa la respuesta de la ruta de T009 y no requiere otro cambio.
- [ ] T019 [US1] Quitar el ítem "Tarifas" de `buildMainNav` en `lib/admin-nav.ts` (actualizar su comentario y el import `TagIcon` solo si queda sin uso) y borrar `app/main/tarifas/`.

**Checkpoint**: `npm test` verde; catálogo por parque operativo.

## Phase 4: User Story 2 - Horarios precargados (P1)

**Goal**: al crear un esquema, las tres franjas ya traen inicio y fin.

**Independent Test**: escenarios 2 a 5 de `quickstart.md`.

### Tests

- [ ] T020 [P] [US2] En `tests/lib/api/esquemas-tarifarios.test.ts`: `getBandasHorarias(parqueId, fecha)` llama a `/parques/{parqueId}/bandas-horarias?fecha=...` y devuelve `null` ante `null`.
- [ ] T021 [P] [US2] En `tests/lib/esquema-franjas.test.ts`: `aplicarHorarios(franjas, bandas)` escribe solo `horaInicio`/`horaFin` por `tipo`, conserva tarifa y valores, no muta la entrada y acepta VALLE 23:00–05:00 sin error de cobertura.
- [ ] T022 [P] [US2] En `tests/app/esquemas-actions.test.ts`: `getBandasAction(parqueId, fecha)` devuelve `{ bandas }`; ante `null` o error devuelve `{ error: "No se pudieron obtener los horarios del parque. Complétalos a mano." }`; `UnauthorizedError` redirige a `/login`; no revalida rutas.

### Implementation

- [ ] T023 [US2] Agregar `getBandasHorarias(parqueId, fecha?)` en `lib/api/esquemas-tarifarios.ts`.
- [ ] T024 [US2] Agregar `aplicarHorarios(franjas: Record<TipoFranja, FranjaFormValues>, horarios: readonly BandaHoraria[])` en `lib/esquema-franjas.ts`.
- [ ] T025 [US2] Agregar `getBandasAction` en `components/esquemas/esquema-actions.ts` (no usa `runCrudAction`).
- [ ] T026 [US2] En `components/esquemas/EsquemaEditorDialog.tsx`, solo al crear: nueva prop `horariosFijos?: BandaHoraria[]`. Si viene, precargarlos en el estado inicial y no llamar a la action. Si no, pedir `getBandasAction(destino.parqueId, form.vigenteDesde || undefined)` al abrir y al cambiar la fecha a una válida; descartar respuestas viejas (bandera de cancelación en el efecto); no aplicar si `horasTocadas` (ref que se activa al editar un horario o usar "Partir de la tarifa efectiva"); deshabilitar "Crear" mientras carga; mostrar el aviso de error con `role="status"`. Para no violar la regla de lint de `setState` síncrono en efectos, iniciar `cargando` en `true` y volver a activarlo en el `onChange` de la fecha. Cambiar el texto de ayuda a: "Los horarios (inicio inclusivo, fin exclusivo, hora de Argentina) vienen precargados y deben cubrir las 24 horas."
- [ ] T027 [US2] En `components/esquemas/EsquemaPanel.tsx` pasar `horariosFijos` al editor cuando `destino.tipo === "SOCIO"` y `efectivas?.esquema.destino.tipo === "SOCIO"`, mapeando `efectivas.franjas` a `{ tipo, horaInicio, horaFin }`. Dar al diálogo una `key` que incluya `destino.parqueId` y el socio.

**Checkpoint**: formulario nuevo con horarios sin escribir nada.

## Phase 5: User Story 3 - Términos sin herencia general (P2)

**Goal**: nada sugiere un nivel general; rótulos según [contracts/ui.md](contracts/ui.md).

**Independent Test**: recorrer sección, editor y vista efectiva; no aparece "Catálogo" ni "Propio/Propia" en valores de franja. Se conservan "Heredado del parque" y "Esquema propio del socio".

- [ ] T028 [US3] Crear `tests/lib/admin-options.test.ts`: `ORIGEN_LABEL` es `{ PROPIO: "Ajustado en franja", CATALOGO: "Tarifa" }`.
- [ ] T029 [US3] Cambiar `ORIGEN_LABEL` en `lib/admin-options.ts`.
- [ ] T030 [P] [US3] En `components/esquemas/FranjaFields.tsx` rotular "Energía", "Inyección", "Unidad" con placeholder "Según tarifa". El selector sigue como `Tarifa {franja}`.
- [ ] T031 [US3] En `components/esquemas/EsquemaEditorDialog.tsx` agregar al texto de ayuda: "Si dejas un valor vacío, se usa el de la tarifa." y quitar toda mención a "catálogo" y "propios".

## Phase 6: Polish

- [ ] T032 Buscar en `app/`, `components/` y `lib/` restos de `"/tarifas"` global, `main/tarifas` y textos con "catálogo" visibles al usuario; corregirlos.
- [ ] T033 Ejecutar los scripts de `package.json`: `npm test && npm run lint && npm run build`.
- [ ] T034 Validar `quickstart.md` contra el backend con spec 027 desplegado (hoy el servicio en `localhost:3000` no expone las rutas nuevas).

## Dependencies & Execution Order

- T001 y T002 primero.
- US1 y US2 no dependen entre sí en funcionalidad, pero comparten `esquema-actions.ts`, `esquema-franjas.ts` y sus tests: hacerlas en secuencia.
- US3 toca `EsquemaEditorDialog.tsx`: T031 después de T026.
- Dentro de US1: T007 → T009, T010 → T011 → T013 (requiere T012) → T014 → T015.
- Dentro de US2: T023 → T025; T024 y T025 → T026 → T027.

## Parallel Examples

- US1: T003, T004, T005, T006 juntos; T008 y T012 junto a T007.
- US2: T020 a T022 son archivos de test distintos y pueden ir juntos.
- US3: T030 junto a T029.

## Implementation Strategy

1. MVP: Setup, Foundational y US1. Restaura la administración de tarifas, que con el backend nuevo deja de funcionar sin este cambio.
2. US2.
3. US3 y Polish.

La interfaz y el backend deben publicarse juntos: con backend nuevo y frontend viejo, `/tarifas` responde 404.
