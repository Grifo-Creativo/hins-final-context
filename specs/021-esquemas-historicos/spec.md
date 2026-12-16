# Feature Specification: Esquemas tarifarios históricos y retroactivos

**Feature Branch**: `021-esquemas-historicos`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Permitir editar y borrar esquemas tarifarios históricos y usar fechas pasadas en 'vigente desde', según la spec 028 del backend (recálculo de ingresos al cambiar esquemas)."

## Contexto

Hoy la interfaz no deja editar ni eliminar esquemas históricos y bloquea la fecha "vigente desde" salvo en los futuros. El sistema de origen levanta esas restricciones y, ante cada cambio de un esquema, recalcula en segundo plano los ingresos de los días afectados. Los cambios en las tarifas del parque no recalculan ingresos.

Cada esquema rige desde su "vigente desde" hasta el "vigente desde" del siguiente del mismo parque o socio.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Corregir o eliminar cualquier esquema (Priority: P1)

El administrador edita o elimina un esquema, sea histórico, vigente o futuro, incluida su fecha "vigente desde", y sabe antes de confirmar que los ingresos se van a recalcular.

**Why this priority**: es el pedido principal: corregir errores de carga del pasado.

**Independent Test**: editar el precio y la fecha de un esquema histórico y eliminar otro, en un parque y en un socio.

**Acceptance Scenarios**:

1. **Given** un esquema histórico, **When** el admin mira el historial, **Then** tiene las acciones de editar y eliminar.
2. **Given** un esquema histórico o vigente, **When** lo edita, **Then** puede cambiar "vigente desde".
3. **Given** la edición de un esquema pasado, **When** va a guardar, **Then** ve un aviso de que se recalcularán los ingresos de los días afectados.
4. **Given** la confirmación de borrado de un esquema con esquema anterior, **When** la lee, **Then** informa que el anterior pasará a cubrir ese período y que los ingresos se recalcularán.
5. **Given** la confirmación de borrado del único esquema de un parque, **When** la lee, **Then** informa que se quitarán los ingresos que no queden cubiertos.
6. **Given** una fecha repetida o fuera del orden respecto de los esquemas vecinos, **When** guarda, **Then** ve el motivo del rechazo y no pierde lo cargado.
7. **Given** un usuario AGC, **When** ve el historial, **Then** no tiene acciones.

---

### User Story 2 - Crear esquemas con fecha pasada (Priority: P1)

El administrador carga un esquema que rige desde una fecha pasada, incluso anterior a otros esquemas ya cargados.

**Why this priority**: parte del mismo pedido; permite completar períodos sin ingresos.

**Independent Test**: con dos esquemas cargados, crear uno con fecha intermedia y otro anterior a ambos.

**Acceptance Scenarios**:

1. **Given** esquemas desde 01-10 y 01-11, **When** crea uno desde 15-10, **Then** se guarda y el historial muestra los períodos resultantes.
2. **Given** una fecha pasada en el formulario, **When** va a guardar, **Then** ve el aviso de recálculo.
3. **Given** una fecha pasada, **When** la elige, **Then** los horarios precargados corresponden a esa fecha, sin pisar los que ya modificó.
4. **Given** una fecha igual a la de otro esquema, **When** guarda, **Then** ve un mensaje claro.

---

### User Story 3 - Saber que los ingresos se están actualizando (Priority: P2)

Quien consulta ingresos ve un aviso mientras hay un recálculo en curso.

**Why this priority**: sin el aviso, las cifras pueden parecer erróneas tras un cambio.

**Independent Test**: cambiar un esquema con ingresos y abrir el rendimiento del parque antes de que termine.

**Acceptance Scenarios**:

1. **Given** un recálculo pendiente, **When** el usuario abre los ingresos del parque, **Then** ve un aviso de que las cifras se están actualizando.
2. **Given** ningún recálculo pendiente, **When** los abre, **Then** no ve el aviso.

### Edge Cases

- Franja con unidad distinta de pesos por kWh: se rechaza; el formulario no debe permitir cargarla.
- Esquema antiguo cuya tarifa ya no existe o sin versión para esa fecha: la edición muestra el motivo del rechazo.
- Editar solo valores o horarios de un histórico, sin tocar la fecha: la fecha no cambia.
- Varios cambios seguidos: el aviso permanece hasta que termine el último.
- Eliminar el último registro de una página del historial: se muestra la página anterior.
- Socio: al eliminar su único esquema, vuelve a regir el del parque.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El administrador MUST poder editar y eliminar esquemas de cualquier estado, de parque y de socio.
- **FR-002**: "Vigente desde" MUST ser editable en cualquier esquema.
- **FR-003**: La interfaz MUST permitir cualquier fecha al crear; las fechas repetidas o fuera de orden las rechaza el sistema de origen y se muestran con su motivo.
- **FR-004**: Antes de guardar un cambio que afecte días pasados o el día actual, y antes de eliminar, la interfaz MUST informar que se recalcularán ingresos.
- **FR-005**: La confirmación de borrado MUST describir el efecto según exista o no un esquema anterior que cubra el período.
- **FR-006**: La interfaz MUST NOT esperar a que termine el recálculo para confirmar el guardado.
- **FR-007**: Las vistas de ingresos MUST avisar cuando hay un recálculo pendiente.
- **FR-008**: La unidad de las franjas MUST limitarse a pesos por kWh.
- **FR-009**: El rol AGC MUST seguir sin poder modificar esquemas.
- **FR-010**: La interfaz MUST NOT incluir historial ni detalle de recálculos; las vistas muestran los valores ya recalculados y, mientras haya uno pendiente, el aviso de FR-007.

### Key Entities

- **Esquema tarifario**: tres franjas con vigencia, de un parque o socio; estado histórico, vigente o futuro.
- **Recálculo de ingresos**: actualización en segundo plano provocada por un cambio de esquema; pendiente o terminada.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los esquemas del historial se pueden editar y eliminar por un administrador.
- **SC-002**: Un administrador corrige un precio histórico en menos de 1 minuto.
- **SC-003**: El 100% de los cambios que recalculan ingresos se advierten antes de confirmarse.
- **SC-004**: Mientras hay un recálculo pendiente, el 100% de las vistas de ingresos del parque lo indican.

## Assumptions

- Depende de la spec 028 del backend, hoy sin confirmar y no disponible en el servicio local.
- Se construye sobre la feature 020 (tarifas por parque), implementada y sin confirmar.
- El recálculo y su alcance los resuelve el backend; la interfaz no calcula montos ni días afectados.
- El aviso de recálculo se actualiza al recargar o volver a consultar; no hay actualización en vivo.
- Las tarifas del parque conservan sus reglas actuales, incluidas las versiones históricas no editables.
- Tipos de cambio sin cambios de interfaz.
