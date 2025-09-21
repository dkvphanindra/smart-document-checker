import { type NextRequest, NextResponse } from "next/server"
import { getCurrentUsageStats } from "@/lib/usage-tracker"

export async function GET(request: NextRequest) {
  try {
    const usageStats = await getCurrentUsageStats()
    return NextResponse.json(usageStats)
  } catch (error) {
    console.error("Usage stats error:", error)
    return NextResponse.json({ error: "Failed to get usage statistics" }, { status: 500 })
  }
}
