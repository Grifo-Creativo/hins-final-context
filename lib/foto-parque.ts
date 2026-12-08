/** Foto del parque (spec 016): tipos y tamaño aceptados por el backend (JPEG, PNG o WebP, máx. 5 MB). */
export const TIPOS_FOTO_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"] as const
export const MAX_BYTES_FOTO = 5 * 1024 * 1024

/** `null` si el archivo es válido; si no, el mensaje a mostrar. */
export function validarArchivoFoto(archivo: { type: string; size: number }): string | null {
  if (!(TIPOS_FOTO_PERMITIDOS as readonly string[]).includes(archivo.type)) {
    return "Formato no permitido. Usá JPG, PNG o WebP."
  }
  if (archivo.size === 0) return "El archivo está vacío."
  if (archivo.size > MAX_BYTES_FOTO) return "La foto supera los 5 MB."
  return null
}

/**
 * Ruta del proxy autenticado de la foto (`GET /api/parques/{id}/foto`). Conserva el `?v=` de
 * `fotoUrl` para romper la caché al reemplazar la foto. Sin foto → null.
 */
export function rutaFotoParque(parqueId: string, fotoUrl: string | null | undefined): string | null {
  if (!fotoUrl) return null
  const version = fotoUrl.split("?")[1]
  return `/api/parques/${parqueId}/foto${version ? `?${version}` : ""}`
}

export type ResultadoSubidaFoto = { ok: true; fotoUrl: string | null } | { ok: false; error: string }

/**
 * Sube o reemplaza la foto vía el proxy autenticado (`PUT /api/parques/{id}/foto`, multipart,
 * campo `foto`). Compartido por el panel "Editar datos del parque" y el modal "Foto del parque".
 */
export async function subirFotoParque(parqueId: string, archivo: File): Promise<ResultadoSubidaFoto> {
  try {
    const body = new FormData()
    body.append("foto", archivo)
    const res = await fetch(`/api/parques/${parqueId}/foto`, { method: "PUT", body })
    const data = await res.json().catch(() => null)
    if (!res.ok) return { ok: false, error: data?.message ?? "No se pudo guardar la foto" }
    return { ok: true, fotoUrl: data?.fotoUrl ?? null }
  } catch {
    return { ok: false, error: "No se pudo guardar la foto. Revisá tu conexión." }
  }
}

/**
 * Decide el resultado de elegir un archivo: válido → lo toma; inválido → conserva la selección
 * previa y devuelve el motivo.
 */
export function resolverSeleccionFoto(
  previo: File | null,
  elegido: File
): { archivo: File | null; error: string | null } {
  const error = validarArchivoFoto(elegido)
  return error ? { archivo: previo, error } : { archivo: elegido, error: null }
}
