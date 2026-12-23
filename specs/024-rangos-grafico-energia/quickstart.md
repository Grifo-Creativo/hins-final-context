# Quickstart: validación

1. Con sesión HINS Admin, anotar cuántos meses devuelven `/parques/{id}/energia` y `/parques/{id}/medidor-principal/energia` (pestaña de red o Swagger). Define qué barras deben tener dato.
2. `pnpm test && pnpm exec tsc --noEmit && pnpm lint && pnpm build`
3. `pnpm dev`, abrir Performance de un parque GDD, uno GDC y uno GDCV:
   - 6M: 6 meses. 1A: 12 meses. TODO: desde inicio de operaciones.
   - Meses sin dato: sin barra, tooltip "Sin dato".
   - 1D y 1M: igual que antes.
4. Repetir 1A y TODO con ancho móvil.
