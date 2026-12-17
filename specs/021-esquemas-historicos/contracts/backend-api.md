# Contrato consumido

| Ruta | Cambio |
|---|---|
| POST `/parques/:parqueId[/socios/:socioId]/esquemas-tarifarios` | acepta cualquier fecha no repetida |
| PATCH `/esquemas-tarifarios/:id` | cualquier estado; 409 si la fecha se repite o cruza a un vecino |
| DELETE `/esquemas-tarifarios/:id` | cualquier estado |
| alta y modificación | 400 si `franjas[].unidad` no es `ARS/kWh` |
| GET `/parques/:parqueId/ingresos/kpis` | `cobertura.recalculoPendiente: boolean` |

Los endpoints `/recalculos-ingresos` no se consumen (FR-010).
