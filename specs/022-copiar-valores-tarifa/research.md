# Research: 022

## R1. Catálogo con valores
**Decision**: `listTarifasCatalogo` devuelve todas las versiones (`Tarifa[]`); los nombres del selector se derivan.
**Rationale**: la paginación ya trae los objetos completos; hoy se descartan.
**Alternatives**: pedir la tarifa al seleccionarla (latencia y ruta nueva).

## R2. Versión que se copia
**Decision**: la de mayor `vigenteDesde` ≤ fecha del esquema.
**Rationale**: igual que el backend (`vigenteHasta` = día anterior a la siguiente versión).
Sin fecha válida todavía se usa hoy, y se recopia al informar la fecha.

## R3. Editado vs. copiado
**Decision**: el editor recuerda qué franjas tuvieron tarifa elegida en la sesión y qué campos se editaron a mano.
Al cambiar la fecha se recopian solo los no editados de esas franjas. Elegir otra tarifa reinicia la franja.
**Rationale**: cumple los casos borde; un esquema abierto no se pisa porque ninguna franja está marcada.
**Alternatives**: comparar con la versión anterior (confunde un valor escrito igual al del catálogo).

## R4. Guardado
**Decision**: sin cambios en el DTO: todo campo no vacío se envía (opción B).

## R5. Botón "Partir de la tarifa efectiva"
**Decision**: copia los valores de catálogo de cada tarifa y encima los valores propios de la franja efectiva.
**Rationale**: es una forma de elegir tarifa; si no, dejaría campos vacíos que siguen al catálogo, contra la opción B.

## R6. Unidad
**Decision**: si la unidad de la tarifa no es `ARS/kWh`, queda vacía ("Según tarifa").
