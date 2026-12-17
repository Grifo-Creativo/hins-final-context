# Feature Specification: Foto y detalle del parque, y alta de proyecto con potencia e inicio de operaciones

**Feature Branch**: `018-parque-foto-detalle-alta`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Ajustes en detalle y creación de parque. (1) Detalle del parque: la foto principal muestra un icono de cámara en la esquina superior derecha; al clicar abre el modal 'Foto del parque' (título, subtítulo 'Subí o reemplazá la imagen principal de <nombre parque>', preview de la imagen, botón 'Seleccionar otra imagen', botón 'Quitar foto', texto 'Formatos admitidos: JPG, PNG o WebP (hasta 5 MB)', botones Cancelar y Aplicar — Aplicar deshabilitado hasta haber cambios). La lógica de cambio de foto ya existe en el modal de edición y debe reutilizarse. (2) Debajo de los datos del parque hay un botón 'Detalle'; al clicar abre (posiblemente ya existe) un modal con los datos del parque y 2 botones: Cerrar y Editar. Editar cierra el modal y abre el panel flotante de edición a la derecha que ya existe. (3) Modal 'Nuevo Proyecto' (creación de parque): agregar los campos 'Potencia instalada' (input numérico con sufijo kWp, placeholder 'Ej: 1.250') e 'Inicio de operaciones' (selector de mes + selector de año, por defecto mes/año actual) a los campos existentes: Nombre, Tipo de Parque (GDCV Comunitario / GDD Dueño), N° de Medidor. Botones Cancelar y Crear."

## Contexto

La feature 016 agregó el panel lateral "Editar datos del parque" (accesible desde el menú "⋯"), que ya permite cambiar la foto, el nombre, el inicio de operaciones, la capacidad instalada, la potencia de acople, el equipamiento y el N° de medidor. Esta feature agrega accesos más directos sobre la tarjeta de datos del parque y completa el alta:

1. **Cambio rápido de foto**: un botón con icono de cámara sobre la foto principal de la tarjeta del parque abre un modal dedicado "Foto del parque", que usa las mismas reglas de validación y el mismo guardado de foto que el panel de edición.
2. **Modal de detalle**: el botón al pie de la tarjeta (en la vista del socio hoy "Detalle de equipamiento", que abre un modal con datos técnicos de ejemplo y un botón Cerrar; en las vistas de performance del parque hoy no hay botón) pasa a llamarse "Detalle". En las vistas de performance GDD y GDCV abre un modal nuevo que muestra los datos reales del parque con dos acciones: **Cerrar** y **Editar**. Editar lleva al panel lateral de edición existente.
3. **Alta más completa**: el modal "Nuevo Proyecto" pide también la potencia instalada y el inicio de operaciones, para que el parque creado automáticamente (feature 007) nazca con esos datos en lugar de potencia 0 y la fecha de alta.

## Clarifications

### Session 2026-12-08

- Q: ¿"Quitar foto" se implementa (requiere borrar la foto en backend)? → A: No se muestra en esta entrega; el modal solo permite seleccionar otra imagen.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cambiar la foto del parque desde la tarjeta (Priority: P1)

Un usuario con permiso de edición ve el detalle de un parque. Sobre la esquina superior derecha de la foto principal hay un botón con icono de cámara. Al pulsarlo se abre el modal "Foto del parque" con el subtítulo "Subí o reemplazá la imagen principal de {nombre del parque}.", una vista previa de la foto actual, el botón "Seleccionar otra imagen", la leyenda "Formatos admitidos: JPG, PNG o WebP (hasta 5 MB).", y al pie "Cancelar" y "Aplicar". El usuario elige una imagen nueva, ve la vista previa y pulsa Aplicar; el modal se cierra y la tarjeta muestra la nueva foto.

**Why this priority**: Es el cambio visualmente más evidente y el pedido principal; hoy cambiar la foto exige abrir el panel de edición completo.

**Independent Test**: Abrir un parque, pulsar la cámara, elegir una imagen JPG válida, aplicar y verificar que la tarjeta y el listado de proyectos muestran la foto nueva tras recargar.

**Acceptance Scenarios**:

