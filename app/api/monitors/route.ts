import { type NextRequest, NextResponse } from "next/server"
import { createPathwayMonitor, mockMonitors } from "@/lib/external-monitor"

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, this would query the database
    return NextResponse.json({
      monitors: mockMonitors,
      total: mockMonitors.length,
    })
  } catch (error) {
    console.error("Failed to fetch monitors:", error)
    return NextResponse.json({ error: "Failed to fetch monitors" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url, sessionId } = await request.json()

    if (!url || !sessionId) {
      return NextResponse.json({ error: "URL and session ID are required" }, { status: 400 })
    }

    // Validate URL format
    try {
      new URL(url)
    } catch {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 })
    }

    const pathwayMonitor = createPathwayMonitor()
    const monitor = await pathwayMonitor.registerDocument(url, sessionId)

    return NextResponse.json({
      success: true,
      monitor,
      message: "External document monitoring started successfully",
    })
  } catch (error) {
    console.error("Failed to create monitor:", error)
    return NextResponse.json({ error: "Failed to create monitor" }, { status: 500 })
  }
}
