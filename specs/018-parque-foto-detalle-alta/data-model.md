# Data Model: Foto y detalle del parque, y alta con potencia e inicio de operaciones

No hay entidades nuevas en backend. Se usan `Parque`, `Proyecto`, `CreateProyectoDto`, `CreateParqueDto` y `UpdateParqueDto` de `lib/api/types.ts` (ver spec 016, `data-model.md`).

## Parque (lectura, ya existente)

| Campo | Uso en esta feature |
|-------|---------------------|
| `nombreExterno` | Título del modal Detalle; subtítulo del modal Foto ("…de {nombre}") |
| `fotoUrl` | Foto de la tarjeta y preview del modal Foto (vía `rutaFotoParque`) |
| `inicioOperaciones` (`YYYY-MM`) | Detalle "Inicio de operaciones"; fallback `fechaPuestaEnMarcha.slice(0, 7)` |
| `potenciaTotalKwp` | Detalle "Capacidad instalada" |
| `potenciaAcopleKw` | Detalle "Potencia de acople" (rotulada kWp, como en 016) |
| `equipamiento` | Detalle "Equipamiento" |
| `numeroMedidor` | Detalle "N° de medidor" |

## DetalleItem (UI, derivado)

`{ label: string; value: string }` — producido por `parqueToDetalleItems(parque)`:

1. Inicio de operaciones → "Mayo 2026" (`MESES[mes-1] + " " + anio`)
2. Capacidad instalada → "1.250 kWp" (`formatNumeroEsAr`)
3. Potencia de acople → "800 kWp" o "—"
4. Equipamiento → texto o "—"
5. N° de medidor → texto o "—"

El tipo (GDD/GDCV) se muestra como badge junto al título, no como ítem.

## NuevoProyectoFormState (UI)

| Campo | Tipo | Default | Regla |
|-------|------|---------|-------|
| `nombre` | string | "" | obligatorio (trim) |
| `ubicacion` | string | "" | obligatorio (trim) — existente |
| `modelo` | `ModeloNegocio \| undefined` | undefined | obligatorio |
| `potenciaKwp` | string | "" | obligatorio; `parseNumeroEsAr` numérico y > 0 |
| `mesInicio` | string "1".."12" | mes actual | entero 1–12 |
| `anioInicio` | string | año actual | dentro de `aniosDisponibles(añoActual)` |
| `medidor` | string? | — | obligatorio si `modelo === "GDD"` — existente |
| `socios` | string? | — | sin cambios (no se envía) |

Errores: `Partial<Record<"nombre" | "ubicacion" | "modelo" | "potenciaKwp" | "inicio" | "medidor", string>>`.

Mensajes nuevos: potencia vacía → "Ingresá la potencia instalada."; inválida → "Ingresá un número válido."; ≤ 0 → "Debe ser mayor que 0."; inicio → "Elegí el mes y el año de inicio."

## Payload de alta (server action)

```text
createProyectoAction({
  proyecto: CreateProyectoDto,                 // { nombre, modelo, ubicacion }
  parque: { potenciaTotalKwp: number, inicioOperaciones: "YYYY-MM" }
})
```

Transformación → `createParque({ proyectoId, potenciaTotalKwp, fechaPuestaEnMarcha: "YYYY-MM-01" })` y, si `parque.inicioOperaciones !== elegido`, `updateParque(id, { inicioOperaciones })`.

## Estado del modal Foto

| Estado | Preview | "Aplicar" |
|--------|---------|-----------|
| Inicial con foto | foto vigente | deshabilitado |
| Inicial sin foto | "Sin foto" + botón "Seleccionar imagen" | deshabilitado |
| Archivo válido elegido | archivo local | habilitado |
| Archivo inválido | sin cambio + error | igual que antes |
| Guardando | archivo local | deshabilitado, "Guardando…" |
| Error de guardado | archivo local + error | habilitado |
