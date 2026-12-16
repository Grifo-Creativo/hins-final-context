# Data Model: 022

Sin entidades nuevas en backend.

- **Tarifa** (existente): `nombre`, `valorEnergia`, `valorInyeccion`, `unidad`, `vigenteDesde`. Varias versiones por nombre.
- **Franja** (existente): `valorEnergia?`, `valorInyeccion?`, `unidad?` propios.
- **Estado del editor** (memoria, no se persiste): franjas con tarifa elegida en la sesión; campos editados a mano.

## Reglas
- Copia: número → texto (`0` → `"0"`); unidad no admitida → `""`; sin versión vigente → tres campos `""`.
- Elegir tarifa: reemplaza los tres campos de esa franja y la marca como no editada.
- Cambiar fecha: recopia campos no editados de las franjas marcadas.
