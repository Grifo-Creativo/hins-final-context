# Quickstart: 023

Requisitos: backend en `:3000`, `npm run dev`, usuario administrador, proyecto con modelo GDC y parque con datos.

1. `npm test && npx tsc --noEmit && npm run lint && npm run build`.
2. `/gdc/performance?proyectoId=…`: ficha, energía, ingresos, socios, insignia GDC.
3. Pestaña ROI: URL `/gdc/roi`; cambiar moneda mantiene la ruta.
4. Menú de la ficha: editar parque, foto y ROI; guardar y ver el cambio.
5. Crear un socio: aparece en la tabla sin recargar.
6. Menú lateral y botón de Mantenimiento: rutas `/gdc/...`.
7. Con un proyecto GDCV y otro GDD: sin cambios.
