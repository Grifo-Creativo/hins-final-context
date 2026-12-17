# Contrato de interfaz

## `/{gdd,gdc,gdcv}/tarifas?proyectoId&fecha&page&esquemasPage`
1. Título "Tarifas del parque".
2. Catálogo del parque: admin crea, edita y borra; AGC solo lee.
3. Tarifa efectiva e historial de esquemas, como hoy.

Vacío de catálogo: admin, "Aún no hay tarifas. Usa “Nueva Tarifa” para agregar la primera."; AGC, "Este parque aún no tiene tarifas."

## Editor de esquema
- Crear: horarios precargados; botón deshabilitado mientras cargan.
- Fallo al obtenerlos: "No se pudieron obtener los horarios del parque. Complétalos a mano."
- Editar: horarios guardados.
- Sin catálogo: "Este parque no tiene tarifas: crea una antes de definir un esquema."
- Campos de franja: "Energía", "Inyección", "Unidad"; placeholder "Según tarifa".

## Etiquetas de origen
`PROPIO` → "Ajustado en franja"; `CATALOGO` → "Tarifa".

## Socio
Se mantienen "Heredado del parque" y "Esquema propio del socio".

## Menú principal
Sin ítem "Tarifas".
