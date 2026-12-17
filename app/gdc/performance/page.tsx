// app/gdc/performance/page.tsx
import { GdcvPerformancePage } from "@/components/gdcv/GdcvPerformancePage"

export default function GdcPerformanceRoute({ searchParams }: { searchParams: Promise<{ proyectoId?: string }> }) {
  return <GdcvPerformancePage searchParams={searchParams} modelo="GDC" />
}
