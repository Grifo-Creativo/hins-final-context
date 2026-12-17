// app/gdcv/performance/page.tsx
import { GdcvPerformancePage } from "@/components/gdcv/GdcvPerformancePage"

export default function GdcvPerformanceRoute({ searchParams }: { searchParams: Promise<{ proyectoId?: string }> }) {
  return <GdcvPerformancePage searchParams={searchParams} modelo="GDCV" />
}
