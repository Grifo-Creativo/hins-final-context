# Contrato consumido: energía mensual del medidor principal

`GET /parques/{parqueId}/medidor-principal/energia` (sin `periodo`)

Fuente: `docs/openapi.json` (`EnergiaMedidorDto`). Campos usados:

```json
[{ "periodo": "2026-03", "energiaExportadaKwh": 1234.5 }]
```

| Respuesta | Tratamiento |
|---|---|
| 200 | lista (puede venir vacía) |
| 404 | sin medidor principal: lista vacía |
| 401 | redirigir a login |
| 403 u otro error | fuente en error; se grafica FusionSolar |
