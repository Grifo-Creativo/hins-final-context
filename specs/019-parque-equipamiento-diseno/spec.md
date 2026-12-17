# Feature Specification: Tarjeta y detalle de equipamiento del parque según diseño

**Feature Branch**: `019-parque-equipamiento-diseno`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Alinear tarjeta y modal de equipamiento del parque con el diseño. Actualmente el sistema implementado difiere del diseño aprobado en los datos de la tarjeta, el botón de detalle y el contenido del modal. Lo correcto es el diseño."

## Contexto

La feature 018 definió la tarjeta del parque y su modal "Detalle" de forma distinta al diseño aprobado. Esta feature los alinea con el diseño, que es la referencia válida, y reemplaza lo que la 018 estableció sobre el botón y el modal de detalle (FR-009 y FR-010, User Story 2).

Los datos técnicos de equipamiento que muestra el diseño ya están disponibles en el servicio de datos (campos agregados por backend). El texto libre "Equipamiento" anterior deja de mostrarse y de editarse; se conserva guardado, sin migrar.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver los datos clave del parque en la tarjeta (Priority: P1)

Un usuario abre el rendimiento de un parque (GDD o GDCV) y ve en la tarjeta, debajo de la foto, los cuatro datos del diseño: Capacidad Instalada, Potencia Acople, Equipamiento e Inicio de operaciones.

**Why this priority**: Es la diferencia más visible con el diseño.

**Independent Test**: Abrir un parque con todos los datos cargados y comparar etiquetas, orden y formato con el diseño.

**Acceptance Scenarios**:

1. **Given** un parque con datos cargados, **When** el usuario mira la tarjeta, **Then** ve en este orden "Capacidad Instalada", "Potencia Acople", "Equipamiento" e "Inicio de operaciones".
2. **Given** un parque de 30000 kWp que inició en junio de 2025, **When** mira la tarjeta, **Then** ve "30.000 kWp" y "Junio 2025".
3. **Given** un equipamiento cuyo texto no entra en el espacio disponible, **When** mira la tarjeta, **Then** se recorta con puntos suspensivos y fabricante y modelo completos se ven en el modal.
4. **Given** un dato sin cargar, **When** mira la tarjeta, **Then** ve "—".

---

### User Story 2 - Consultar el detalle de equipamiento (Priority: P1)

Al pie de la tarjeta, el usuario pulsa "Detalle de equipamiento" y ve el modal "{Nombre del parque} · Equipamiento" con diez datos técnicos en dos columnas, con los botones "Cerrar" y, si tiene permiso, "Editar".

**Why this priority**: Es la otra diferencia principal con el diseño.

**Independent Test**: Abrir el modal desde un parque y comparar título, botón, campos y orden con el diseño.

**Acceptance Scenarios**:

1. **Given** la tarjeta del parque, **When** el usuario mira su pie, **Then** ve el botón "Detalle de equipamiento" con el icono de equipo del diseño.
2. **Given** el botón, **When** lo pulsa, **Then** se abre el modal titulado "{Nombre del parque} · Equipamiento", sin distintivo GDD/GDCV.
3. **Given** el modal abierto, **When** el usuario lo mira, **Then** ve en este orden: Fabricante, Modelo, Potencia nominal, Cantidad de módulos, Tecnología celda, Inversores, Estructura de montaje, Sistema DC, Ratio DC/AC, Garantía de potencia.
4. **Given** datos cargados, **When** abre el modal, **Then** ve los números en formato argentino con su unidad (ej. "655 Wp", "1.496 u.", "1.500 V", "1,20").
5. **Given** datos sin cargar, **When** abre el modal, **Then** cada uno muestra "—".
6. **Given** un usuario con permiso de edición, **When** pulsa "Editar", **Then** el modal se cierra y se abre el panel "Editar datos del parque".
7. **Given** la vista del socio, **When** mira la tarjeta y abre el detalle, **Then** ve el mismo texto e icono de botón y no tiene "Editar".

---

### User Story 3 - Cargar los datos de equipamiento (Priority: P2)

Un usuario con permiso de edición carga o corrige los diez datos técnicos desde el panel "Editar datos del parque".

**Why this priority**: Sin carga, el modal queda vacío.

**Independent Test**: Cargar los diez datos, guardar y verificar que modal y tarjeta los muestran tras recargar.

**Acceptance Scenarios**:

