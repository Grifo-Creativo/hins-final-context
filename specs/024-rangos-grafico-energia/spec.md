# Feature Specification: Rangos reales del gráfico de energía del parque (6M / 1A / TODO)

**Feature Branch**: `Ediciones`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "Observe un detalle importante en el grafico de detalle de los parques, al seleccionar 1A (año) sale el mismo gráfico de 6 meses. El de TODO también, cuando la realidad es que 1A es 12 meses y TODO es desde el incio del parque, haz los ajustes necesarios"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 1A muestra 12 meses (Priority: P1)

Quien mira la energía generada de un parque elige 1A y ve los últimos 12 meses calendario, no la misma vista que 6M.

**Why this priority**: Hoy el gráfico contradice la opción elegida e induce a leer mal el rendimiento anual.

**Independent Test**: Abrir un parque, alternar entre 6M y 1A y contar los meses del eje.

**Acceptance Scenarios**:

1. **Given** un parque con más de 12 meses de operación, **When** se elige 1A, **Then** se ven 12 meses consecutivos que terminan en el mes actual.
2. **Given** el mismo parque, **When** se elige 6M, **Then** se ven 6 meses consecutivos que terminan en el mes actual.
3. **Given** un parque con datos solo en algunos de esos meses, **When** se elige 1A, **Then** se ven igualmente los 12 meses y los meses sin dato aparecen vacíos.

---

### User Story 2 - TODO muestra desde el inicio del parque (Priority: P1)

Quien elige TODO ve cada mes desde el inicio de operaciones del parque hasta el mes actual.

**Why this priority**: Es la única vista del historial completo; hoy no lo muestra.

**Independent Test**: Abrir un parque con fecha de inicio conocida, elegir TODO y verificar que el primer mes del eje es el de inicio.

**Acceptance Scenarios**:

1. **Given** un parque que inició hace 20 meses, **When** se elige TODO, **Then** se ven 20 meses (o 21 contando el actual), desde el mes de inicio.
2. **Given** meses anteriores a los últimos 12 con datos del medidor principal, **When** se elige TODO, **Then** esos datos se muestran.

---

### Edge Cases

- Parque con menos de 6 o 12 meses de operación: 6M y 1A muestran la ventana completa; los meses previos al inicio quedan vacíos.
- Parque sin fecha de inicio de operaciones: se usa la fecha de puesta en marcha.
- Datos anteriores a la fecha de inicio registrada: TODO empieza en el primer mes con datos, para no ocultarlos.
- Inicio de operaciones futuro y sin datos: estado "sin datos".
- Historial de varios años: el gráfico sigue legible, también en pantallas chicas.
- Falla de una de las dos fuentes (medidor principal o FusionSolar): la otra se sigue mostrando.
- Sin ningún dato en la ventana elegida: estado "sin datos", distinto del estado de error.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 6M MUST mostrar los últimos 6 meses calendario consecutivos, incluido el actual.
- **FR-002**: 1A MUST mostrar los últimos 12 meses calendario consecutivos, incluido el actual.
- **FR-003**: TODO MUST mostrar todos los meses consecutivos desde el inicio de operaciones del parque hasta el actual.
- **FR-004**: Un mes sin dato MUST ocupar su lugar en el eje, sin valor inventado y distinguible de generación cero.
- **FR-005**: Cada mes MUST mostrar el dato de cada fuente disponible (medidor principal y FusionSolar) en todo el rango elegido, no solo en los últimos 12 meses ni solo donde la otra fuente tenga dato.
- **FR-006**: Los meses MUST identificarse sin ambigüedad de año.
- **FR-007**: El comportamiento MUST ser igual en los parques GDD, GDC y GDCV.
- **FR-008**: Las vistas diaria (1D) y mensual (1M) MUST quedar sin cambios.

### Key Entities

- **Parque**: tiene mes de inicio de operaciones, que fija el comienzo de TODO.
- **Energía mensual**: valor por mes y por fuente; puede faltar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En el 100 % de los parques, 6M muestra 6 meses y 1A muestra 12.
- **SC-002**: En el 100 % de los parques, TODO cubre desde el mes de inicio hasta el actual sin meses salteados.
- **SC-003**: El 100 % de los meses con dato registrado en alguna fuente aparece en TODO.

## Assumptions

- Alcance: gráfico de energía de la pantalla de Performance del parque. Gráficos de ROI y vistas de socio quedan fuera.
- El mes actual (parcial) cuenta dentro de las ventanas.
- La causa probable es que el gráfico cuenta registros disponibles en vez de meses calendario, y que hay poco historial cargado; falta verificarlo contra datos reales durante el plan.
- Esta funcionalidad no recupera historial que ninguna fuente tenga: esos meses se ven vacíos.
- Los permisos de acceso a cada fuente no cambian.
