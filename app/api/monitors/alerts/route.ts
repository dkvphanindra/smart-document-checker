import { type NextRequest, NextResponse } from "next/server"
import { mockAlerts } from "@/lib/external-monitor"

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, this would query the database
    const unacknowledged = mockAlerts.filter((alert) => !alert.acknowledged)

    return NextResponse.json({
      alerts: mockAlerts,
      unacknowledged: unacknowledged.length,
      total: mockAlerts.length,
    })
  } catch (error) {
    console.error("Failed to fetch alerts:", error)
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { alertId, acknowledged } = await request.json()

    // In a real implementation, this would update the database
    const alert = mockAlerts.find((a) => a.id === alertId)
    if (alert) {
      alert.acknowledged = acknowledged
    }

    return NextResponse.json({
      success: true,
      message: acknowledged ? "Alert acknowledged" : "Alert unacknowledged",
    })
  } catch (error) {
    console.error("Failed to update alert:", error)
    return NextResponse.json({ error: "Failed to update alert" }, { status: 500 })
  }
}
