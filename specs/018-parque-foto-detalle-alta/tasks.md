# Tasks: Foto y detalle del parque, y alta con potencia e inicio de operaciones

**Input**: Design documents from `/specs/018-parque-foto-detalle-alta/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contracts.md, quickstart.md

**Tests**: Incluidos. La constitución (principio III, NON-NEGOTIABLE) exige test-first para lógica de datos (`lib/`, hooks con lógica, server actions). Componentes de presentación exentos; se validan con `quickstart.md`. Vitest corre en `environment: node` (sin DOM).

**Organization**: Tasks agrupadas por user story (US1 foto, US2 detalle→editar, US3 alta).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede correr en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: US1, US2, US3 según spec.md

## Path Conventions

Next.js App Router en raíz del repo: `app/`, `components/`, `hooks/`, `lib/`, `tests/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verificar línea base antes de tocar código.

- [X] T001 Ejecutar `npm test`, `npm run lint` y `npx tsc --noEmit` en la raíz y anotar fallas preexistentes (si las hay) para no confundirlas con regresiones de esta feature

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Wrapper `ParqueTarjeta` y cableado de permisos hacia las vistas; lo usan US1 y US2.

**⚠️ CRITICAL**: US1 y US2 dependen de esta fase. US3 es independiente y puede empezar en paralelo.

- [X] T002 [P] Agregar prop `puedeEditar: boolean` a `ParkPerformanceViewProps` en components/gdd/ParkPerformanceView.tsx y pasarla desde app/gdd/performance/page.tsx usando el `edicion.puedeEditar` ya calculado (línea ~158)
- [X] T003 [P] Agregar prop `puedeEditar: boolean` a las props de components/gdcv/GdcvPerformanceView.tsx y pasarla desde app/gdcv/performance/page.tsx usando el `edicion.puedeEditar` ya calculado (línea ~183)
- [X] T004 Crear componente cliente components/parque-edicion/ParqueTarjeta.tsx con props `{ parque: Parque; modelo: "GDD" | "GDCV"; puedeEditar: boolean; imageFallbackSrc: string; imageAlt: string; className?: string }`; estado `type Overlay = "foto" | "detalle" | "editar" | null` y `aviso: string | null`; renderiza `ParkDetailsCard` con `imageSrc={rutaFotoParque(parque.id, parque.fotoUrl) ?? imageFallbackSrc}`, `metrics={parqueToDetailsMetrics(parque)}` y `AvisoGuardado` (de components/parque-edicion/AvisoGuardado.tsx) — sin overlays todavía
- [X] T005 Reemplazar el `<ParkDetailsCard …/>` de components/gdd/ParkPerformanceView.tsx (línea ~218) por `<ParqueTarjeta parque={parque} modelo="GDD" puedeEditar={puedeEditar} imageFallbackSrc={gddParkDetails.imageSrc} imageAlt={gddParkDetails.imageAlt} className="h-full" />` (depende de T002, T004)
- [X] T006 Reemplazar el `<ParkDetailsCard …/>` de components/gdcv/GdcvPerformanceView.tsx (línea ~268) por `<ParqueTarjeta … modelo="GDCV" … />` con `gdcvParkDetails.imageSrc/imageAlt` (depende de T003, T004)

**Checkpoint**: `/gdd/performance` y `/gdcv/performance` se ven igual que antes; `tsc` sin errores.

---

## Phase 3: User Story 1 - Cambiar la foto del parque desde la tarjeta (Priority: P1) 🎯 MVP

**Goal**: Botón cámara sobre la foto (solo HINS Admin/AGC) abre modal "Foto del parque" que valida, previsualiza y guarda la foto reutilizando la lógica de la spec 016. Sin "Quitar foto".

**Independent Test**: quickstart.md escenario 1 — elegir JPG válido, aplicar, ver foto nueva en tarjeta y en `/main`; formatos inválidos rechazados; rol sin permiso no ve cámara.

### Tests for User Story 1 ⚠️

> Escribir primero y verificar que FALLAN.

