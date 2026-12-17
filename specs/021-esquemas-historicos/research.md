# Research: Esquemas tarifarios históricos y retroactivos

Fuente: repositorio backend, `specs/028-recalculo-ingresos/` y `docs/openapi.json` (sin confirmar).

## 1. Acciones sobre históricos
- **Decision**: quitar la condición `estado !== "HISTORICA"` del historial y el bloqueo de "vigente desde".
- **Rationale**: el backend acepta cualquier esquema; las fechas inválidas responden 409 con mensaje.
- **Alternatives**: validar vecinos en el frontend (duplica reglas y el historial está paginado).

## 2. Envío de la fecha al editar
- **Decision**: `toUpdateDto` envía `vigenteDesde` solo si cambió, sea cual sea el estado.

## 3. Aviso de recálculo al guardar
- **Decision**: texto visible en el editor, sobre los botones, cuando la fecha nueva o la original es hoy o anterior. Sin diálogo extra.
- **Rationale**: informa antes de confirmar sin sumar un paso; un esquema futuro no tiene ingresos.
- **Alternatives**: segunda confirmación (más pasos).

## 4. Texto de borrado
- **Decision**: según haya un esquema anterior y según el destino. El historial viene del más reciente al más antiguo, así que hay anterior si `(page - 1) * limit + índice + 1 < total`.

## 5. Recálculo pendiente
- **Decision**: componente `RecalculoPendienteAlert`, alimentado por `cobertura.recalculoPendiente`, en las vistas de rendimiento y de ROI.
- **ROI**: su respuesta no trae el indicador; las dos páginas de ROI consultan además los KPIs de ingresos. Si esa consulta falla, no se muestra aviso.
- **Campo opcional** en el tipo: tolera un backend sin la spec 028.
- **Alternatives**: solo rendimiento (incumple SC-004); actualización en vivo (fuera de alcance).

## 6. Unidad de franja
- **Decision**: reemplazar el texto libre por un selector: "Según tarifa" o "ARS/kWh". Un valor guardado distinto se carga como "Según tarifa".
- **Rationale**: el backend responde 400 a cualquier otra unidad.
- **Riesgo**: al editar un esquema antiguo con otra unidad, esta se descarta al guardar.

## 7. Errores al editar
- **Decision**: `updateEsquemaAction` traduce la respuesta `null` (404: tarifa que ya no existe) igual que el alta. Los 400 y 409 muestran el mensaje del backend.

## 8. Página vacía en el diálogo de socio
- **Decision**: la ruta de tarifas del socio retrocede a la última página válida (`clampPage`), como `loadList` en el parque.
