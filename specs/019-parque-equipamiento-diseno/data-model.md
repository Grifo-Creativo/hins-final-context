# Data Model: 019

## EquipamientoDetalle (pertenece a Parque, 0..1)

Todos los campos son opcionales y admiten `null`.

| Campo | Tipo | Validación en formulario | Presentación |
|---|---|---|---|
| fabricante | string | máx. 200 | texto |
| modelo | string | máx. 200 | texto |
| potenciaNominalWp | number | > 0 | `655 Wp` |
| cantidadModulos | number | entero > 0 | `1.496 u.` |
| tecnologiaCelda | string | máx. 200 | texto |
| inversores | string | máx. 200 | texto |
| estructuraMontaje | string | máx. 200 | texto |
| sistemaDcV | number | > 0 | `1.500 V` |
| ratioDcAc | number | > 0 | `1,20` |
| garantiaPotencia | string | máx. 200 | texto |

Ausente, vacío o solo espacios → `—` / `null`.

## Parque (cambios)
- `equipamientoDetalle?: EquipamientoDetalle | null` en `Parque` y `UpdateParqueDto`.
- `equipamiento` (texto libre) se conserva en el tipo, pero no se muestra ni se edita.

## Derivados
- Equipamiento en tarjeta: `[fabricante, modelo]` presentes unidos por espacio → `—`.
- Diff de edición: si algún campo cambió, se envía el objeto completo (vacíos como `null`); todos vacíos → `equipamientoDetalle: null`; sin cambios → clave omitida.