- [X] T007 [US1] Agregar en tests/lib/foto-parque.test.ts un `describe("subirFotoParque")` con `vi.stubGlobal("fetch", …)`: (a) 200 `{ fotoUrl: "/parques/p1/foto?v=2" }` → `{ ok: true, fotoUrl: "/parques/p1/foto?v=2" }` y verifica `PUT /api/parques/p1/foto` con `FormData` campo `foto`; (b) 400 `{ message: "Muy grande" }` → `{ ok: false, error: "Muy grande" }`; (c) 500 sin JSON → `{ ok: false, error: "No se pudo guardar la foto" }`; (d) fetch rechaza → `{ ok: false, error: "No se pudo guardar la foto. Revisá tu conexión." }`
- [X] T008 [US1] Agregar en tests/lib/foto-parque.test.ts un `describe("resolverSeleccionFoto")` para la función pura `resolverSeleccionFoto(previo: File | null, elegido: File): { archivo: File | null; error: string | null }`: (a) archivo válido (JPG/PNG/WebP ≤ 5 MB) → `{ archivo: elegido, error: null }`; (b) formato inválido con `previo` válido → `{ archivo: previo, error: "Formato no permitido. Usá JPG, PNG o WebP." }` (la selección anterior se conserva); (c) > 5 MB → `{ archivo: previo, error: "La foto supera los 5 MB." }`; (d) archivo vacío → error "El archivo está vacío."; (e) elegir un válido después de un error → `error: null`

### Implementation for User Story 1

- [X] T009 [US1] Implementar `subirFotoParque(parqueId: string, archivo: File): Promise<ResultadoSubidaFoto>` y exportar el tipo `ResultadoSubidaFoto = { ok: true; fotoUrl: string | null } | { ok: false; error: string }` en lib/foto-parque.ts, moviendo la lógica de fetch de `guardar()` en components/parque-edicion/EditarParqueSheet.tsx (líneas ~86–103) sin cambiar mensajes; T007 debe pasar
- [X] T010 [US1] Refactorizar `guardar()` en components/parque-edicion/EditarParqueSheet.tsx para usar `subirFotoParque` (mismo comportamiento: si falla, `setErrorGuardado(error)` y return; si ok, `setFotoUrl(fotoUrl ?? fotoUrlActual)`, `setArchivo(null)`, `fotoGuardada = true`)
- [X] T011 [US1] Implementar `resolverSeleccionFoto(previo, elegido)` en lib/foto-parque.ts (usa `validarArchivoFoto`; inválido → conserva `previo` y devuelve el error; válido → `{ archivo: elegido, error: null }`; T008 debe pasar) y luego crear hook hooks/use-seleccion-foto.ts `useSeleccionFoto()` como envoltorio delgado de esa función (solo agrega object URL de preview y refs del input) que devuelve `{ archivo, preview, error, inputRef, abrirSelector, onInputChange, reiniciar }`: delega la validación en `resolverSeleccionFoto`, crea object URL de preview, revoca el anterior al cambiar y al desmontar, limpia `event.target.value`; si el archivo es inválido setea `error` y no cambia `archivo`/`preview`
- [X] T012 [US1] Refactorizar components/parque-edicion/FotoParqueField.tsx para usar `useSeleccionFoto` (conservar props `archivo`/`onArchivoChange` hacia `EditarParqueSheet`: notificar con `onArchivoChange` cuando el hook acepta un archivo); UI y textos sin cambios (depende de T011)
- [X] T013 [US1] Crear components/parque-edicion/FotoParqueDialog.tsx (props `{ parque: Parque; open; onOpenChange; onGuardado(mensaje: string) }`) con shadcn `Dialog`: `DialogTitle` "Foto del parque"; `DialogDescription` "Subí o reemplazá la imagen principal de {parque.nombreExterno ?? "el parque"}."; preview grande redondeada (`<img>` plano con `rutaFotoParque` o preview local; si no hay foto o falla la carga, placeholder con `ImageIcon` y texto "Sin foto"); botón outline con `UploadIcon` "Seleccionar otra imagen" (o "Seleccionar imagen" si no hay foto vigente); input file oculto `accept` = `TIPOS_FOTO_PERMITIDOS`; error de validación con `role="alert"`; leyenda `text-xs text-muted-foreground` "Formatos admitidos: JPG, PNG o WebP (hasta 5 MB)."; footer "Cancelar" (outline) y "Aplicar" (deshabilitado sin archivo o guardando; texto "Guardando…" mientras guarda). Aplicar → `subirFotoParque`; ok → `onOpenChange(false)`, `onGuardado("Foto actualizada")`, `router.refresh()`; error → mensaje `role="alert"` y modal abierto. Montar contenido solo con `open` (reinicia estado al reabrir). NO incluir "Quitar foto" (FR-006). Depende de T009, T011 (T011 incluye `resolverSeleccionFoto` y el hook)
- [X] T014 [P] [US1] Agregar prop `onCambiarFoto?: () => void` a components/ui/park-details-card.tsx: si existe, renderizar sobre la imagen (contenedor `relative` ya existente) un `Button` `variant="outline" size="icon"` con clases `absolute top-3 right-3 size-8 bg-background/90 shadow-xs`, `aria-label="Cambiar foto del parque"`, icono `CameraIcon`
- [X] T015 [US1] En components/parque-edicion/ParqueTarjeta.tsx pasar `onCambiarFoto={puedeEditar ? () => setOverlay("foto") : undefined}` y montar `<FotoParqueDialog parque={parque} open={overlay === "foto"} onOpenChange={(o) => setOverlay(o ? "foto" : null)} onGuardado={setAviso} />` (depende de T004, T013, T014)