1. **Given** el detalle de un parque y un usuario con permiso de edición, **When** mira la foto principal, **Then** ve un botón con icono de cámara en la esquina superior derecha, con nombre accesible "Cambiar foto del parque".
2. **Given** el botón de cámara, **When** el usuario lo pulsa, **Then** se abre el modal "Foto del parque" con el subtítulo que incluye el nombre del parque y la vista previa de la foto vigente (o un estado "Sin foto" si el parque no tiene).
3. **Given** el modal recién abierto, **When** no hubo cambios, **Then** "Aplicar" está deshabilitado.
4. **Given** el modal abierto, **When** el usuario pulsa "Seleccionar otra imagen" y elige un archivo JPG, PNG o WebP de hasta 5 MB, **Then** la vista previa muestra la imagen elegida y "Aplicar" se habilita.
5. **Given** el usuario eligió un archivo de otro formato o de más de 5 MB, **When** se valida, **Then** ve un mensaje de error en el modal, la vista previa no cambia y "Aplicar" sigue deshabilitado.
6. **Given** una imagen nueva seleccionada, **When** pulsa "Aplicar", **Then** el botón indica que está guardando, la foto se guarda, el modal se cierra, se muestra una confirmación y la tarjeta muestra la foto nueva sin recargar manualmente.
7. **Given** una imagen nueva seleccionada, **When** pulsa "Cancelar", la "×", Escape o fuera del modal, **Then** el modal se cierra y la foto del parque no cambia.
8. **Given** el guardado falla, **When** el sistema responde con error, **Then** el modal sigue abierto con la imagen elegida y muestra un mensaje comprensible.
9. **Given** un usuario sin permiso de edición, **When** mira la foto, **Then** no ve el botón de cámara.

---

### User Story 2 - Ver el detalle del parque y pasar a editarlo (Priority: P1)

> **Reemplazado por la spec 019** (botón, modal de detalle y datos de la tarjeta): ver `specs/019-parque-equipamiento-diseno/spec.md`.

Debajo de los datos de la tarjeta del parque hay un botón "Detalle". Al pulsarlo se abre un modal con los datos del parque (nombre, tipo, inicio de operaciones, capacidad instalada, potencia de acople, equipamiento y N° de medidor) y dos botones: "Cerrar" y "Editar". Editar cierra el modal y abre el panel lateral "Editar datos del parque" ya existente, precargado.

**Why this priority**: Da acceso a todos los datos del parque desde la tarjeta y une la consulta con la edición en un solo paso.

**Independent Test**: Abrir un parque, pulsar "Detalle", verificar que los datos coinciden con los del parque, pulsar "Editar" y verificar que se abre el panel de edición con esos valores.

**Acceptance Scenarios**:

1. **Given** el detalle de un parque, **When** el usuario mira la tarjeta de datos, **Then** ve debajo un botón "Detalle".
2. **Given** el botón "Detalle", **When** lo pulsa, **Then** se abre un modal con el nombre del parque como título y sus datos; los datos que no estén cargados se muestran como "—".
3. **Given** el modal de detalle y un usuario con permiso de edición, **When** mira el pie, **Then** ve "Cerrar" y "Editar".
4. **Given** el modal de detalle, **When** pulsa "Cerrar", la "×", Escape o fuera del modal, **Then** el modal se cierra sin otros efectos.
5. **Given** el modal de detalle, **When** pulsa "Editar", **Then** el modal se cierra y se abre el panel lateral "Editar datos del parque" con los valores actuales, con el mismo comportamiento que al abrirlo desde el menú "⋯".
6. **Given** un usuario sin permiso de edición, **When** abre el detalle, **Then** solo ve "Cerrar".
7. **Given** el usuario guardó cambios desde el panel de edición, **When** vuelve a abrir el detalle, **Then** ve los datos actualizados.

---

### User Story 3 - Crear un proyecto con potencia instalada e inicio de operaciones (Priority: P2)

Al crear un proyecto, el modal "Nuevo Proyecto" muestra, además de los campos que ya tiene, "Potencia instalada" (numérico, sufijo "kWp", placeholder "Ej: 1.250") e "Inicio de operaciones" (dos selectores, mes y año, que arrancan en el mes y año actuales). Al pulsar "Crear", el parque creado automáticamente guarda esa potencia y esa fecha de inicio.

**Why this priority**: Evita dejar parques recién creados con potencia 0 y una fecha de inicio que no es la real, que luego hay que corregir a mano; pero el alta ya funciona sin estos datos.

**Independent Test**: Crear un proyecto GDD con potencia 1.250 kWp e inicio Mayo 2026, abrir su parque y verificar que la tarjeta muestra 1.250 kWp e inicio Mayo 2026.

**Acceptance Scenarios**:

