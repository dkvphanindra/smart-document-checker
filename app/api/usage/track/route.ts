import { type NextRequest, NextResponse } from "next/server"
import { trackUsage, calculateEventCost, getCurrentUsageStats, checkUsageLimits } from "@/lib/usage-tracker"

export async function POST(request: NextRequest) {
  try {
    const { eventType, details, sessionId } = await request.json()

    if (!eventType || !sessionId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get current usage stats to check limits
    const usageStats = await getCurrentUsageStats()

    // Check if the action is allowed based on current usage
    const limitCheck = checkUsageLimits(usageStats, eventType, details)
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: "Usage limit exceeded",
          reason: limitCheck.reason,
          currentUsage: usageStats,
        },
        { status: 429 },
      )
    }

    // Calculate cost for this event
    const cost = calculateEventCost(eventType, details, usageStats.billingPlan)

    // Track the usage event
    const usageEvent = await trackUsage({
      sessionId,
      eventType,
      details,
      billable: true,
      cost,
    })

    return NextResponse.json({
      success: true,
      event: usageEvent,
      remainingLimits: {
        documents:
          usageStats.limits.documentsRemaining - (eventType === "document_analysis" ? details.documentCount || 1 : 0),
        reports: usageStats.limits.reportsRemaining - (eventType === "report_generation" ? 1 : 0),
        storage:
          usageStats.limits.storageRemainingMB -
          (eventType === "document_upload" ? (details.fileSize || 0) / (1024 * 1024) : 0),
      },
    })
  } catch (error) {
    console.error("Usage tracking error:", error)
    return NextResponse.json({ error: "Failed to track usage" }, { status: 500 })
  }
}