**Checkpoint**: US1 completa — quickstart escenario 1 pasa; el panel "Editar datos del parque" sigue guardando foto igual que antes.

---

## Phase 4: User Story 2 - Ver el detalle del parque y pasar a editarlo (Priority: P1)

**Goal**: Botón "Detalle" al pie de la tarjeta → modal con datos reales del parque y botones Cerrar / Editar (Editar solo con permiso) → abre "Editar datos del parque".

**Independent Test**: quickstart.md escenario 2 — Detalle muestra los 5 datos ("—" si vacíos), Editar abre el panel precargado, tras guardar el Detalle refleja el cambio; rol sin permiso solo ve Cerrar.

### Tests for User Story 2 ⚠️

- [X] T016 [P] [US2] Crear tests/lib/park-details-metrics.test.ts para `parqueToDetalleItems(parque)`: devuelve en orden labels "Inicio de operaciones", "Capacidad instalada", "Potencia de acople", "Equipamiento", "N° de medidor"; `inicioOperaciones: "2026-05"` → "Mayo 2026"; sin `inicioOperaciones` usa `fechaPuestaEnMarcha.slice(0, 7)`; `potenciaTotalKwp: 1250` → "1.250 kWp"; `potenciaAcopleKw: null`/`undefined` → "—"; `equipamiento` y `numeroMedidor` nulos o vacíos → "—"

### Implementation for User Story 2

- [X] T017 [US2] Implementar y exportar `parqueToDetalleItems(parque: Parque): { label: string; value: string }[]` en lib/park-details-metrics.ts usando `MESES` y `desdeInicioOperaciones` de lib/parque-edicion.ts, `formatNumeroEsAr` de lib/numero-es-ar.ts y "—" para vacíos; T016 debe pasar
- [X] T018 [US2] Crear components/parque-edicion/ParqueDetalleDialog.tsx (props `{ parque: Parque; modelo: "GDD" | "GDCV"; open; onOpenChange; onEditar?: () => void }`) con shadcn `Dialog` `sm:max-w-xl`: título = `parque.nombreExterno ?? "Parque"` + `ModelBadge`; grilla `grid grid-cols-2 gap-4` de `KpiSecondaryMetric` con `parqueToDetalleItems(parque)` (Equipamiento en `col-span-2`, texto que envuelve); footer `DialogClose` "Cerrar" (outline) y, si `onEditar`, botón "Editar" con `PencilIcon` que llama `onEditar()` (depende de T017)
- [X] T019 [P] [US2] Agregar prop `onDetalle?: () => void` a components/ui/park-details-card.tsx: si existe, renderizar al pie el `Button` outline `mt-auto w-full shadow-xs` con `InfoIcon` y texto "Detalle" (prioridad sobre `equipmentDetail`); cambiar también el texto del botón existente de `equipmentDetail` de "Detalle de equipamiento" a "Detalle" (vista socio). Si T014 está en curso, coordinar: mismo archivo
- [X] T020 [US2] En components/parque-edicion/ParqueTarjeta.tsx pasar `onDetalle={() => setOverlay("detalle")}`, montar `<ParqueDetalleDialog parque={parque} modelo={modelo} open={overlay === "detalle"} onOpenChange={(o) => setOverlay(o ? "detalle" : null)} onEditar={puedeEditar ? () => setOverlay("editar") : undefined} />` y `<EditarParqueSheet parque={parque} modelo={modelo} open={overlay === "editar"} onOpenChange={(o) => setOverlay(o ? "editar" : null)} onGuardado={setAviso} />` (depende de T004, T018, T019)

