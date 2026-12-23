# Research

## 1. Causa

- Decisión: tratar dos causas en el frontend.
- Evidencia: las vistas hacen `slice(-6)`, `slice(-12)` o todo sobre las filas existentes; con 6 o menos filas las tres vistas coinciden. `loadRegistrosDimmsPorRango` pide solo los últimos 12 períodos presentes en FusionSolar.
- Sin verificar: cuántos meses devuelve el backend real para cada fuente (ver quickstart, paso 1).

## 2. Fuente mensual del medidor principal

- Decisión: `GET /parques/{id}/medidor-principal/energia` sin `periodo` (una fila por mes, hora Argentina).
- Motivo: un solo pedido, todo el historial, mismos permisos (HINS_ADMIN/AGC) que el consolidado actual.
- Descartado: seguir con `consolidado` por mes (N pedidos, N crece con la antigüedad).
- La card KPI del mes sigue usando `consolidado`.

## 3. Ventana de meses

- Decisión: 6M = 6 meses y 1A = 12 meses que terminan en `periodoActual`; TODO = desde el menor entre inicio de operaciones y primer mes con dato, hasta `periodoActual`.
- Inicio: `inicioOperaciones`, o mes de `fechaPuestaEnMarcha`.
- Sin ningún dato en la ventana: serie vacía (estado "sin datos" actual).
- `periodoActual` se mantiene como lo calculan hoy las páginas (hora del servidor), para coincidir con la card del mes.

## 4. Falla de una fuente

- Decisión: error solo si fallan las dos; si falla una, se grafica la otra con un aviso.
- Motivo: hoy una falla de FusionSolar oculta todo el gráfico, contra el caso límite de la spec.

## 5. Legibilidad

- Etiquetas cortas "Mar 26" (el tooltip ya las expande a "Marzo 2026").
- Tooltip siempre activo en el gráfico comparativo (hoy se apaga con más de 12 barras, o 6 en móvil).
- Con muchos meses: ancho de barra automático y etiquetas del eje espaciadas.
- Sin dato = sin barra y "Sin dato" en tooltip; cero real = "0 kWh".
