// app/gdcv/roi/page.tsx
import { GdcvRoiPage } from "@/components/gdcv/GdcvRoiPage"

export default function GdcvRoiRoute({ searchParams }: { searchParams: Promise<{ proyectoId?: string }> }) {
  return <GdcvRoiPage searchParams={searchParams} modelo="GDCV" />
}