**Checkpoint**: US1 y US2 funcionan juntas; el menú "⋯" del encabezado sigue abriendo su propio panel sin conflictos.

---

## Phase 5: User Story 3 - Crear un proyecto con potencia instalada e inicio de operaciones (Priority: P2)

**Goal**: "Nuevo Proyecto" pide potencia (kWp) e inicio (mes/año, por defecto actuales); el parque se crea con esos valores.

**Independent Test**: quickstart.md escenario 3 — crear GDD con 1.250 kWp, Mayo 2026, y ver esos valores en la tarjeta y el Detalle del parque nuevo.

### Tests for User Story 3 ⚠️

- [X] T021 [P] [US3] Crear tests/lib/nuevo-proyecto.test.ts: `nuevoProyectoInicial(new Date(2026, 11, 8))` → campos vacíos, `mesInicio: "12"`, `anioInicio: "2026"`; `validarNuevoProyecto`: nombre/ubicación vacíos (mensajes actuales del diálogo: "Por favor ingresa el nombre del parque", "Por favor ingresa la ubicación del parque"), sin modelo ("Por favor selecciona el tipo de parque"), GDD sin medidor ("Por favor ingresa el número de medidor"), potencia vacía → "Ingresá la potencia instalada.", "abc" → "Ingresá un número válido.", "0"/"-5" → "Debe ser mayor que 0.", "1.250,5" válido, mes "13" o año "1999" → "Elegí el mes y el año de inicio."; `nuevoProyectoAInput` con estado válido → `{ proyecto: { nombre (trim), modelo, ubicacion (trim) }, parque: { potenciaTotalKwp: 1250.5, inicioOperaciones: "2026-05" } }`
- [X] T022 [P] [US3] Extender tests/app/main/actions.test.ts (agregar `updateParque: vi.fn()` al mock de `@/lib/api/parques`) para la nueva firma `createProyectoAction({ proyecto, parque: { potenciaTotalKwp: 1250, inicioOperaciones: "2026-05" } })`: (a) llama `createParque({ proyectoId, potenciaTotalKwp: 1250, fechaPuestaEnMarcha: "2026-05-01" })`; (b) si la respuesta trae `inicioOperaciones: "2026-05"` no llama `updateParque`; (c) si trae otro valor o no lo trae, llama `updateParque("parque-1", { inicioOperaciones: "2026-05" })` y devuelve el parque actualizado; (d) si `updateParque` lanza, devuelve `{ proyecto, parqueError: "El proyecto se creó, pero no se pudo guardar el inicio de operaciones: <msg>" }`; actualizar los tests existentes a la nueva firma

### Implementation for User Story 3

- [X] T023 [US3] Crear lib/nuevo-proyecto.ts con `NuevoProyectoFormState` (`nombre`, `ubicacion`, `modelo?: ModeloNegocio`, `potenciaKwp`, `mesInicio`, `anioInicio`, `medidor?`, `socios?`), `NuevoProyectoErrores`, `nuevoProyectoInicial(hoy: Date)`, `validarNuevoProyecto(state)`, `nuevoProyectoAInput(state): CreateProyectoActionInput`; potencia con `parseNumeroEsAr` (lib/numero-es-ar.ts); inicio con `aInicioOperaciones` y rango `aniosDisponibles(hoy.getFullYear())` de lib/parque-edicion.ts; T021 debe pasar (el tipo `CreateProyectoActionInput` se declara en este archivo y lo importa app/main/actions.ts, por eso T023 va antes que T024)
- [X] T024 [US3] Modificar app/main/actions.ts: importar `CreateProyectoActionInput` desde lib/nuevo-proyecto.ts (`{ proyecto: CreateProyectoDto; parque: { potenciaTotalKwp: number; inicioOperaciones: string } }`) y re-exportarlo; `createProyectoAction(input)` crea proyecto como hoy, luego `createParque({ proyectoId, potenciaTotalKwp, fechaPuestaEnMarcha: \`${inicioOperaciones}-01\` })`; si `parque.inicioOperaciones !== input.parque.inicioOperaciones` → `updateParque(parque.id, { inicioOperaciones })` (importar de lib/api/parques.ts) y devolver el parque actualizado; error del PATCH → `parqueError` con el mensaje de T022(d); T022 debe pasar
- [X] T025 [US3] Modificar components/main/NewProjectDialog.tsx: usar `NuevoProyectoFormState` y `nuevoProyectoInicial(new Date())` (reinicio en `handleReset`); validación con `validarNuevoProyecto` (mostrar el primer error en el `<p>` existente y errores de potencia/inicio junto a su campo tras intentar crear); `isFormValid` = sin errores; enviar `createProyectoAction(nuevoProyectoAInput(form))`. Orden de campos: Nombre, Ubicación, Tipo de Parque, Potencia instalada, Inicio de operaciones, N° de Medidor (GDD) / Cantidad de Socios (GDCV). Potencia: `InputConUnidad` (components/ui/input-con-unidad.tsx) con `sufijo="kWp"`, `placeholder="Ej: 1.250"`, label "Potencia instalada". Inicio: `fieldset` con `legend` "Inicio de operaciones" y dos `select` (`aria-label` "Mes de inicio" / "Año de inicio") con `MESES` y `aniosDisponibles`, mismo estilo `SELECT_CLASS` que EditarParqueSheet (extraer la constante a lib/parque-edicion.ts o components/ui si se usa en ambos). Cambiar de tipo no borra potencia ni inicio (depende de T023, T024)
- [X] T026 [US3] Eliminar o reducir `NewProjectFormData` en data/new-project-mock.ts (dejar `PROJECT_TYPES`); actualizar imports que lo usen (`grep -rn NewProjectFormData`)

