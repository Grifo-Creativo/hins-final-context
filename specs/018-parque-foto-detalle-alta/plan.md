# Implementation Plan: Foto y detalle del parque, y alta con potencia e inicio de operaciones

**Branch**: `018-parque-foto-detalle-alta` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/018-parque-foto-detalle-alta/spec.md`

## Summary

Tres cambios de UI sobre lo construido en la spec 016, sin cambios de backend:

1. **Foto desde la tarjeta**: botón cámara sobre la imagen de `ParkDetailsCard` (solo con permiso) → nuevo `FotoParqueDialog`. Reutiliza validación (`validarArchivoFoto`) y envío de foto, extraído de `EditarParqueSheet` a `subirFotoParque()` + hook `useSeleccionFoto()`. Sin "Quitar foto".
2. **Detalle → Editar**: botón "Detalle" al pie de la tarjeta → nuevo `ParqueDetalleDialog` con datos reales del parque; "Editar" abre una instancia de `EditarParqueSheet` montada por el nuevo wrapper cliente `ParqueTarjeta`.
3. **Alta**: `NewProjectDialog` agrega "Potencia instalada" e "Inicio de operaciones" (validación en nuevo módulo puro `lib/nuevo-proyecto.ts`); `createProyectoAction` crea el parque con esos valores y, si el backend no refleja el `inicioOperaciones`, lo fija con un `PATCH`.

## Technical Context

**Language/Version**: TypeScript (strict), React 19 / Next.js App Router

**Primary Dependencies**: Next.js, Tailwind, shadcn/Radix (`Dialog`, `Sheet`, `Button`), lucide-react, `InputConUnidad` y utilidades de `lib/parque-edicion.ts`, `lib/numero-es-ar.ts`, `lib/foto-parque.ts`

**Storage**: Backend HINS vía `lib/api/parques.ts` / `lib/api/proyectos.ts` (sin cambios de contrato)

**Testing**: Vitest (`npm test`, `environment: node`) — tests de lógica pura y server action

**Target Platform**: Web (desktop y mobile responsive)

**Project Type**: Web app Next.js (frontend + Route Handlers/Server Actions como BFF)

**Performance Goals**: Sin metas nuevas; el alta agrega como mucho 1 llamada (`PATCH`) condicional

**Constraints**: Foto JPG/PNG/WebP ≤ 5 MB; permisos con `puedeEditarParque` (HINS Admin, AGC); proxy autenticado de foto (sin `next/image` para fotos subidas)

**Scale/Scope**: 3 componentes nuevos, 1 hook, 1 módulo puro, cambios en ~8 archivos existentes

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación | Estado |
|-----------|-----------|--------|
| I. Type Safety First | Tipos de `lib/api/types.ts` como fuente única; input de la action tipado; sin `any` | ✅ |
| II. Server/Client boundary | Mutaciones por Server Action (`createProyectoAction`, `actualizarParqueAction`) y Route Handler existente de foto; permisos calculados en el servidor y pasados como prop | ✅ |
| III. Test-First | Tests antes de implementar para `lib/nuevo-proyecto.ts`, `parqueToDetalleItems`, `subirFotoParque`, `resolverSeleccionFoto` (lógica del hook), `createProyectoAction` | ✅ |
| IV. UI consistente y accesible | Solo primitivas shadcn existentes; botón cámara con `aria-label`; modales Radix con foco/Escape; selección de foto extraída a hook compartido (usado 2 veces) | ✅ |
| V. Simplicidad | Sin contexto global (R1), sin cambios de backend, sin dependencias nuevas; `lint` + `build` obligatorios | ✅ |

**Post-design re-check**: sin violaciones; Complexity Tracking vacío.

## Project Structure

### Documentation (this feature)

```text
specs/018-parque-foto-detalle-alta/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/ui-contracts.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
app/
├── main/actions.ts                         # MOD: createProyectoAction({ proyecto, parque }) + PATCH condicional
├── gdd/performance/page.tsx                # MOD: pasa puedeEditar a ParkPerformanceView
└── gdcv/performance/page.tsx               # MOD: pasa puedeEditar a GdcvPerformanceView

components/
├── main/NewProjectDialog.tsx               # MOD: campos Potencia instalada + Inicio de operaciones; usa lib/nuevo-proyecto
├── ui/park-details-card.tsx                # MOD: props onCambiarFoto / onDetalle; texto "Detalle"
├── gdd/ParkPerformanceView.tsx             # MOD: usa ParqueTarjeta
├── gdcv/GdcvPerformanceView.tsx            # MOD: usa ParqueTarjeta
└── parque-edicion/
    ├── ParqueTarjeta.tsx                   # NUEVO: tarjeta + overlays (foto, detalle, editar)
    ├── FotoParqueDialog.tsx                # NUEVO
    ├── ParqueDetalleDialog.tsx             # NUEVO
    ├── FotoParqueField.tsx                 # MOD: usa useSeleccionFoto
    └── EditarParqueSheet.tsx               # MOD: usa subirFotoParque

hooks/use-seleccion-foto.ts                 # NUEVO (envoltorio delgado de resolverSeleccionFoto)
lib/
├── foto-parque.ts                          # MOD: subirFotoParque(), resolverSeleccionFoto()
├── park-details-metrics.ts                 # MOD: parqueToDetalleItems()
└── nuevo-proyecto.ts                       # NUEVO: estado, validación, armado del input
data/new-project-mock.ts                    # MOD: NewProjectFormData → reemplazado por NuevoProyectoFormState (o alias)

tests/
├── lib/nuevo-proyecto.test.ts              # NUEVO
├── lib/park-details-metrics.test.ts        # NUEVO
├── lib/foto-parque.test.ts                 # MOD: subirFotoParque, resolverSeleccionFoto
└── app/main/actions.test.ts                # MOD: createProyectoAction con parque + PATCH condicional
```

**Structure Decision**: Se mantiene la estructura Next.js existente; los componentes nuevos van en `components/parque-edicion/` junto al resto de la edición del parque (spec 016).

## Riesgos

- **Backend no deriva `inicioOperaciones` de `fechaPuestaEnMarcha`** → mitigado con PATCH condicional (R6).
- **AGC recibe 403 al guardar** (limitación conocida de 016, research R3) → mismo mensaje de error que el panel.
- **Dos instancias de `EditarParqueSheet`** (encabezado y tarjeta) → nunca abiertas a la vez; ambas hacen `router.refresh()`.

## Complexity Tracking

Sin violaciones.
