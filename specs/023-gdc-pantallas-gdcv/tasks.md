# Tasks: Pantallas de GDC iguales a GDCV

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [contracts/ui-gdc.md](./contracts/ui-gdc.md)

Tests primero en lógica pura (constitución III); sin tests de componentes.

## Phase 1: Setup

- [X] T001 Ejecutar `npm test` y `npx tsc --noEmit` como línea base y `npx eslint -f json .` guardando el resultado para comparar lint al final

## Phase 2: Foundational (modelo y rutas)

- [X] T002 Test que falle para `baseModelo(modelo)` (`/gdd`, `/gdc`, `/gdcv`) y `rutaModelo(modelo, "performance" | "roi")` en tests/lib/modelo-rutas.test.ts
- [X] T003 Crear lib/modelo-rutas.ts con `baseModelo` y `rutaModelo` usando `ModeloNegocio` de lib/api/types.ts
- [X] T004 [P] Ampliar `modelo: "GDD" | "GDCV"` a `ModeloNegocio` en components/parque-edicion/ParqueTarjeta.tsx, ParqueAccionesMenu.tsx, EditarParqueSheet.tsx, EditarRoiSheet.tsx (dos tipos) y FotoParqueField.tsx

**Checkpoint**: `tsc` limpio; GDD y GDCV sin cambios.

## Phase 3: User Story 1 - Performance completa de un parque GDC (P1) MVP

**Goal**: `/gdc/performance` muestra ficha, energía, ingresos y socios con insignia GDC.

**Independent Test**: abrir `/gdc/performance?proyectoId=…` y comparar con GDCV.

- [X] T005 [US1] Mover el cuerpo de app/gdcv/performance/page.tsx (carga de datos, permisos y render) a components/gdcv/GdcvPerformancePage.tsx, un Server Component con props `searchParams` y `modelo`
- [X] T006 [US1] Dejar app/gdcv/performance/page.tsx como página fina que renderiza `GdcvPerformancePage` con `modelo="GDCV"`
- [X] T007 [US1] Reemplazar el marcador de posición de app/gdc/performance/page.tsx por `GdcvPerformancePage` con `modelo="GDC"`
- [X] T008 [US1] En components/gdcv/GdcvPageHeading.tsx recibir `modelo`: pestañas y `isRoiView` con `rutaModelo`, `ModelBadge model={modelo}`, `ParqueAccionesMenu modelo={modelo}` y nombre por defecto "Parque {modelo}"
- [X] T009 [US1] En components/gdcv/GdcvPerformanceView.tsx recibir `modelo` y pasarlo a `ParqueTarjeta` (en vez de `"GDCV"` fijo); `GdcvPerformancePage` lo suministra

**Checkpoint**: MVP funcional; GDCV igual que antes.

## Phase 4: User Story 2 - Retorno de inversión de un parque GDC (P1)

**Goal**: `/gdc/roi` muestra el ROI de GDCV con insignia GDC.

**Independent Test**: abrir `/gdc/roi` y cambiar de moneda: la URL se mantiene en `/gdc/roi`.

- [X] T010 [US2] Mover el cuerpo de app/gdcv/roi/page.tsx a components/gdcv/GdcvRoiPage.tsx con props `searchParams` y `modelo`, pasando `modelo` a `GdcvPageHeading`
- [X] T011 [US2] Dejar app/gdcv/roi/page.tsx fina con `modelo="GDCV"` y reemplazar app/gdc/roi/page.tsx por `GdcvRoiPage` con `modelo="GDC"`

## Phase 5: User Story 3 - Editar parque y ROI en GDC (P2)

**Goal**: el menú de la ficha edita parque, foto y ROI con insignia GDC.

**Independent Test**: editar un dato de parque y de ROI desde `/gdc/...`.

- [X] T012 [US3] Verificar que `ParqueAccionesMenu`, `EditarParqueSheet`, `FotoParqueField` y `EditarRoiSheet` propagan `modelo` a `ModelBadge` y no comparan contra `"GDCV"`/`"GDD"` (buscar con grep); corregir lo que falle en components/parque-edicion/

## Phase 6: User Story 4 - Navegación y acciones dentro de GDC (P2)

**Goal**: ningún enlace de GDC cae en `/gdcv` ni `/gdd`; crear socios refresca la pantalla.

**Independent Test**: recorrer pestañas, menú lateral y botones, y crear un socio.

- [X] T013 [US4] Buscar `"/gdcv` y `"/gdd` en components/gdcv/, components/layout/ y components/ui/ y confirmar que cada aparición en un flujo de GDC usa `rutaModelo`/`buildParkNav`; las del portal del socio quedan como están; corregir las demás
- [X] T014 [US4] Confirmar que app/gdcv/socios/actions.ts y las acciones de esquemas/tarifas no dependen de la ruta (usan `router.refresh()` o rutas `/gdc/tarifas` ya incluidas); no cambiar si es así

## Phase 7: Polish

- [X] T015 `npm test`, `npx tsc --noEmit`, `npm run lint` (sin hallazgos nuevos frente a T001) y `npm run build`
- [ ] T016 Validación manual de specs/023-gdc-pantallas-gdcv/quickstart.md con proyectos GDC, GDCV y GDD (requiere sesión admin)

## Dependencies

Setup → Foundational → US1 → US2 → US3 → US4 → Polish. US2 depende de T008 (encabezado). T012–T014 son verificaciones y se pueden hacer tras US1.

## Parallel Opportunities

T004 en paralelo con T002–T003 (archivos distintos).

## Implementation Strategy

MVP = fases 1–3 (Performance de GDC). Luego ROI (US2) y verificaciones (US3/US4). Se entrega todo junto: un parque GDC con Performance completa pero ROI vacío sería inconsistente.
