import { type NextRequest, NextResponse } from "next/server"
import { createPathwayMonitor, mockMonitors } from "@/lib/external-monitor"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const monitorId = params.id
    const monitor = mockMonitors.find((m) => m.id === monitorId)

    if (!monitor) {
      return NextResponse.json({ error: "Monitor not found" }, { status: 404 })
    }

    const pathwayMonitor = createPathwayMonitor()
    const alerts = await pathwayMonitor.checkDocument(monitor)

    return NextResponse.json({
      success: true,
      monitor,
      alerts,
      message: alerts.length > 0 ? `Found ${alerts.length} new alert(s)` : "No changes detected",
    })
  } catch (error) {
    console.error("Failed to check monitor:", error)
    return NextResponse.json({ error: "Failed to check document" }, { status: 500 })
  }
}
