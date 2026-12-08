// hooks/use-seleccion-foto.ts — selección, validación y vista previa de la foto del parque (spec 018)
"use client"

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type RefObject } from "react"

import { resolverSeleccionFoto } from "@/lib/foto-parque"

interface UseSeleccionFotoOptions {
  /** Se llama cada vez que se acepta un archivo nuevo (válido). */
  onArchivoChange?: (archivo: File) => void
}

interface UseSeleccionFoto {
  archivo: File | null
  /** Object URL del archivo elegido; se revoca al cambiar o desmontar. */
  preview: string | null
  /** Motivo del rechazo del último archivo elegido, o null. */
  error: string | null
  inputRef: RefObject<HTMLInputElement | null>
  abrirSelector: () => void
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  reiniciar: () => void
}

/** Envoltorio delgado de `resolverSeleccionFoto` (la lógica vive allí y está testeada). */
export function useSeleccionFoto({ onArchivoChange }: UseSeleccionFotoOptions = {}): UseSeleccionFoto {
  const inputRef = useRef<HTMLInputElement>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Libera el object URL al cambiar de archivo o desmontar.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const abrirSelector = useCallback(() => inputRef.current?.click(), [])

  const onInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const elegido = event.target.files?.[0]
      event.target.value = ""
      if (!elegido) return
      const resultado = resolverSeleccionFoto(archivo, elegido)
      setError(resultado.error)
      if (resultado.archivo && resultado.archivo !== archivo) {
        setArchivo(resultado.archivo)
        setPreview(URL.createObjectURL(resultado.archivo))
        onArchivoChange?.(resultado.archivo)
      }
    },
    [archivo, onArchivoChange]
  )

  const reiniciar = useCallback(() => {
    setArchivo(null)
    setPreview(null)
    setError(null)
  }, [])

  return { archivo, preview, error, inputRef, abrirSelector, onInputChange, reiniciar }
}
