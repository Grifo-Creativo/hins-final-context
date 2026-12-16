# Implementation Plan: Esquemas tarifarios históricos y retroactivos

**Branch**: `021-esquemas-historicos` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

## Summary

Se habilita editar y eliminar cualquier esquema y usar cualquier fecha, con avisos de recálculo antes de guardar o borrar y mientras el backend recalcula. No hay historial de recálculos. Decisiones en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript strict, React 19.2, Next.js 16.2 (App Router)
**Primary Dependencies**: shadcn/Radix, Tailwind (sin dependencias nuevas)
**Storage**: N/A (backend HINS por REST)
**Testing**: Vitest (entorno `node`)
**Target Platform**: Web
**Project Type**: Aplicación web (solo frontend)
**Performance Goals**: estándar; una consulta de KPIs adicional en cada página de ROI
**Constraints**: backend con spec 028; se construye sobre la feature 020
**Scale/Scope**: editor e historial de esquemas, 4 vistas de ingresos

## Constitution Check

| Principio | Estado | Cómo |
|---|---|---|
| I. Tipos | OK | campo nuevo en `CoberturaIngresos` |
| II. Server/Client | OK | indicador leído en Server Components |
| III. Test primero | OK | lógica pura, DTO y actions con tests previos |
| IV. UI consistente | OK | `Alert`, `SelectField` y `ConfirmDeleteDialog` existentes |
| V. Simplicidad | OK | sin pantalla de recálculos ni actualización en vivo |

Revisión tras el diseño: sin violaciones.

## Project Structure

### Documentation
`plan.md`, `research.md`, `data-model.md`, `quickstart.md`, `contracts/{backend-api,ui}.md`; `tasks.md` lo genera `/speckit-tasks`.

### Source Code

```text
lib/esquema-franjas.ts                        # afectaIngresos, avisoBorrado, toUpdateDto, unidad
lib/api/types.ts                              # recalculoPendiente
components/esquemas/EsquemaPanel.tsx          # acciones y texto de borrado
components/esquemas/EsquemaEditorDialog.tsx   # fecha libre y aviso
components/esquemas/FranjaFields.tsx          # selector de unidad
components/esquemas/esquema-actions.ts        # 404 al editar
components/ingresos/RecalculoPendienteAlert.tsx  # nuevo
components/gdd/ParkPerformanceView.tsx        # aviso
components/gdcv/GdcvPerformanceView.tsx       # aviso
app/{gdd,gdcv}/roi/page.tsx                   # consulta del indicador y aviso
app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts  # clampPage
tests/                                        # franjas, actions, route
```

**Structure Decision**: se mantiene la estructura actual.

## Complexity Tracking

Sin violaciones.
