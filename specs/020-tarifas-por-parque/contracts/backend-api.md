# Contrato consumido

| Método y ruta | Roles | Errores |
|---|---|---|
| GET `/parques/:parqueId/tarifas?nombre&page&limit` | HINS_ADMIN, AGC | 404 parque |
| POST `/parques/:parqueId/tarifas` | HINS_ADMIN | 400, 404, 409 versión duplicada o fecha no posterior |
| PATCH `/parques/:parqueId/tarifas/:id` | HINS_ADMIN | 400, 404, 409 histórica o fuera de orden |
| DELETE `/parques/:parqueId/tarifas/:id` | HINS_ADMIN | 404, 409 |
| GET `/parques/:parqueId/bandas-horarias?fecha=YYYY-MM-DD` | HINS_ADMIN, AGC | 400, 404 |

`/tarifas` deja de existir. Las rutas de esquemas y tarifa efectiva no cambian; un `tarifaNombre` ajeno al catálogo del parque responde 404.

```json
{
  "fecha": "2026-12-16",
  "origen": "HABITUAL",
  "esquemaId": null,
  "bandas": [
    { "tipo": "RESTO", "horaInicio": "05:00", "horaFin": "18:00" },
    { "tipo": "PICO", "horaInicio": "18:00", "horaFin": "23:00" },
    { "tipo": "VALLE", "horaInicio": "23:00", "horaFin": "05:00" }
  ]
}
```
