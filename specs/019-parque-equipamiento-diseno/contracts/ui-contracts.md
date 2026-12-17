# Contratos UI: 019

## Tarjeta del parque (GDD, GDCV)
- Orden: "Capacidad Instalada", "Potencia Acople", "Equipamiento", "Inicio de operaciones".
- "Equipamiento" truncado, texto completo en `title`.
- Botón: `ServerCrashIcon` + "Detalle de equipamiento" (también en vista socio).
- Botón de cámara sin cambios.

## Modal
- Título: `{nombreExterno ?? "Parque"} · Equipamiento`; sin badge.
- Grilla de 2 columnas, orden de [data-model.md](../data-model.md); valores largos con salto de línea.
- Pie: "Cerrar"; "Editar" (`PencilIcon`) solo con permiso → cierra modal y abre el panel.

## Panel "Editar datos del parque"
- Sección "Equipamiento" con los 10 campos; unidades `Wp`, `u.`, `V` como sufijo.
- Sin input de texto libre "Equipamiento".
- Errores junto a cada campo, asociados con `aria-describedby`.
