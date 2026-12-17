# Feature Specification: Copiar valores de la tarifa en la franja

**Feature Branch**: `Ediciones`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "En el esquema tarifario, al seleccionar la tarifa en una franja, copiar su valor en energía, inyección y unidad, y dejar esos campos editables"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver los valores al elegir la tarifa (Priority: P1)

Al definir un esquema, el administrador elige la tarifa de una franja y ve de inmediato sus valores de energía, inyección y unidad en los campos de esa franja.

**Why this priority**: Hoy los campos quedan vacíos ("Según tarifa") y hay que ir al catálogo para saber qué valores se aplicarán.

**Independent Test**: Abrir el editor de esquema, elegir una tarifa en una franja y comparar los tres campos con el catálogo del parque.

**Acceptance Scenarios**:

1. **Given** una franja sin tarifa, **When** el administrador elige una, **Then** energía, inyección y unidad muestran los valores de esa tarifa.
2. **Given** una franja con valores cargados, **When** cambia a otra tarifa, **Then** los tres campos se reemplazan por los de la nueva; las otras franjas no cambian.

---

### User Story 2 - Ajustar los valores copiados (Priority: P2)

El administrador modifica cualquiera de los valores copiados para esa franja y guarda.

**Why this priority**: Permite pactar un precio distinto sin crear otra tarifa en el catálogo.

**Independent Test**: Elegir tarifa, cambiar el valor de energía, guardar y reabrir el esquema.

**Acceptance Scenarios**:

1. **Given** valores copiados, **When** el administrador cambia energía y guarda, **Then** la franja conserva el valor ajustado y el catálogo no cambia.
2. **Given** un campo que el administrador vacía, **When** guarda, **Then** la franja toma ese dato de la tarifa.

---

### Edge Cases

- La tarifa tiene varias versiones: se copian los valores de la que rige en la fecha "vigente desde" del esquema; si ninguna rige en esa fecha, los campos quedan vacíos.
- Cambiar "vigente desde" después de elegir la tarifa: los campos que no se editaron a mano se actualizan a la versión de la nueva fecha; los editados se respetan.
- La unidad de la tarifa no es la admitida en una franja: la unidad queda "Según tarifa".
- Abrir un esquema existente: los valores ajustados guardados se muestran tal cual y no se pisan con los del catálogo.
- La tarifa vale 0: se copia 0, no queda vacío.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Al elegir o cambiar la tarifa de una franja, el sistema MUST cargar energía, inyección y unidad de esa tarifa en los campos de esa franja.
- **FR-002**: Los tres campos MUST seguir siendo editables.
- **FR-003**: Los valores copiados MUST corresponder a la versión de la tarifa vigente en la fecha "vigente desde" del esquema.
- **FR-004**: Al guardar, todos los valores mostrados en la franja, modificados o no, MUST quedar fijados en el esquema; un cambio posterior de la tarifa en el catálogo no lo afecta.
- **FR-005**: Un campo que el administrador deja vacío MUST seguir tomando el dato de la tarifa.
- **FR-006**: El comportamiento MUST ser el mismo en esquemas de parque y de socio.

### Key Entities

- **Tarifa**: precio del catálogo del parque; nombre, energía, inyección, unidad y fecha desde la que rige.
- **Franja**: tramo horario de un esquema (resto, pico, valle) que usa una tarifa y puede tener valores propios.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El administrador ve los valores que se aplicarán en cada franja sin salir del editor.
- **SC-002**: En el 100% de las selecciones, los valores mostrados coinciden con la tarifa vigente en la fecha del esquema.
- **SC-003**: Definir un esquema con un precio ajustado requiere cambiar solo el campo ajustado.

## Assumptions

- El catálogo de tarifas del parque no se modifica desde el editor de esquemas.
- Para aplicar precios nuevos se crea o edita un esquema (solo uno está vigente a la vez).
- Al abrir un esquema existente, los campos guardados vacíos siguen vacíos hasta que se vuelva a elegir la tarifa.
- La unidad sigue limitada a la única que admite una franja (spec 021).