**Checkpoint**: quickstart escenario 3 pasa; el resto del alta (errores de proyecto/parque) se comporta como antes.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T027 [P] Verificar con `grep -rn "SELECT_CLASS"` que components/parque-edicion/EditarParqueSheet.tsx y components/main/NewProjectDialog.tsx comparten un único export de la clase del `select` nativo (creado en T025) y no quedó ninguna copia
- [X] T028 Ejecutar `npm test`, `npm run lint` y `npm run build`; corregir errores introducidos
- [ ] T029 Validar manualmente quickstart.md escenarios 1–4 (incluida navegación por teclado y Escape) con HINS Admin y con un rol sin edición, en `/gdd/performance`, `/gdcv/performance` y `/main`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias
- **Foundational (Phase 2)**: después de Setup; bloquea US1 y US2
- **US1 (Phase 3)** y **US2 (Phase 4)**: después de Foundational; independientes entre sí salvo que ambas tocan components/ui/park-details-card.tsx (T014, T019) y components/parque-edicion/ParqueTarjeta.tsx (T015, T020) — hacer esos pares en secuencia
- **US3 (Phase 5)**: solo depende de Setup; puede ir en paralelo con Phase 2–4
- **Polish (Phase 6)**: después de las stories elegidas

### User Story Dependencies

- **US1**: Foundational
- **US2**: Foundational (independiente de US1)
- **US3**: ninguna

### Within Each User Story

- Tests primero y fallando → lógica en lib/hook → componentes → integración en ParqueTarjeta / diálogo

### Parallel Opportunities

- T002 ∥ T003
- T007 ∥ T008 ∥ T014 (US1; T011 va después de T008); T016 ∥ T019 (US2)
- T021 ∥ T022 (US3); toda la Phase 5 ∥ Phases 2–4

---

## Parallel Example: User Story 1

```text
Task: "T007 [US1] tests subirFotoParque en tests/lib/foto-parque.test.ts"
Task: "T008 [US1] tests resolverSeleccionFoto en tests/lib/foto-parque.test.ts"
Task: "T014 [US1] botón cámara en components/ui/park-details-card.tsx"
```

## Parallel Example: User Story 3

```text
Task: "T021 [US3] tests en tests/lib/nuevo-proyecto.test.ts"
Task: "T022 [US3] tests en tests/app/main/actions.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 → Phase 2 → Phase 3
2. **STOP y validar** quickstart escenario 1
3. Demo: cambio de foto desde la tarjeta

### Incremental Delivery

1. Setup + Foundational → tarjeta sin cambios visibles
2. US1 → foto desde tarjeta (MVP)
3. US2 → Detalle → Editar
4. US3 → alta completa (puede entregarse antes si conviene; es independiente)

---

## Notes

- [P] = archivos distintos, sin dependencias pendientes
- No agregar "Quitar foto" (clarificación 2026-12-08)
- No cambiar contratos de backend
- Commit por tarea o grupo lógico
