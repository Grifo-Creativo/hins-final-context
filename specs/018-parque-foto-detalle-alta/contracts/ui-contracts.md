# UI & Internal Contracts

No se agregan ni cambian endpoints de backend. Se reutilizan:

- `PUT /api/parques/{id}/foto` (proxy existente, multipart `foto`) → `{ fotoUrl }` o `{ message }` con status ≠ 2xx.
- `POST /parques` (`createParque`) y `PATCH /parques/{id}` (`updateParque`).

## `lib/foto-parque.ts` (agregado)

```ts
type ResultadoSubidaFoto = { ok: true; fotoUrl: string | null } | { ok: false; error: string }
function subirFotoParque(parqueId: string, archivo: File): Promise<ResultadoSubidaFoto>
```

- Error HTTP → `error = body.message ?? "No se pudo guardar la foto"`.
- Excepción de red → `error = "No se pudo guardar la foto. Revisá tu conexión."`.

## `lib/foto-parque.ts` — `resolverSeleccionFoto` (agregado, puro)

```ts
function resolverSeleccionFoto(previo: File | null, elegido: File): { archivo: File | null; error: string | null }
```

Inválido → conserva `previo` y devuelve el mensaje de `validarArchivoFoto`; válido → `{ archivo: elegido, error: null }`.

## `hooks/use-seleccion-foto.ts` (nuevo; envoltorio delgado de lo anterior)

```ts
function useSeleccionFoto(): {
  archivo: File | null
  preview: string | null      // object URL, se revoca al cambiar/desmontar
  error: string | null        // mensaje de validarArchivoFoto
  inputRef: RefObject<HTMLInputElement>
  abrirSelector: () => void
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void
  reiniciar: () => void
}
```

## `components/ui/park-details-card.tsx` (props nuevas)

| Prop | Tipo | Efecto |
|------|------|--------|
| `onCambiarFoto?` | `() => void` | Muestra botón cámara arriba a la derecha de la imagen, `aria-label="Cambiar foto del parque"` |
| `onDetalle?` | `() => void` | Muestra botón "Detalle" al pie (tiene prioridad sobre `equipmentDetail`) |

El botón de `equipmentDetail` cambia su texto a "Detalle".

## `components/parque-edicion/FotoParqueDialog.tsx` (nuevo)

```ts
props: { parque: Parque; open: boolean; onOpenChange(open): void; onGuardado(mensaje: string): void }
```

Título "Foto del parque"; descripción "Subí o reemplazá la imagen principal de {nombre}."; preview grande (aspect de la tarjeta); botón "Seleccionar otra imagen" (o "Seleccionar imagen" si no hay foto); leyenda "Formatos admitidos: JPG, PNG o WebP (hasta 5 MB)."; footer "Cancelar" / "Aplicar". Al aplicar OK: cierra, `onGuardado("Foto actualizada")`, `router.refresh()`.

## `components/parque-edicion/ParqueDetalleDialog.tsx` (nuevo)

```ts
props: { parque: Parque; modelo: "GDD" | "GDCV"; open: boolean; onOpenChange(open): void; onEditar?: () => void }
```

Título = nombre del parque + `ModelBadge`; grilla de `parqueToDetalleItems(parque)`; footer "Cerrar" y, si `onEditar`, "Editar".

## `components/parque-edicion/ParqueTarjeta.tsx` (nuevo, cliente)

```ts
props: {
  parque: Parque; modelo: "GDD" | "GDCV"; puedeEditar: boolean
  imageFallbackSrc: string; imageAlt: string; className?: string
}
```

Renderiza `ParkDetailsCard` (+ `onCambiarFoto` solo si `puedeEditar`, `onDetalle` siempre), `FotoParqueDialog`, `ParqueDetalleDialog`, `EditarParqueSheet`, `AvisoGuardado`. Un solo overlay abierto a la vez: `type Overlay = "foto" | "detalle" | "editar" | null`.

## `app/main/actions.ts` — `createProyectoAction` (firma nueva)

```ts
interface CreateProyectoActionInput {
  proyecto: CreateProyectoDto
  parque: { potenciaTotalKwp: number; inicioOperaciones: string } // "YYYY-MM"
}
function createProyectoAction(input: CreateProyectoActionInput): Promise<CreateProyectoActionResult>
```

Resultado sin cambios de forma (`proyecto`, `parque`, `error`, `parqueError`).

## `lib/nuevo-proyecto.ts` (nuevo, puro)

```ts
interface NuevoProyectoFormState { nombre; ubicacion; modelo?; potenciaKwp; mesInicio; anioInicio; medidor?; socios? }
function nuevoProyectoInicial(hoy: Date): NuevoProyectoFormState
function validarNuevoProyecto(state): NuevoProyectoErrores
function nuevoProyectoAInput(state): CreateProyectoActionInput   // solo con estado válido
```

## `lib/park-details-metrics.ts` (agregado)

```ts
function parqueToDetalleItems(parque: Parque): { label: string; value: string }[]
```
