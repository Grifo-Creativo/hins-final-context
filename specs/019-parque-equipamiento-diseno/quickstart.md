# Quickstart: validar 019

## Automático
```bash
npm test
npm run lint
npm run build
```

## Manual (`npm run dev`, backend con `equipamientoDetalle` levantado, usuario HINS Admin o AGC)
1. `/gdd/performance` y `/gdcv/performance`: comparar tarjeta con [ui-contracts.md](./contracts/ui-contracts.md): 4 datos, formato "30.000 kWp" / "Junio 2025", botón.
2. Pulsar "Detalle de equipamiento": título, 10 campos (con `—` sin datos), "Cerrar" y "Editar".
3. "Editar": 10 campos habilitados, sin texto libre; cambiar el nombre y guardar no altera el equipamiento.
4. Vista del socio: mismo botón, modal sin "Editar".
5. Usuario sin permiso: sin "Editar".

## Carga de datos ([backend-contract.md](./contracts/backend-contract.md))
6. Cargar los 10 campos, guardar: modal y tarjeta actualizados.
7. Borrar los 10, guardar: modal todo `—`.
8. Cantidad de módulos `1,5` o ratio `0`: error junto al campo.
