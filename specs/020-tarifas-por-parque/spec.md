# Feature Specification: Tarifas por parque y horarios precargados

**Feature Branch**: `020-tarifas-por-parque`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Ahora las tarifas son por parque, no se usan más tarifas generales; luego, cuando se entra a definir, ya debe traer precargados los horarios; usamos el término propia en el parque ahora, ya que no hereda de las generales, que dejaron de existir. Para obtener las franjas horarias, revisar el endpoint de bandas horarias del parque. Todo está actualizado en el swagger del backend."

## Contexto

Hoy existe un catálogo de tarifas general, administrado desde el menú principal y compartido por todos los parques. El sistema de origen lo reemplaza por un catálogo propio de cada parque y agrega la consulta de las bandas horarias (Resto, Pico, Valle) de un parque, tenga o no un esquema definido.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Administrar las tarifas de cada parque (Priority: P1)

El administrador entra a la sección de tarifas de un parque y allí crea, edita, versiona y elimina las tarifas de ese parque. Deja de existir la pantalla de tarifas generales.

**Why this priority**: sin catálogo del parque no se puede definir ningún esquema, y la pantalla general deja de funcionar.

**Independent Test**: cargar una tarifa con el mismo nombre en dos parques con valores distintos, modificar una y comprobar que la otra no cambia.

**Acceptance Scenarios**:

1. **Given** un admin en la sección de tarifas de un parque, **When** crea una tarifa, **Then** aparece en la lista de ese parque y en ningún otro.
2. **Given** un parque sin tarifas, **When** el admin abre la sección, **Then** ve un estado vacío que invita a crear la primera tarifa del parque antes de definir el esquema.
3. **Given** un usuario AGC, **When** abre la sección, **Then** ve las tarifas del parque sin acciones de crear, editar ni eliminar.
4. **Given** el menú principal, **When** cualquier usuario lo abre, **Then** no hay acceso a tarifas generales.
5. **Given** una tarifa en uso por un esquema, **When** el admin intenta eliminarla, **Then** ve un mensaje claro que explica por qué no se puede.

---

### User Story 2 - Definir el esquema con los horarios ya cargados (Priority: P1)

Al abrir el formulario para definir un esquema, el administrador encuentra los horarios de Resto, Pico y Valle ya completos y solo los cambia si lo necesita.

**Why this priority**: es el pedido explícito; evita cargar a mano horarios que casi siempre son los mismos.

**Independent Test**: abrir el formulario en un parque sin esquema y en uno con horarios propios, y comparar los horarios precargados.

**Acceptance Scenarios**:

1. **Given** un parque sin esquema, **When** el admin abre el formulario, **Then** los tres rangos aparecen completos con los horarios habituales que informa el sistema.
2. **Given** un parque con esquema vigente con horarios distintos de los habituales, **When** abre el formulario, **Then** aparecen los horarios de ese esquema.
3. **Given** horarios precargados, **When** el admin los modifica y guarda, **Then** se guardan los modificados.
4. **Given** el admin ya modificó un horario, **When** cambia la fecha "vigente desde", **Then** su modificación no se pierde.
5. **Given** un fallo al obtener los horarios, **When** se abre el formulario, **Then** ve un aviso y puede cargarlos a mano.
6. **Given** un esquema existente, **When** lo edita, **Then** ve los horarios guardados en ese esquema.

---

### User Story 3 - Términos sin herencia general (Priority: P2)

En el parque, la interfaz presenta las tarifas como propias del parque y no menciona tarifas generales ni herencia desde ellas.

**Why this priority**: evita que el usuario crea que existe un nivel general que ya no existe.

**Independent Test**: recorrer la sección de tarifas del parque, el formulario de esquema y la vista efectiva buscando referencias a tarifas generales.

**Acceptance Scenarios**:

