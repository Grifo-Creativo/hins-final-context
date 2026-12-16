# Implementation Plan: Copiar valores de la tarifa en la franja

**Branch**: `Ediciones` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

Al elegir la tarifa de una franja, el editor copia energía, inyección y unidad de la versión vigente
en "vigente desde", y los guarda como valores propios. El catálogo que recibe el editor pasa de
nombres a tarifas completas. Sin cambios de backend.

## Technical Context

**Language/Version**: TypeScript strict, Next.js 16.2, React 19.2

**Primary Dependencies**: shadcn/Radix, Tailwind (sin dependencias nuevas)

**Storage**: N/A (backend existente)

**Testing**: Vitest (lógica pura y route handler; sin tests de componentes)

**Target Platform**: Web

**Project Type**: Frontend web

**Performance Goals**: Copia inmediata, sin peticiones al elegir tarifa

**Constraints**: La franja solo admite la unidad `ARS/kWh`

**Scale/Scope**: Decenas de tarifas por parque

## Constitution Check

| Principio | Cumplimiento |
|-----------|--------------|
| I. Type safety | `Tarifa[]` ya tipado; sin `any` |
| II. Server/client | Catálogo se sigue cargando en servidor y route handler |
| III. Test-first | Selección de versión y copia son funciones puras con tests previos |
| IV. UI consistente | Sin componentes visuales nuevos |
| V. Simplicidad | Cambia una función de catálogo y el editor; sin capas nuevas |

Sin violaciones, antes y después del diseño.

## Project Structure

```text
specs/022-copiar-valores-tarifa/
├── plan.md, research.md, data-model.md, quickstart.md
└── contracts/ui-editor-franja.md

lib/api/esquema-catalogo.ts                  # listTarifasCatalogo(parqueId): Tarifa[]
lib/esquema-franjas.ts                       # tarifaVigente, nombresTarifa, copiarTarifa
components/esquemas/EsquemaEditorDialog.tsx  # estado de campos editados y recopia
components/esquemas/FranjaFields.tsx         # sin cambios de contrato
components/esquemas/EsquemaPanel.tsx         # prop catalogo: Tarifa[]
components/esquemas/EsquemaTarifarioView.tsx
components/gdcv/SocioTarifasDialog.tsx
app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts
tests/lib/esquema-franjas.test.ts
tests/app/api/socio-tarifas-route.test.ts
```

**Dependencia**: toca archivos de la spec 021, aún sin commit; commitear 021 antes de implementar.
