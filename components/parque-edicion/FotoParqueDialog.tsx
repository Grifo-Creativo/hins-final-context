// components/parque-edicion/FotoParqueDialog.tsx — modal "Foto del parque" (spec 018, US1)
"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ImageIcon, UploadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useSeleccionFoto } from "@/hooks/use-seleccion-foto"
import type { Parque } from "@/lib/api/types"
import { TIPOS_FOTO_PERMITIDOS, rutaFotoParque, subirFotoParque } from "@/lib/foto-parque"

interface FotoParqueDialogProps {
  parque: Parque
  open: boolean
  onOpenChange: (open: boolean) => void
  onGuardado: (mensaje: string) => void
}

/** Contenedor: monta el contenido solo con el modal abierto, así el estado se reinicia al reabrir. */
export function FotoParqueDialog(props: FotoParqueDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">{props.open && <FotoParqueContenido {...props} />}</DialogContent>
    </Dialog>
  )
}

function FotoParqueContenido({ parque, onOpenChange, onGuardado }: FotoParqueDialogProps) {
  const router = useRouter()
  const { archivo, preview, error, inputRef, abrirSelector, onInputChange } = useSeleccionFoto()
  const [fallo, setFallo] = useState(false)
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null)
  const [pendiente, startTransition] = useTransition()

  const vigente = rutaFotoParque(parque.id, parque.fotoUrl)
  const src = archivo && preview ? preview : fallo ? null : vigente
  const nombre = parque.nombreExterno ?? "el parque"

  function aplicar() {
    if (!archivo) return
    startTransition(async () => {
      const resultado = await subirFotoParque(parque.id, archivo)
      if (!resultado.ok) {
        setErrorGuardado(resultado.error)
        return
      }
      onOpenChange(false)
      onGuardado("Foto actualizada")
      router.refresh()
    })
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Foto del parque</DialogTitle>
        <DialogDescription>Subí o reemplazá la imagen principal de {nombre}.</DialogDescription>
      </DialogHeader>

      <div className="flex aspect-[478/347] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagen autenticada servida por proxy interno (spec 016, R2)
          <img
            src={src}
            alt={`Foto de ${nombre}`}
            className="size-full object-cover"
            onError={() => setFallo(true)}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <ImageIcon className="size-8" aria-hidden />
            <span className="text-sm">Sin foto</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div>
          <Button type="button" variant="outline" className="shadow-xs" disabled={pendiente} onClick={abrirSelector}>
            <UploadIcon aria-hidden />
            {vigente || archivo ? "Seleccionar otra imagen" : "Seleccionar imagen"}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept={TIPOS_FOTO_PERMITIDOS.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-label="Elegir foto del parque"
            onChange={(e) => {
              setErrorGuardado(null)
              setFallo(false)
              onInputChange(e)
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground">Formatos admitidos: JPG, PNG o WebP (hasta 5 MB).</p>
        {(error ?? errorGuardado) && (
          <p role="alert" className="text-sm text-destructive">
            {error ?? errorGuardado}
          </p>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={pendiente}>
          Cancelar
        </Button>
        <Button type="button" onClick={aplicar} disabled={!archivo || pendiente}>
          {pendiente ? "Guardando…" : "Aplicar"}
        </Button>
      </DialogFooter>
    </>
  )
}