1. **Given** el modal "Nuevo Proyecto", **When** se abre, **Then** muestra en este orden: Nombre, Ubicación, Tipo de Parque, Potencia instalada, Inicio de operaciones y, luego, los campos que dependen del tipo (N° de Medidor para GDD, Cantidad de Socios para GDCV).
2. **Given** el modal recién abierto, **When** el usuario mira "Inicio de operaciones", **Then** el mes y el año seleccionados son los actuales.
3. **Given** el usuario escribe la potencia, **When** ingresa un número, **Then** puede usar separador de miles y coma decimal en formato argentino (ej. "1.250" o "1.250,5").
4. **Given** la potencia vacía, no numérica, o menor o igual a 0, **When** el usuario mira el modal, **Then** "Crear" sigue deshabilitado y, si intentó crear, ve un mensaje junto al campo.
5. **Given** todos los campos obligatorios válidos, **When** pulsa "Crear", **Then** se crea el proyecto y su parque con la potencia instalada y el inicio de operaciones (primer día del mes elegido) indicados, el modal se cierra y el listado se actualiza.
6. **Given** el proyecto se creó pero el parque no, **When** el sistema informa el error, **Then** se mantiene el comportamiento actual (mensaje "El proyecto se creó, pero el parque no pudo generarse…").
7. **Given** el usuario cancela o cierra el modal, **When** lo vuelve a abrir, **Then** el formulario arranca vacío y con el mes/año actuales.

---

### Edge Cases

- Parque sin foto: la tarjeta muestra la imagen genérica; el modal "Foto del parque" muestra "Sin foto" y el botón dice "Seleccionar imagen".
- La foto vigente no carga (error de red o archivo inexistente): la tarjeta muestra la imagen genérica y el modal muestra "Sin foto", sin romper el diseño.
- El usuario elige una imagen y luego otra: solo se guarda la última elegida.
- Doble clic en "Aplicar" o "Crear": se envía una sola vez (botón deshabilitado mientras guarda).
- Potencia con texto no numérico, 0 o negativa: mensaje de error junto al campo (misma regla que el panel de edición).
- Inicio de operaciones en un mes futuro: permitido (parques en construcción).
- El proyecto y el parque se crean pero falla guardar el inicio de operaciones elegido: se informa "El proyecto se creó, pero no se pudo guardar el inicio de operaciones: {motivo}".
- Cambiar el tipo de parque en el alta no borra la potencia ni el inicio ya cargados.
- El panel de edición se abre desde "Detalle" mientras se cambia la foto desde el panel: tras guardar, la tarjeta y el modal "Foto del parque" muestran la misma foto.

## Requirements *(mandatory)*

### Functional Requirements

**Foto del parque (tarjeta)**

- **FR-001**: La tarjeta de datos del parque DEBE mostrar, sobre la esquina superior derecha de la foto principal, un botón con icono de cámara, visible y operable con teclado, solo para usuarios con permiso de edición del parque.
- **FR-002**: Al pulsar el botón de cámara, el sistema DEBE abrir el modal "Foto del parque" con: título "Foto del parque", subtítulo "Subí o reemplazá la imagen principal de {nombre del parque}.", vista previa de la foto vigente, botón "Seleccionar otra imagen", leyenda "Formatos admitidos: JPG, PNG o WebP (hasta 5 MB).", y botones "Cancelar" y "Aplicar".
- **FR-003**: El modal DEBE validar el archivo elegido con las mismas reglas que el panel de edición (JPG, PNG o WebP, hasta 5 MB) y mostrar la vista previa antes de guardar.
- **FR-004**: "Aplicar" DEBE estar deshabilitado mientras no haya un cambio pendiente válido y mientras se esté guardando.
- **FR-005**: Al aplicar una imagen nueva, el sistema DEBE guardarla del mismo modo que el panel de edición, cerrar el modal, mostrar una confirmación y actualizar la foto en la tarjeta y en el listado de proyectos sin recarga manual.
- **FR-006**: El modal NO DEBE ofrecer la opción "Quitar foto" en esta entrega; la foto solo puede subirse o reemplazarse.
- **FR-007**: Cancelar o cerrar el modal DEBE descartar cualquier cambio pendiente sin guardar nada.
- **FR-008**: Si el guardado falla, el modal DEBE quedar abierto con la selección del usuario y un mensaje de error comprensible.

**Modal de detalle**

