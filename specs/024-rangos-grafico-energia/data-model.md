# Data Model

## EnergiaMedidorMensual

| Campo | Tipo | Regla |
|---|---|---|
| periodo | `YYYY-MM` | filas sin período válido se descartan |
| energiaExportadaKwh | número o null | decimales en texto se convierten; no numérico = null |

## Estado de la fuente medidor

`ok` (lista, puede estar vacía) · `error`. Parque sin medidor (404) = `ok` con lista vacía.

## PuntoRango

| Campo | Regla |
|---|---|
| label | "Mmm AA" |
| dimmsKwh | valor del medidor o null |
| huaweiKwh | `energiaMesKwh` de FusionSolar o null |

Un punto por cada mes calendario de la ventana, en orden ascendente, sin huecos ni repetidos.

## Ventana

| Rango | Primer mes | Último mes |
|---|---|---|
| 6m | actual − 5 | actual |
| 1a | actual − 11 | actual |
| todo | menor(inicio, primer dato) | actual |