1. **Given** un usuario con permiso de edición, **When** abre el panel, **Then** ve los diez campos precargados y ya no ve el campo de texto libre "Equipamiento".
2. **Given** un valor numérico inválido, cero o negativo, **When** intenta guardar, **Then** ve un error junto al campo y no se guarda.
3. **Given** datos válidos, **When** guarda, **Then** tarjeta y modal muestran los valores nuevos sin recargar manualmente.
4. **Given** el usuario borra los diez campos y guarda, **When** abre el modal, **Then** todos muestran "—".

### Edge Cases

- Fabricante sin modelo (o al revés): la tarjeta muestra el que exista.
- Sin fabricante ni modelo: la tarjeta muestra "—", aunque exista un texto libre anterior.
- Datos cargados parcialmente: el modal muestra los presentes y "—" en el resto.
- Cantidad de módulos con decimales: se rechaza.
- Guardar otros datos del parque sin tocar equipamiento no modifica los datos técnicos.
- Falla el guardado: el panel queda abierto con lo escrito y un mensaje comprensible.
- Textos largos en el modal: se muestran completos sin romper las dos columnas.

## Requirements *(mandatory)*

### Functional Requirements

**Tarjeta**

- **FR-001**: La tarjeta del parque en las vistas de rendimiento GDD y GDCV DEBE mostrar "Capacidad Instalada", "Potencia Acople", "Equipamiento" e "Inicio de operaciones", en ese orden.
- **FR-002**: Las potencias DEBEN mostrarse en kWp con separador de miles argentino, y el inicio como mes con mayúscula y año ("Marzo 2024").
- **FR-003**: "Equipamiento" DEBE mostrar fabricante y modelo (o el que exista); sin ninguno, "—". Si no entra, DEBE recortarse; el texto completo se consulta en el modal.
- **FR-004**: La tarjeta deja de mostrar Dirección y Contacto.

**Detalle de equipamiento**

- **FR-005**: El botón al pie de la tarjeta DEBE decir "Detalle de equipamiento", con el icono del diseño, en GDD, GDCV y la vista del socio.
- **FR-006**: En GDD y GDCV el modal DEBE titularse "{Nombre del parque} · Equipamiento" y mostrar los diez datos técnicos en dos columnas, en el orden del diseño, con "—" para los ausentes.
- **FR-007**: El modal DEBE ofrecer "Cerrar" y, solo para quienes pueden editar el parque (HINS Admin y AGC), "Editar", que abre el panel de edición.
- **FR-008**: El modal deja de mostrar inicio de operaciones, capacidad, potencia de acople y N° de medidor (los tres primeros están en la tarjeta; el medidor sigue visible en el panel de edición).

**Edición**

- **FR-009**: El panel "Editar datos del parque" DEBE incluir los diez datos técnicos, todos opcionales.
- **FR-010**: Potencia nominal, cantidad de módulos, sistema DC y ratio DC/AC DEBEN ser numéricos mayores que 0; la cantidad de módulos, además, entera.
- **FR-011**: El panel DEBE dejar de ofrecer el campo de texto libre "Equipamiento".

### Key Entities

- **Parque**: instalación con capacidad instalada, potencia de acople, inicio de operaciones y, opcionalmente, un detalle de equipamiento.
- **Detalle de equipamiento**: fabricante, modelo, potencia nominal del módulo (Wp), cantidad de módulos, tecnología de celda, inversores, estructura de montaje, tensión del sistema DC (V), ratio DC/AC y garantía de potencia. Pertenece a un parque.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: La tarjeta y el modal coinciden con el diseño en el 100 % de etiquetas, orden, título y botones.
- **SC-002**: Desde la tarjeta se llega a los datos técnicos en 1 acción y a su edición en 2.
- **SC-003**: Ningún guardado de otros datos del parque falla ni altera el detalle de equipamiento.
- **SC-004**: Un usuario carga los diez datos en menos de 3 minutos.

## Assumptions

- La foto de la tarjeta es un dato cargado por cada parque; que difiera de la ilustración del diseño no es una diferencia a corregir. No cambian la imagen ni el botón de cámara.
- La vista del socio conserva sus datos de ejemplo actuales; solo cambia el botón.
- El diseño muestra los datos con un parque de ejemplo; los valores reales pueden estar vacíos hasta que se carguen.
- El texto libre anterior no se muestra en la tarjeta, el modal ni el panel.
- El texto libre existente no se convierte automáticamente a los campos nuevos.

## Dependencies

- El servicio de datos con los diez campos (implementado por backend) debe estar desplegado antes o junto con esta interfaz.
