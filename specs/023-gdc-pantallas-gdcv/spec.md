# Feature Specification: Pantallas de GDC iguales a GDCV

**Feature Branch**: `Ediciones`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "Un parque de modelo GDC debe mostrar las mismas pantallas de Performance y Retorno de inversión que GDCV (ficha del parque, energía, ingresos, tabla de socios), reutilizando las de GDCV; hoy /gdc/performance y /gdc/roi son marcadores de posición sin ficha. GDC es igual que GDCV en funcionalidad (tiene socios); GDD es dueño único y no tiene socios. La ficha, la edición del parque y la edición de ROI deben aceptar el modelo GDC con su insignia. Los enlaces y rutas deben quedarse en /gdc."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Performance completa de un parque GDC (Priority: P1)

Un administrador o AGC abre la Performance de un parque convertido a GDC y ve lo mismo que en GDCV: ficha del parque con foto y equipamiento, energía generada, ingresos y tabla de socios, con la insignia GDC.

**Why this priority**: Hoy solo ve "próximamente" y un botón a Mantenimiento; no puede operar el parque.

**Independent Test**: Abrir `/gdc/performance` de un parque con datos y comparar con el mismo parque visto como GDCV.

**Acceptance Scenarios**:

1. **Given** un parque GDC, **When** se abre su Performance, **Then** se ven ficha, energía, ingresos y socios con los mismos datos que mostraría GDCV.
2. **Given** esa pantalla, **When** se observan encabezado y ficha, **Then** la insignia dice GDC.
3. **Given** un usuario sin permiso para ver socios, **When** abre la pantalla, **Then** no ve la tabla de socios ni sus ingresos, igual que en GDCV.
4. **Given** una falla al cargar un bloque, **When** se abre la pantalla, **Then** solo ese bloque muestra error y el resto sigue visible.

---

### User Story 2 - Retorno de inversión de un parque GDC (Priority: P1)

El mismo usuario abre Retorno de inversión de un parque GDC y ve la vista de GDCV, con el cambio de moneda y el aviso de ingresos en actualización.

**Why this priority**: Es la otra pantalla que hoy es marcador de posición.

**Independent Test**: Abrir `/gdc/roi` y comparar con GDCV.

**Acceptance Scenarios**:

1. **Given** un parque GDC con datos de ROI, **When** se abre Retorno de inversión, **Then** se muestra igual que en GDCV, con insignia GDC.
2. **Given** un parque GDC sin datos de ROI completos, **When** se abre, **Then** aparece el mismo aviso de datos faltantes que en GDCV.

---

### User Story 3 - Editar el parque y su ROI en GDC (Priority: P2)

Un administrador o AGC edita datos del parque, foto y ROI desde un parque GDC con el mismo menú que GDCV.

**Why this priority**: Sin esto la ficha se vería pero no se podría corregir.

**Independent Test**: Editar un dato del parque y del ROI desde `/gdc/...` y comprobar que se guardan y se reflejan.

**Acceptance Scenarios**:

1. **Given** un usuario con permiso, **When** abre el menú de la ficha, **Then** puede editar parque, foto y ROI, con insignia GDC en cada formulario.
2. **Given** un usuario sin permiso de edición, **When** abre la ficha, **Then** no ve el menú de edición.

---

### User Story 4 - Navegación y acciones sobre socios dentro de GDC (Priority: P2)

Al crear, editar socios o cambiar sus tarifas desde un parque GDC, el usuario permanece en `/gdc/...` y ve la pantalla actualizada.

**Why this priority**: Una acción que refresque solo las rutas de GDCV dejaría datos viejos en GDC.

**Independent Test**: Crear un socio en un parque GDC y ver que aparece sin recargar manualmente.

**Acceptance Scenarios**:

1. **Given** un parque GDC, **When** se crea un socio, **Then** aparece en la tabla de `/gdc/performance`.
2. **Given** las pestañas Performance y ROI, **When** se cambia de una a otra, **Then** la URL sigue en `/gdc/...` y conserva el proyecto.
3. **Given** el menú lateral y el botón de Mantenimiento, **When** se usan, **Then** llevan a rutas `/gdc/...`.

---

### Edge Cases

- Parque GDD: sigue sin tabla de socios y sin cambios.
- Parque GDC sin socios: tabla vacía con el mismo mensaje que en GDCV.
- Proyecto sin parque o inexistente: mismo mensaje que hoy.
- Parque GDCV: sin cambios de comportamiento ni de URL.
- Descargas del encabezado y datos de ejemplo de GDCV: no deben mostrar datos de otro parque en GDC.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La Performance de GDC MUST mostrar las mismas secciones que la de GDCV: ficha, energía, ingresos y socios.
- **FR-002**: El Retorno de inversión de GDC MUST mostrar el mismo contenido que el de GDCV.
- **FR-003**: Las pantallas, ficha y formularios de edición de parque, foto y ROI MUST aceptar el modelo GDC y mostrar su insignia.
- **FR-004**: Las URL, pestañas, enlaces del menú y botones de GDC MUST permanecer en `/gdc/...`.
- **FR-005**: Crear o editar socios, tarifas y esquemas desde GDC MUST actualizar las pantallas de `/gdc/...`.
- **FR-006**: Los permisos de ver socios, editar parque y editar ROI MUST ser los mismos que en GDCV.
- **FR-007**: GDD MUST seguir sin socios y GDCV sin cambios.
- **FR-008**: Las pantallas de GDC y GDCV MUST compartir el mismo código, sin duplicarlo.
- **FR-009**: Mantenimiento, Tarifas y Costos de GDC MUST seguir funcionando como hoy.

### Key Entities

- **Proyecto**: tiene un modelo (GDD, GDC o GDCV) que decide su ruta.
- **Parque**: unidad con ficha, energía, ingresos y ROI.
- **Socio**: participante de un parque GDC o GDCV; no existe en GDD.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En un parque GDC, el 100% de las secciones de Performance y ROI de GDCV están disponibles.
- **SC-002**: Ningún enlace de las pantallas GDC lleva a `/gdcv` o `/gdd`.
- **SC-003**: Un administrador edita parque, foto y ROI de un parque GDC con el mismo número de pasos que en GDCV.
- **SC-004**: Un socio creado en GDC aparece en la tabla sin recargar manualmente.

## Assumptions

- GDC y GDCV tienen la misma funcionalidad; solo cambian la insignia y la ruta.
- El portal del socio (acceso por código y "Mi espacio") queda en sus rutas actuales y fuera de alcance.
- Los datos salen del parque, sin importar el modelo.
- Backend sin cambios: no hay regla de socios por modelo ni endpoint de conversión.
- Mantenimiento, Tarifas y Costos de GDC ya funcionan y no cambian.
