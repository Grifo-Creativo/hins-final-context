# Tasks: Rangos reales del gráfico de energía del parque

**Input**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: incluidos (constitución, principio III). Cada test se escribe primero y debe fallar.

## Phase 1: Setup

- [X] T001 Ejecutar `pnpm test`, `pnpm exec tsc --noEmit` y `pnpm lint` en la raíz y anotar los fallos previos, para no atribuirlos a este cambio

## Phase 2: Foundational (bloquea ambas historias)

**Objetivo**: el medidor principal llega con todo el historial en una sola consulta.

- [X] T002 [P] Agregar en `tests/lib/api/medidor-principal.test.ts` tests de `listEnergiaMedidorMensual(parqueId)`: llama `/parques/{id}/medidor-principal/energia` sin `periodo`; mapea `periodo` y `energiaExportadaKwh`; convierte texto decimal a número; no numérico o `""` da `null`; descarta filas sin `periodo` `YYYY-MM`; respuesta `null` (404) da `[]`
- [X] T003 Agregar en `lib/api/types.ts` `RegistroMedidorMensual { periodo: string; energiaExportadaKwh: number | null }` e implementar `listEnergiaMedidorMensual` en `lib/api/medidor-principal.ts` reutilizando `toNumberOrNull` (contrato en `contracts/medidor-principal-energia-mensual.md`)

**Checkpoint**: T002 en verde.

## Phase 3: User Story 1 - 6M y 1A por meses calendario (P1) 🎯 MVP

**Objetivo**: 6M muestra 6 meses y 1A 12, con huecos vacíos.

**Prueba independiente**: en un parque GDD y uno GDCV, 6M tiene 6 meses en el eje y 1A tiene 12.

- [X] T004 [US1] Agregar en `tests/lib/energia-comparativa.test.ts` tests de `buildSerieRango({ range, periodoActual, inicioOperaciones, medidor, huawei })`, que devuelve `{ label, dimmsKwh, huaweiKwh }[]`: `"6m"` da 6 meses y `"1a"` 12, ascendentes y terminando en `periodoActual`, cruzando el año; meses sin dato con `null`; `0` se conserva como `0`; mes solo en `medidor` aparece; label `"Mar 26"`; parque más nuevo que la ventana da la ventana completa; ventana sin ningún valor no nulo da `[]`
- [X] T005 [US1] Implementar `buildSerieRango` en `lib/energia-comparativa.ts` (tabla "Ventana" de `data-model.md`; `medidor: RegistroMedidorMensual[]`, `huawei: RegistroEnergiaMensual[]` usando `energiaMesKwh`; label con nombres de `MONTH_NAMES_ES` a 3 letras y año a 2 dígitos), y exportar el tipo `EstadoMedidorMensual = { status: "ok"; registros: RegistroMedidorMensual[] } | { status: "error" }`
- [X] T006 [P] [US1] En `app/gdd/performance/page.tsx` reemplazar `loadRegistrosDimmsPorRango` por `loadMedidorMensual(parqueId): Promise<EstadoMedidorMensual>` (`UnauthorizedError` redirige a `/login`; otro error da `status: "error"`), sumarlo al `Promise.all` y pasar la prop `medidorMensual` a la vista (cadena: `components/gdd/GddPerformanceView.tsx` si reenvía props)
- [X] T007 [P] [US1] Mismo cambio de T006 en `components/gdcv/GdcvPerformancePage.tsx` (sirve a GDC y GDCV)
- [X] T008 [P] [US1] En `components/gdd/ParkPerformanceView.tsx` (y `components/gdd/GddPerformanceView.tsx` si reenvía props) reemplazar `registrosDimmsPorRango` por `medidorMensual`; `comparativeChartData` usa `buildSerieRango` con `inicioOperaciones = parque.inicioOperaciones ?? parque.fechaPuestaEnMarcha.slice(0, 7)`, solo para 6m/1a/todo. Error con "Reintentar" solo si `registrosEnergia === null` y `medidorMensual.status === "error"`; si falla una sola, graficar la otra con aviso: "Medidor principal no disponible — mostrando solo FusionSolar." o "FusionSolar no disponible — mostrando solo el medidor principal."
- [X] T009 [P] [US1] Mismo cambio de T008 en `components/gdcv/GdcvPerformanceView.tsx`
- [X] T010 [US1] Eliminar de `lib/energia-comparativa.ts` y `tests/lib/energia-comparativa.test.ts` lo que quede sin uso (`buildComparativaGeneracionSeries`, `getComparativaGeneracionChartRows`, `RegistroDimmsPorPeriodo`), verificando con `grep` antes de borrar

**Checkpoint**: `pnpm test` y `tsc --noEmit` en verde; 6M y 1A distintos.

## Phase 4: User Story 2 - TODO desde el inicio del parque (P1)

**Objetivo**: TODO cubre desde el inicio de operaciones y sigue legible con años de historial.

**Prueba independiente**: elegir TODO en un parque con más de 12 meses; el primer mes es el de inicio.

- [X] T011 [US2] Agregar en `tests/lib/energia-comparativa.test.ts` casos `"todo"` de `buildSerieRango`: empieza en `inicioOperaciones`; con datos anteriores al inicio empieza en el primer mes con valor no nulo; incluye datos del medidor de hace más de 12 meses; sin huecos en el eje; inicio futuro sin datos da `[]`
- [X] T012 [US2] Completar el caso `"todo"` en `buildSerieRango` de `lib/energia-comparativa.ts` hasta pasar T011
- [X] T013 [P] [US2] Agregar en `tests/lib/chart-bar-density.test.ts` casos de `xAxisInterval`: 31 barras da 2 (sin cambio), 48 da 3, 60 da 4
- [X] T014 [US2] En `lib/chart-bar-density.ts` usar `barCount > 24 ? Math.ceil(barCount / 12) - 1 : barCount > 16 ? 1 : 0` para `xAxisInterval`
- [X] T015 [US2] En `ParkEnergyBarChartComparative` de `components/charts/ParkEnergyBarChart.tsx`: tooltip siempre activo (`forceTooltip: true`) y `barSize` automático (`undefined`) cuando no es `daily` y hay más de 20 filas

**Checkpoint**: ambas historias completas.

## Phase 5: Polish

- [X] T016 Ejecutar `pnpm test && pnpm exec tsc --noEmit && pnpm lint && pnpm build` y comparar con T001
- [ ] T017 Seguir `specs/024-rangos-grafico-energia/quickstart.md` contra el backend real (GDD, GDC, GDCV, ancho móvil; 1D y 1M sin cambios) y anotar en `research.md` cuántos meses devuelve cada fuente

## Dependencies

T001 → Phase 2 → US1 → US2 → Polish. US2 usa la función y el cableado de US1.

- T005 requiere T003 y T004
- T006, T007 requieren T005
- T008 requiere T006; T009 requiere T007
- T010 requiere T008 y T009

## Parallel

- US1: T006 con T007; luego T008 con T009
- US2: T013 en paralelo con T011

## Implementation Strategy

MVP = Phases 1–3 (6M y 1A correctos). TODO ya recibe el historial completo con US1; US2 asegura su comienzo y legibilidad.