1. **Given** la sección de tarifas de un parque, **When** el usuario la recorre, **Then** ningún texto sugiere que el parque toma valores de un nivel general.
2. **Given** el formulario de franja, **When** se muestran los valores opcionales, **Then** los campos se llaman "Energía", "Inyección" y "Unidad", y el vacío indica "Según tarifa".
3. **Given** una vista de tarifa efectiva, **When** se muestra el origen de un valor, **Then** dice "Ajustado en franja" o "Tarifa".
4. **Given** un socio sin esquema propio, **When** ve sus tarifas, **Then** sigue viendo que hereda del parque.

### Edge Cases

- Parque sin tarifas: no se puede guardar un esquema; el mensaje indica crear primero una tarifa en ese parque.
- Valle cruza la medianoche (23:00–05:00): se precarga como una sola franja y la validación de 24 horas la acepta.
- Parque sin tarifa vigente en la fecha consultada: la vista lo informa; no se muestran valores de otro origen.
- Cambio de parque con el formulario abierto o navegación entre parques: nunca se ofrecen tarifas u horarios de otro parque.
- Avisos de ingresos que hoy remiten a las tarifas: deben remitir a las del parque correspondiente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST permitir al administrador listar, crear, editar, versionar y eliminar las tarifas dentro de cada parque, con las reglas actuales de vigencia y estados.
- **FR-002**: El rol AGC MUST poder consultar las tarifas del parque sin modificarlas.
- **FR-003**: El sistema MUST eliminar la pantalla y los accesos de tarifas generales.
- **FR-004**: El formulario de esquema MUST ofrecer solo tarifas del catálogo del parque (también para los socios de ese parque).
- **FR-005**: Al crear un esquema, el formulario MUST venir con inicio y fin de las tres franjas precargados con las bandas horarias del parque para la fecha correspondiente (hoy si no hay fecha elegida).
- **FR-006**: La interfaz MUST NOT tener horarios habituales escritos por su cuenta; los obtiene del sistema de origen.
- **FR-007**: La precarga MUST NOT sobrescribir horarios que el usuario ya modificó.
- **FR-008**: La edición de un esquema MUST mostrar los horarios guardados en él.
- **FR-009**: La interfaz MUST NOT presentar valores del parque como heredados de tarifas generales.
- **FR-009a**: Las tarifas del parque son las "propias" del parque. En las franjas, los valores opcionales MUST rotularse "Energía", "Inyección" y "Unidad" (vacío: "Según tarifa"), y su origen "Ajustado en franja" o "Tarifa", sin usar "Propio" ni "Catálogo".
- **FR-010**: La herencia del socio respecto del parque MUST mantenerse visible como hoy.
- **FR-011**: Los errores del sistema de origen (tarifa en uso, fecha no válida, tarifa inexistente en el parque) MUST mostrarse con mensajes comprensibles.

### Key Entities

- **Tarifa de parque**: nombre, valor de energía, valor de inyección, unidad y vigencia; pertenece a un único parque.
- **Esquema tarifario**: tres franjas con fecha de vigencia, de un parque o de un socio.
- **Banda horaria**: tipo, hora de inicio y hora de fin, y si proviene del esquema del parque o es la habitual.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un administrador define el esquema de un parque con horarios habituales sin escribir ningún horario (0 de 6 campos de hora).
- **SC-002**: El 100% de las tarifas visibles y seleccionables en un parque pertenecen a ese parque.
- **SC-003**: No queda ningún acceso ni texto que remita a tarifas generales.
- **SC-004**: Un administrador crea la primera tarifa y el primer esquema de un parque en menos de 3 minutos sin salir de la sección de tarifas del parque.

## Assumptions

- El sistema de origen con tarifas por parque y bandas horarias estará disponible al implementar y probar. A la fecha está en el repositorio del backend sin confirmar y el servicio local en ejecución todavía no lo expone.
- La migración de las tarifas existentes la resuelve el backend; la interfaz no migra datos.
- El esquema propio de socio se mantiene: usa tarifas del catálogo de su parque y hereda del parque si no tiene esquema.
- Las bandas son por parque; para un socio con esquema vigente propio se precargan sus horarios, y si no, las del parque.
- El acceso "Partir de la tarifa efectiva" se conserva.
- Costos y tipos de cambio quedan fuera del alcance.
