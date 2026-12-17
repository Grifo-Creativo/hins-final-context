# Implementation Plan: Pantallas de GDC iguales a GDCV

**Branch**: `Ediciones` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

## Summary

`/gdc/performance` y `/gdc/roi` pasan a renderizar las mismas pantallas que GDCV. Para no duplicar
código, la lógica de las dos páginas de GDCV se mueve a componentes de servidor compartidos que
reciben el modelo (`GDC` o `GDCV`); las páginas de cada ruta solo los invocan. El modelo se propaga a
la insignia, las pestañas y los formularios de edición. Sin cambios de backend.

## Technical Context

**Language/Version**: TypeScript strict, Next.js 16.2 (App Router), React 19.2

**Primary Dependencies**: shadcn/Radix, Tailwind (sin dependencias nuevas)

**Storage**: N/A (backend existente)

**Testing**: Vitest (lógica pura; sin tests de componentes)

**Target Platform**: Web

**Project Type**: Frontend web

**Performance Goals**: Mismas cargas en paralelo que GDCV; sin peticiones nuevas

**Constraints**: GDCV y GDD sin cambios de comportamiento ni de URL; portal del socio fuera de alcance

**Scale/Scope**: 2 pantallas, 5 componentes de edición/encabezado, 1 helper de rutas

## Constitution Check

| Principio | Cumplimiento |
|-----------|--------------|
| I. Type safety | Tipo `ModeloParque = "GDD" \| "GDC" \| "GDCV"` único, sin `any` |
| II. Server/client | Páginas y carga de datos siguen en Server Components; las vistas cliente solo reciben el modelo |
| III. Test-first | Helper puro de rutas por modelo con tests antes |
| IV. UI consistente | Se reutilizan los componentes existentes; sin estilos nuevos |
| V. Simplicidad | Se parametriza lo existente; se evita copiar las pantallas |

Sin violaciones, antes y después del diseño.

## Project Structure

```text
specs/023-gdc-pantallas-gdcv/
├── plan.md, research.md, data-model.md, quickstart.md
└── contracts/ui-gdc.md

lib/modelo-rutas.ts                              # nuevo: base y pestañas por modelo (puro)
tests/lib/modelo-rutas.test.ts                   # nuevo
components/gdcv/GdcvPerformancePage.tsx          # nuevo: lógica movida de app/gdcv/performance/page.tsx
components/gdcv/GdcvRoiPage.tsx                  # nuevo: lógica movida de app/gdcv/roi/page.tsx
app/gdcv/performance/page.tsx, app/gdcv/roi/page.tsx   # delgadas, modelo="GDCV"
app/gdc/performance/page.tsx, app/gdc/roi/page.tsx     # delgadas, modelo="GDC"
components/gdcv/GdcvPageHeading.tsx              # prop modelo: pestañas, insignia, menú
components/gdcv/GdcvPerformanceView.tsx          # prop modelo para la ficha
components/parque-edicion/{ParqueTarjeta,ParqueAccionesMenu,EditarParqueSheet,EditarRoiSheet,FotoParqueField}.tsx  # tipo ampliado
components/layout/GdcHeader.tsx                  # sin cambios (ya equivale a GdcvHeader fuera del flujo socio)
```

**Structure Decision**: componentes compartidos bajo `components/gdcv/` (donde ya viven), páginas finas por ruta.
