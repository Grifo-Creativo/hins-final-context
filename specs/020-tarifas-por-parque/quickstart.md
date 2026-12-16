# Quickstart

## Preparación
1. Backend con spec 027 (rama `CamposNuevos`), migración aplicada tras un backup, y servicio reiniciado.
2. Comprobar: `curl -s -o /dev/null -w '%{http_code}' $HINS_API_BASE_URL/parques/x/bandas-horarias` responde 401 (no 404).
3. `npm run dev`; verificación: `npm test && npm run lint && npm run build`.

## Escenarios
| # | Pasos | Esperado |
|---|---|---|
| 1 | Admin: misma tarifa en dos parques, cambiar una | La otra no cambia |
| 2 | Parque sin esquema: "Crear esquema" | 05:00–18:00, 18:00–23:00, 23:00–05:00 precargados |
| 3 | Parque con horarios propios: "Crear esquema" | Sus horarios |
| 4 | Cambiar un horario y luego "vigente desde" | El cambio se conserva |
| 5 | Socio sin / con esquema propio: "Crear esquema" | Horarios del parque / del socio |
| 6 | Parque sin tarifas: intentar crear esquema | Mensaje que pide crear una tarifa |
| 7 | AGC en la sección | Lectura sin acciones |
| 8 | Menú principal y `/main/tarifas` | Sin ítem; 404 |
| 9 | Paginar catálogo e historial | Cada uno conserva su página |
| 10 | Borrar versión histórica | Sin acciones disponibles |
