# Implementation Plan: Tarifas por parque y horarios precargados

**Branch**: `020-tarifas-por-parque` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

## Summary

El catálogo de tarifas pasa de `/tarifas` (global) a `/parques/:parqueId/tarifas` y se administra en la página de tarifas de cada parque; la pantalla general se elimina. El editor de esquema precarga los horarios desde `bandas-horarias`. Las etiquetas "Propio/Catálogo" pasan a "Ajustado en franja/Tarifa". Decisiones en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript strict, React 19.2, Next.js 16.2 (App Router)
**Primary Dependencies**: shadcn/Radix, Tailwind (sin dependencias nuevas)
**Storage**: N/A (backend HINS por REST)
**Testing**: Vitest
**Target Platform**: Web
**Project Type**: Aplicación web (solo frontend)
**Performance Goals**: estándar; una consulta de bandas al abrir el editor y por cambio de fecha
**Constraints**: backend con spec 027 desplegado; la interfaz y el backend deben publicarse juntos
**Scale/Scope**: 3 rutas de parque, 1 diálogo de socio, 1 ruta eliminada

## Constitution Check

| Principio | Estado | Cómo |
|---|---|---|
| I. Tipos | OK | `Tarifa.parqueId`, tipo `BandasHorarias` en `lib/api/types.ts` |
| II. Server/Client | OK | Lecturas en Server Components; bandas por Server Action |
| III. Test primero | OK | Tests antes de API, actions, lógica de precarga, validación y menú |
| IV. UI consistente | OK | Reutiliza `EntityCrudView` y primitivas existentes |
| V. Simplicidad | OK | Sin dependencias ni abstracciones nuevas |

Revisión tras el diseño: sin cambios, sin violaciones.

## Project Structure

### Documentation
`plan.md`, `research.md`, `data-model.md`, `quickstart.md`, `contracts/{backend-api,ui}.md`; `tasks.md` lo genera `/speckit-tasks`.

### Source Code

```text
lib/api/types.ts                      # Tarifa.parqueId, BandasHorarias
lib/api/tarifas.ts                    # parqueId en todas las funciones
lib/api/esquema-catalogo.ts           # listNombresTarifa(parqueId)
lib/api/esquemas-tarifarios.ts        # getBandasHorarias
lib/esquema-franjas.ts                # aplicarBandas (puro), mensajes
lib/admin-options.ts                  # ORIGEN_LABEL
lib/admin-nav.ts                      # quita "Tarifas" global
components/tarifas/tarifa-actions.ts  # nuevo (reemplaza app/main/tarifas/actions.ts)
components/tarifas/tarifaConfig.tsx   # fábrica por parque
components/tarifas/TarifasView.tsx    # parqueId, readOnly
components/admin/EntityCrudView.tsx   # prop readOnly
components/admin/PaginatedTable.tsx   # oculta acciones en readOnly
components/esquemas/esquema-actions.ts       # getBandasAction, mensaje ante null
components/esquemas/EsquemaTarifarioView.tsx # catálogo, esquemasPage, key por parque
components/esquemas/EsquemaParquePanel.tsx   # esquemasPage
components/esquemas/EsquemaPanel.tsx         # pasa precarga de socio al editor
components/esquemas/EsquemaEditorDialog.tsx  # precarga de bandas
components/esquemas/FranjaFields.tsx         # rótulos
app/api/parques/[parqueId]/socios/[socioId]/tarifas/route.ts  # catálogo por parque
app/main/tarifas/                     # eliminar
docs/openapi.json                     # actualizar desde el backend
tests/                                # tarifas, actions, nav, franjas
```

**Structure Decision**: se mantiene la estructura actual de la aplicación.

## Complexity Tracking

Sin violaciones.
