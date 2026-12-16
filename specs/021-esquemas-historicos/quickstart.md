# Quickstart

## Preparación
1. Feature 020 confirmada. Backend con specs 027 y 028 migrado (con backup previo) y reiniciado.
2. `npm test && npm run lint && npm run build`; luego `npm run dev`.

## Escenarios
| # | Pasos | Esperado |
|---|---|---|
| 1 | Admin: editar precio de un esquema histórico | Aviso de recálculo; se guarda |
| 2 | Cambiar su "vigente desde" sin cruzar vecinos | Se guarda; historial actualizado |
| 3 | Cambiarla a una fecha repetida o cruzando un vecino | Mensaje del backend; formulario intacto |
| 4 | Crear con fecha intermedia y con fecha anterior a todos | Se guardan |
| 5 | Editar un esquema futuro dejando fecha futura | Sin aviso de recálculo |
| 6 | Borrar con anterior; borrar el único del parque; borrar el único de un socio | Los tres textos |
| 7 | Tras un cambio, abrir rendimiento y ROI | Aviso mientras está pendiente; luego desaparece |
| 8 | AGC | Sin acciones |
| 9 | Borrar el único registro de la página 2 del historial de un socio | Vuelve a la página 1 |