- **FR-009** *(reemplazado por la spec 019)*: Debajo de las métricas de la tarjeta del parque DEBE haber un botón "Detalle" en las vistas de performance GDD y GDCV, visible para todos los usuarios que ven la tarjeta. En la vista del socio, el botón existente "Detalle de equipamiento" solo cambia su texto a "Detalle" y conserva su modal actual (sin "Editar"); FR-010 a FR-013 no le aplican.
- **FR-010** *(reemplazado por la spec 019)*: En GDD y GDCV, el botón "Detalle" DEBE abrir un modal titulado con el nombre del parque que muestre: tipo (GDD/GDCV), inicio de operaciones (mes y año), capacidad instalada (kWp), potencia de acople (kWp), equipamiento, N° de medidor. Los datos sin valor se muestran como "—".
- **FR-011**: El modal de detalle DEBE tener al pie "Cerrar" y, solo para usuarios con permiso de edición, "Editar".
- **FR-012**: "Editar" DEBE cerrar el modal de detalle y abrir el panel lateral "Editar datos del parque" existente, con el mismo contenido y comportamiento que al abrirlo desde el menú "⋯".
- **FR-013**: Tras guardar cambios en el panel, el modal de detalle y la tarjeta DEBEN mostrar los datos actualizados.

**Alta de proyecto**

- **FR-014**: El modal "Nuevo Proyecto" DEBE agregar el campo "Potencia instalada": numérico, obligatorio y mayor a 0 (misma regla que "Capacidad instalada" del panel de edición), con sufijo "kWp" y placeholder "Ej: 1.250", aceptando formato numérico argentino.
- **FR-015**: El modal "Nuevo Proyecto" DEBE agregar el campo "Inicio de operaciones" con dos selectores (mes en nombre en español y año), con el mes y año actuales seleccionados por defecto.
- **FR-016**: El modal DEBE conservar los campos que ya pide (nombre, ubicación, tipo de parque y los que dependen del tipo, como N° de medidor para GDD) con sus validaciones actuales.
- **FR-017**: "Crear" DEBE estar deshabilitado mientras falte algún campo obligatorio o alguno sea inválido.
- **FR-018**: Al crear, el parque generado automáticamente DEBE guardar la potencia instalada ingresada y, como inicio de operaciones, el primer día del mes y año elegidos (en lugar de 0 kWp y la fecha de alta del proyecto).
- **FR-019**: Al cerrar o cancelar, el formulario DEBE reiniciarse (campos vacíos y mes/año actuales).

**Permisos**

- **FR-020**: El botón de cámara y el botón "Editar" del detalle DEBEN seguir la misma regla de permisos que el menú de edición de la feature 016 (HINS Admin y AGC); el resto de los roles no los ve.

### Key Entities

- **Parque**: instalación del proyecto. Datos relevantes: nombre, tipo (GDD/GDCV), foto principal, inicio de operaciones (mes/año), capacidad / potencia instalada (kWp), potencia de acople (kWp), equipamiento, N° de medidor.
- **Proyecto**: se crea desde "Nuevo Proyecto" y genera automáticamente su parque; ahora le transfiere la potencia instalada y el inicio de operaciones.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario con permiso cambia la foto de un parque en 3 acciones o menos desde la tarjeta (cámara → seleccionar imagen → aplicar) y en menos de 30 segundos.
- **SC-002**: El 100 % de los archivos fuera de formato o de más de 5 MB se rechazan antes de enviarse, con un mensaje visible.
- **SC-003**: Desde la tarjeta del parque, el usuario llega al panel de edición en 2 acciones (Detalle → Editar).
- **SC-004**: El 100 % de los parques creados desde "Nuevo Proyecto" después de esta entrega tienen potencia instalada mayor a 0 y el inicio de operaciones elegido por el usuario.
- **SC-005**: Todos los controles nuevos (cámara, modales, selectores, botones) se pueden operar solo con teclado y tienen nombre accesible.

## Assumptions

- "Quitar foto" (presente en la maqueta) queda fuera de alcance: el backend no permite borrar la foto.
- Se reutilizan las reglas y el mecanismo de guardado de foto de la feature 016 (formatos JPG/PNG/WebP, 5 MB, vista previa local); no se agregan nuevas reglas de recorte o redimensionado.
- En GDD y GDCV se crea un modal "Detalle" nuevo con datos reales del parque; el detalle técnico de equipamiento (datos de ejemplo) no se muestra ahí porque no hay fuente real. La vista del socio conserva su modal de equipamiento actual.
- "Potencia instalada" del alta corresponde al mismo dato que "Capacidad instalada" del panel de edición (potencia total del parque en kWp).
- La potencia instalada en el alta es obligatoria, ya que el objetivo es no dejar parques con 0 kWp.
- El selector de año ofrece el mismo rango que el panel de edición: desde 2000 hasta el año actual más 5.
- Los campos que el modal "Nuevo Proyecto" ya pide (como Ubicación o Cantidad de Socios en GDCV) se mantienen aunque no aparezcan en la maqueta, ya que el pedido es agregar campos "a los ya existentes".
- La creación del parque ya acepta potencia y fecha de inicio; no hace falta cambiar el backend para el alta.
