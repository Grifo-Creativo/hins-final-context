# Quickstart: 022

Requisitos: backend en `:3000`, `npm run dev`, usuario administrador, parque con dos tarifas; una con dos versiones.

1. `npm test && npx tsc --noEmit && npm run lint && npm run build`.
2. Crear esquema: elegir tarifa → tres campos cargados.
3. Ajustar energía, cambiar fecha a la otra versión → energía se conserva, inyección cambia.
4. Guardar y reabrir → valores iguales a los mostrados.
5. Cambiar el precio en el catálogo → el esquema no cambia.
6. Repetir paso 2 en un socio GDCV.
