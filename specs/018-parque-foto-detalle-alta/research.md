# Research: Foto y detalle del parque, y alta con potencia e inicio de operaciones

## R1 — Cómo abrir el panel "Editar datos del parque" desde la tarjeta

- **Decision**: La tarjeta del parque monta su propia instancia de `EditarParqueSheet` (y de `AvisoGuardado`) dentro de un componente cliente nuevo `ParqueTarjeta`. "Editar" del modal de detalle cierra el modal y abre esa instancia.
- **Rationale**: Hoy el panel vive en `ParqueAccionesMenu` (encabezado) y la tarjeta está en otra rama del árbol (`ParkPerformanceView` / `GdcvPerformanceView`). Montar otra instancia del mismo componente no duplica lógica, no requiere contexto compartido y nunca hay dos paneles abiertos a la vez (cada uno es modal). Tras guardar, `router.refresh()` ya actualiza encabezado y tarjeta.
- **Alternatives considered**: (a) Contexto React `ParqueEdicionProvider` envolviendo encabezado y vista: más piezas y cambios en ambas páginas solo para compartir un booleano. (b) Query param `?editar=parque` leído por el encabezado: acopla navegación a estado de UI y ensucia el historial.

## R2 — Reutilizar la lógica de cambio de foto

- **Decision**: Extraer de `EditarParqueSheet` el envío `PUT /api/parques/{id}/foto` a una función `subirFotoParque(parqueId, archivo)` en `lib/foto-parque.ts` que devuelve `{ ok: true, fotoUrl } | { ok: false, error }`. Extraer de `FotoParqueField` la selección/validación/preview a un hook `useSeleccionFoto()` en `hooks/use-seleccion-foto.ts`. El panel de edición y el nuevo `FotoParqueDialog` usan ambos.
- **Rationale**: Cumple "debe reutilizarse" y el principio IV (patrón usado más de una vez → compartido). `validarArchivoFoto` y `TIPOS_FOTO_PERMITIDOS` ya están en `lib/foto-parque.ts`; los mensajes y límites quedan idénticos.
- **Alternatives considered**: Reutilizar `FotoParqueField` tal cual dentro del modal: su diseño es una fila compacta con miniatura 48 px y botón "Cambiar", no coincide con la maqueta (preview grande + "Seleccionar otra imagen").

## R3 — "Quitar foto"

- **Decision**: No se muestra (clarificación 2026-12-08). El backend no expone borrado de foto (`/api/parques/[id]/foto` solo tiene GET y PUT).
- **Rationale**: Decisión del usuario; evita cambio de backend.

## R4 — Datos del modal "Detalle"

- **Decision**: Nuevo `ParqueDetalleDialog` alimentado por el `Parque` real: tipo, inicio de operaciones (`inicioOperaciones` o, si falta, `fechaPuestaEnMarcha`), capacidad instalada, potencia de acople, equipamiento, N° de medidor; vacíos → "—" (`formatNullable`). Botones "Cerrar" y, si `puedeEditar`, "Editar". Formateo en una función pura `parqueToDetalleItems(parque)` en `lib/park-details-metrics.ts` (testeada).
- **Rationale**: En las vistas GDD/GDCV la tarjeta hoy no muestra ningún botón (no reciben `equipmentDetail`); el modal de equipamiento existente usa datos mock. El detalle técnico de equipamiento del mock no se muestra para parques reales (no hay fuente real); el campo "Equipamiento" del parque sí.
- **Vista socio (`SocioEnergyView`)**: sigue usando `ParkEquipmentDialog` con su mock; solo cambia el texto del botón a "Detalle" para consistencia. Sin "Editar" (socio no edita).
- **Alternatives considered**: Ampliar `ParkEquipmentDialog` con props opcionales de parque y acciones: mezcla mock y datos reales en un mismo componente.

## R5 — Botón de cámara sobre la foto

- **Decision**: `ParkDetailsCard` acepta `onCambiarFoto?: () => void` y `onDetalle?: () => void`. Si `onCambiarFoto` existe, renderiza un `Button` `size="icon"`, `variant="outline"`, posicionado `absolute top-3 right-3` sobre la imagen, con `aria-label="Cambiar foto del parque"` e icono `CameraIcon`. Si `onDetalle` existe, renderiza el botón "Detalle" al pie (prioridad sobre `equipmentDetail`).
- **Rationale**: La tarjeta sigue siendo presentacional; la decisión de permisos (`puedeEditarParque`) se toma en el servidor y llega como prop.

## R6 — Persistir potencia e inicio de operaciones al crear

- **Decision**: `createProyectoAction` recibe además `parque: { potenciaTotalKwp: number; inicioOperaciones: "YYYY-MM" }`. Crea el parque con `potenciaTotalKwp` y `fechaPuestaEnMarcha = "YYYY-MM-01"`. Si la respuesta trae un `inicioOperaciones` distinto del elegido (o no lo trae), hace `PATCH /parques/{id}` con `{ inicioOperaciones }`. Si ese PATCH falla, se informa como `parqueError` ("El proyecto se creó, pero no se pudo guardar el inicio de operaciones: …").
- **Rationale**: `CreateParqueDto` del contrato actual no incluye `inicioOperaciones` y la spec 016 marcó `fechaPuestaEnMarcha` como deprecado para escritura; no se sabe si el backend deriva uno del otro. Enviar campos desconocidos en el POST podría ser rechazado por validación estricta. El PATCH condicional garantiza el resultado sin depender de ese detalle y no hace llamada extra si el backend ya lo deriva.
- **Alternatives considered**: Agregar `inicioOperaciones` al POST: requiere confirmar soporte en backend (puede adoptarse luego quitando el PATCH).

## R7 — Validación del alta

- **Decision**: Nuevo módulo puro `lib/nuevo-proyecto.ts`: estado del formulario, `validarNuevoProyecto`, `nuevoProyectoADtos` (proyecto + parque). Potencia con `parseNumeroEsAr` y la misma regla que la capacidad del panel (obligatoria, número, > 0). Años con `aniosDisponibles` y meses con `MESES` de `lib/parque-edicion.ts`; por defecto mes/año actuales (hora local).
- **Rationale**: Principio III (lógica testeable fuera del componente) y consistencia con el panel de edición. Las validaciones actuales del diálogo (nombre, ubicación, tipo, medidor GDD) migran al módulo sin cambiar mensajes.

## R8 — Tests

- **Decision**: Vitest en `environment: node` (sin DOM): tests para `lib/nuevo-proyecto.ts`, `parqueToDetalleItems`, `subirFotoParque`, `resolverSeleccionFoto` (función pura con la lógica del hook de selección de foto) (fetch mockeado) y `createProyectoAction` (API mockeada: con y sin PATCH, error de PATCH). Componentes sin tests unitarios (exentos por principio III); se validan con `quickstart.md`.
