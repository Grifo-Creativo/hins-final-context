# Data Model

## Cambios de tipos
- `CoberturaIngresos.recalculoPendiente?: boolean`.

## Reglas de esquema en la interfaz
| Regla | Antes | Ahora |
|---|---|---|
| Editar o eliminar | vigentes y futuros | todos |
| "Vigente desde" al editar | solo futuros | todos |
| `vigenteDesde` en el PATCH | si es FUTURA | si cambió |
| Unidad de franja | texto libre | vacío o `ARS/kWh` |

## Lógica pura nueva (`lib/esquema-franjas.ts`)
- `afectaIngresos(fechaNueva, hoy, fechaOriginal?)`: verdadero si alguna es una fecha válida menor o igual que hoy.
- `avisoBorrado({ esSocio, tieneAnterior })`:

| Anterior | Destino | Texto |
|---|---|---|
| sí | cualquiera | "El esquema anterior pasará a cubrir ese período y se recalcularán los ingresos." |
| no | parque | "Los días que queden sin esquema perderán sus ingresos." |
| no | socio | "En los días que queden sin esquema propio regirá el del parque y se recalcularán los ingresos." |
