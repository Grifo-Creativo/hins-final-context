# Research: 019

## R1. Dónde guardar los datos técnicos
- **Decision**: objeto `equipamientoDetalle` nuevo en el backend.
- **Rationale**: datos tipados y validables (decisión del usuario, 2026-12-16).
- **Alternatives**: JSON dentro de `equipamiento` (otros consumidores verían JSON); solo visual (no editable).

## R2. Soporte del backend
- **Decision**: asumir soporte; sin detección ni campos deshabilitados.
- **Rationale**: backend ya lo implementó (verificado 2026-12-16 contra su código, rama `CamposNuevos`); constitución V.
- **Alternatives**: detectar la clave y deshabilitar (código sin uso una vez desplegado).

## R3. Modal
- **Decision**: reusar `ParkEquipmentDialog` con `onEditar` opcional; eliminar `ParqueDetalleDialog`.
- **Rationale**: ya tiene título y grilla del diseño; lo usa la vista del socio.
- **Alternatives**: adaptar `ParqueDetalleDialog` (duplicaría el mismo layout).

## R4. Formato numérico
- **Decision**: `formatNumeroEsAr` para potencia, módulos y voltaje; ratio con 2 decimales fijos.
- **Rationale**: `Intl` es-AR no agrupa 4 cifras; `formatNumeroEsAr` recorta ceros y el diseño muestra `1,20`.
