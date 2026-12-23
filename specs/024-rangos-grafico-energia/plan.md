# Implementation Plan: Rangos reales del gráfico de energía del parque

**Branch**: `Ediciones` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

## Summary

El gráfico 6M/1A/TODO corta por cantidad de registros disponibles, y el medidor principal se pide mes a mes, solo para los últimos 12 meses que devuelve FusionSolar. Se pasa a: (1) una ventana de meses calendario calculada por una función pura, y (2) una sola consulta de energía mensual del medidor principal con todo el historial.

## Technical Context

**Language/Version**: TypeScript strict, React, Next.js App Router

**Primary Dependencies**: Recharts, shadcn/Radix (sin dependencias nuevas)

**Storage**: N/A (API del backend)

**Testing**: Vitest (`pnpm test`), `tsc --noEmit`, `pnpm lint`

**Target Platform**: Web, escritorio y móvil

**Project Type**: Aplicación web (solo frontend)

**Performance Goals**: una consulta de medidor para el gráfico en lugar de hasta 12

**Constraints**: sin cambios de backend; 1D y 1M sin cambios

**Scale/Scope**: historial de varios años (decenas de meses por parque); pantallas de Performance GDD, GDC y GDCV

## Constitution Check

| Principio | Estado | Nota |
|---|---|---|
| I. Type Safety | OK | DTO nuevo tipado, coerción de decimales en la frontera |
| II. Server/Client | OK | Consulta en Server Component |
| III. Test-First | OK | Tests de ventana, serie y mapeo antes de implementar |
| IV. UI consistente y accesible | OK | Mismo componente de gráfico |
| V. Simplicidad | OK | Se reemplaza el pedido por mes; sin capas nuevas |

Revisión posterior al diseño: sin cambios, sin violaciones.

## Project Structure

```text
specs/024-rangos-grafico-energia/
├── plan.md, research.md, data-model.md, quickstart.md
└── contracts/medidor-principal-energia-mensual.md

lib/api/medidor-principal.ts        # listEnergiaMedidorMensual
lib/energia-comparativa.ts          # ventana de meses y serie del rango
lib/chart-bar-density.ts            # muchas barras
components/charts/ParkEnergyBarChart.tsx
components/gdd/ParkPerformanceView.tsx
components/gdcv/GdcvPerformanceView.tsx
components/gdcv/GdcvPerformancePage.tsx   # GDC y GDCV
app/gdd/performance/page.tsx
tests/lib/                          # energia-comparativa, chart-bar-density, api
```

**Structure Decision**: estructura existente; la lógica queda en `lib/` y las dos vistas la comparten.
