# Implementation Plan: Tarjeta y detalle de equipamiento del parque según diseño

**Branch**: `019-parque-equipamiento-diseno` (trabajo actual en `Ediciones`) | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/019-parque-equipamiento-diseno/spec.md`

## Summary

Alinear la tarjeta del parque y su modal con el diseño. El modal y el panel de edición usan el objeto `equipamientoDetalle`, ya implementado por backend (la clave viene siempre en la respuesta). El texto libre `equipamiento` deja de mostrarse y editarse.

## Technical Context

**Language/Version**: TypeScript 5 (strict), React 19.2, Next.js 16.2 App Router

**Primary Dependencies**: shadcn/Radix, Tailwind 4, lucide-react. Sin dependencias nuevas.

**Storage**: N/A en el front; datos vía API de parques (`GET`/`PATCH /parques/{id}`)

**Testing**: Vitest (`npm test`)

**Target Platform**: Web (navegadores de escritorio y móvil)

**Project Type**: Aplicación web (front Next.js; backend en otro repositorio)

**Performance Goals**: N/A (sin consultas nuevas)

**Constraints**: El backend con `equipamientoDetalle` debe desplegarse antes o junto con el front

**Scale/Scope**: 1 tarjeta, 1 modal, 1 panel de edición; vistas GDD, GDCV y socio

## Constitution Check

| Principio | Cumplimiento |
|---|---|
| I. Type Safety | Tipo único `EquipamientoDetalle` en `lib/api/types.ts`; sin `any` |
| II. Server/Client | Sin fetch nuevo desde cliente; se guarda con la Server Action existente |
| III. Test-First | Formato, validación y diff en `lib/`, con tests antes del código |
| IV. UI consistente y accesible | Reusa `ParkEquipmentDialog`, `CampoFormulario`, `InputConUnidad`, `KpiSecondaryMetric` |
| V. Simplicidad | Sin flags ni config; se elimina `ParqueDetalleDialog`; lint + build antes de integrar |

Sin violaciones. Re-evaluado tras Fase 1: sin cambios.

## Project Structure

### Documentation (this feature)

```text
specs/019-parque-equipamiento-diseno/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── backend-contract.md
│   └── ui-contracts.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
lib/api/types.ts                                  # EquipamientoDetalle
lib/park-details-metrics.ts                       # métricas de tarjeta y modal
lib/parque-edicion.ts                             # estado, validación, diff
components/ui/park-details-card.tsx               # botón "Detalle de equipamiento"
components/ui/park-equipment-dialog.tsx           # onEditar
components/parque-edicion/ParqueTarjeta.tsx       # usa ParkEquipmentDialog
components/parque-edicion/ParqueDetalleDialog.tsx # se elimina
components/parque-edicion/EditarParqueSheet.tsx   # sección Equipamiento
tests/lib/park-details-metrics.test.ts
tests/lib/parque-edicion.test.ts
BACKEND_INTEGRATION.md                            # contrato
docs/openapi.json                                 # copia del contrato del backend
specs/018-parque-foto-detalle-alta/spec.md        # nota: FR-009/010 y US2 reemplazados por 019
```

**Structure Decision**: Se mantiene la estructura actual del repositorio.

## Complexity Tracking

Sin violaciones.
