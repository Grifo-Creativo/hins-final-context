# Data Model: 023

Sin entidades ni endpoints nuevos.

- **ModeloNegocio** (existente): `GDD | GDC | GDCV`. Decide la ruta base (`/gdd`, `/gdc`, `/gdcv`).
- **Parque / Socio** (existentes): se consultan igual para GDC y GDCV.

## Reglas
- GDC y GDCV: tabla de socios según permisos (`puedeVerSocios`) y edición según `puedeEditarParque`.
- GDD: sin socios (sin cambios).
