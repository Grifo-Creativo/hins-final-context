// app/gdc/roi/page.tsx
import { GdcvRoiPage } from "@/components/gdcv/GdcvRoiPage"

export default function GdcRoiRoute({ searchParams }: { searchParams: Promise<{ proyectoId?: string }> }) {
  return <GdcvRoiPage searchParams={searchParams} modelo="GDC" />
}
