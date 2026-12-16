# API de parques: detalle de equipamiento (`equipamientoDetalle`)

**Para**: equipo backend · **Fecha**: 2026-12-16 · **Estado**: implementado en backend (rama `CamposNuevos`), pendiente de desplegar

## Por qué

El diseño del parque muestra diez datos técnicos de equipamiento y permite editarlos. Hoy la API solo tiene `equipamiento`, un texto libre de hasta 2000 caracteres. El front usa este campo en la tarjeta, el modal y la edición, y deja de mostrar el texto libre.

## Qué se pide

Agregar a cada parque un objeto opcional `equipamientoDetalle` (relación 0..1) y persistirlo.

| Campo | Tipo | Validación | Ejemplo |
|---|---|---|---|
| `fabricante` | string | máx. 200 | `"Canadian Solar"` |
| `modelo` | string | máx. 200 | `"HiKu7 CS7N-655MB-AG"` |
| `potenciaNominalWp` | number | > 0 | `655` |
| `cantidadModulos` | integer | > 0 | `1496` |
| `tecnologiaCelda` | string | máx. 200 | `"Mono PERC bifacial"` |
| `inversores` | string | máx. 200 | `"Huawei SUN2000-100KTL × 10"` |
| `estructuraMontaje` | string | máx. 200 | `"Fixed-tilt, aluminio anodizado"` |
| `sistemaDcV` | number | > 0 | `1500` |
| `ratioDcAc` | number | > 0 | `1.2` |
| `garantiaPotencia` | string | máx. 200 | `"30 años (80%)"` |

Todos los campos son opcionales y admiten `null`. Los números viajan como números JSON, sin unidad ni separador de miles.

El máximo de 200 caracteres es una propuesta; si backend necesita otro límite, avisar para igualarlo en el formulario.

## Endpoints

| Endpoint | Cambio |
|---|---|
| `GET /parques/{id}` | devuelve `equipamientoDetalle` |
| `GET /proyectos/{proyectoId}/parques` | devuelve `equipamientoDetalle` en cada parque |
| `PATCH /parques/{id}` | acepta y devuelve `equipamientoDetalle` |
| `POST /parques`, `PUT /parques/{id}/foto` | devuelven `equipamientoDetalle` (misma respuesta de parque); `POST` no necesita aceptarlo |

En el esquema: `ParqueResponseDto` y `UpdateParqueDto`.

## Reglas

1. **La respuesta incluye siempre la clave**: `"equipamientoDetalle": null` cuando no hay datos.
2. **Orden de despliegue**: backend antes o junto con el front.
3. **Semántica de `PATCH`**:
   - objeto → reemplaza el detalle completo (un campo ausente o `null` queda vacío);
   - `null` → borra el detalle;
   - clave omitida → no cambia nada.
4. **Errores**: valor inválido → `400`; permisos y códigos `401`, `403`, `404` iguales a los actuales del `PATCH`.
5. **`equipamiento` (texto libre) no se toca**: se mantiene y no se migra automáticamente.

## Ejemplos

Guardar:

```http
PATCH /parques/{id}
Content-Type: application/json

{
  "equipamientoDetalle": {
    "fabricante": "Canadian Solar",
    "modelo": "HiKu7 CS7N-655MB-AG",
    "potenciaNominalWp": 655,
    "cantidadModulos": 1496,
    "tecnologiaCelda": "Mono PERC bifacial",
    "inversores": "Huawei SUN2000-100KTL × 10",
    "estructuraMontaje": "Fixed-tilt, aluminio anodizado",
    "sistemaDcV": 1500,
    "ratioDcAc": 1.2,
    "garantiaPotencia": "30 años (80%)"
  }
}
```

La respuesta `200` es el parque completo, con `equipamientoDetalle` tal como quedó guardado.

Borrar:

```json
{ "equipamientoDetalle": null }
```

## Criterios de aceptación

- [ ] Un parque sin datos devuelve la clave con `null`.
- [ ] Guardar los diez campos y volver a consultar devuelve los mismos valores.
- [ ] Guardar solo algunos deja el resto en `null` u omitidos.
- [ ] Un `PATCH` sin la clave no altera el detalle.
- [ ] `null` borra el detalle.
- [ ] `cantidadModulos: 1.5`, `ratioDcAc: 0` o un texto de 201 caracteres devuelven `400`.
- [ ] El Swagger / OpenAPI refleja el campo nuevo.
