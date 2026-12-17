# Research: 023

## R1. Cómo reutilizar
**Decision**: extraer el cuerpo de las dos páginas de GDCV a componentes de servidor con prop `modelo`.
**Rationale**: las páginas hacen carga de datos y permisos; copiarlas duplicaría ~200 líneas y divergiría.
**Alternatives**: `export { default } from "../../gdcv/..."` (la insignia y las rutas quedarían en GDCV); copiar archivos (duplicación).

## R2. Rutas y pestañas
**Decision**: helper puro `lib/modelo-rutas.ts` (`baseModelo`, `rutaModelo`) usado por el encabezado; coincide con `buildParkNav` y `hrefForModelo`.
**Rationale**: hoy las pestañas y `isRoiView` tienen `/gdcv/...` fijo; es la fuente del enlace roto.

## R3. Tipo de modelo
**Decision**: ampliar los componentes de edición a `ModeloNegocio` (ya definido en `lib/api/types.ts`); `ModelBadge` ya acepta GDC.

## R4. Acciones sobre socios
**Decision**: sin cambios. Crear socio y esquemas usan `router.refresh()` y `revalidatePath` de `/gdc/tarifas` ya existe.
**Rationale**: no hay rutas `/gdcv` fijas en esas acciones.

## R5. Encabezado de capa (GdcHeader)
**Decision**: sin cambios; solo difiere de GdcvHeader en el flujo del socio, que no aplica a GDC.

## R6. Datos de ejemplo
**Decision**: se conserva la imagen de respaldo y el menú de descargas de GDCV (`gdcvParkDetails`, `gdcv-agc`), como hoy.
**Rationale**: equivale al comportamiento pedido ("mismas pantallas"). Es un dato de ejemplo ajeno al parque; fuera de alcance.

## R7. Portal del socio
**Decision**: fuera de alcance; el enlace de la tabla de socios sigue apuntando a `/gdcv/socio/...`.
