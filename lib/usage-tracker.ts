// Usage tracking and billing utilities
export interface UsageEvent {
  id: string
  sessionId: string
  eventType: "document_upload" | "document_analysis" | "report_generation" | "conflict_detection"
  details: {
    documentCount?: number
    fileSize?: number
    conflictsFound?: number
    reportType?: string
    processingTime?: number
  }
  timestamp: Date
  billable: boolean
  cost: number
}

export interface BillingPlan {
  id: string
  name: string
  description: string
  pricing: {
    documentAnalysis: number // per document
    reportGeneration: number // per report
    storagePerMB: number // per MB per month
  }
  limits: {
    documentsPerMonth: number
    reportsPerMonth: number
    storageGB: number
  }
}

export interface UsageStats {
  currentPeriod: {
    documentsAnalyzed: number
    reportsGenerated: number
    storageUsedMB: number
    totalCost: number
  }
  limits: {
    documentsRemaining: number
    reportsRemaining: number
    storageRemainingMB: number
  }
  billingPlan: BillingPlan
}

// Predefined billing plans
export const BILLING_PLANS: BillingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small teams and occasional use",
    pricing: {
      documentAnalysis: 0.5, // $0.50 per document
      reportGeneration: 1.0, // $1.00 per report
      storagePerMB: 0.01, // $0.01 per MB per month
    },
    limits: {
      documentsPerMonth: 50,
      reportsPerMonth: 10,
      storageGB: 1,
    },
  },
  {
    id: "professional",
    name: "Professional",
    description: "For growing businesses with regular document analysis needs",
    pricing: {
      documentAnalysis: 0.3, // $0.30 per document
      reportGeneration: 0.75, // $0.75 per report
      storagePerMB: 0.008, // $0.008 per MB per month
    },
    limits: {
      documentsPerMonth: 200,
      reportsPerMonth: 50,
      storageGB: 5,
    },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Unlimited usage for large organizations",
    pricing: {
      documentAnalysis: 0.2, // $0.20 per document
      reportGeneration: 0.5, // $0.50 per report
      storagePerMB: 0.005, // $0.005 per MB per month
    },
    limits: {
      documentsPerMonth: -1, // unlimited
      reportsPerMonth: -1, // unlimited
      storageGB: 100,
    },
  },
]

// Track usage events
export async function trackUsage(event: Omit<UsageEvent, "id" | "timestamp">): Promise<UsageEvent> {
  const usageEvent: UsageEvent = {
    id: `usage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    ...event,
  }

  // In a real implementation, this would save to database
  console.log("[v0] Usage tracked:", usageEvent)

  // Simulate API call to Flexprice or billing system
  await simulateFlexpriceAPI(usageEvent)

  return usageEvent
}

// Calculate cost for usage event
export function calculateEventCost(
  eventType: UsageEvent["eventType"],
  details: UsageEvent["details"],
  plan: BillingPlan,
): number {
  switch (eventType) {
    case "document_analysis":
      return (details.documentCount || 1) * plan.pricing.documentAnalysis
    case "report_generation":
      return plan.pricing.reportGeneration
    case "document_upload":
      return ((details.fileSize || 0) / (1024 * 1024)) * plan.pricing.storagePerMB // Convert bytes to MB
    default:
      return 0
  }
}

// Get current usage statistics
export async function getCurrentUsageStats(userId = "demo-user"): Promise<UsageStats> {
  // In a real implementation, this would query the database
  // For demo purposes, we'll return mock data
  const currentPlan = BILLING_PLANS[1] // Professional plan

  const mockStats: UsageStats = {
    currentPeriod: {
      documentsAnalyzed: 45,
      reportsGenerated: 8,
      storageUsedMB: 150,
      totalCost: 22.7,
    },
    limits: {
      documentsRemaining: currentPlan.limits.documentsPerMonth - 45,
      reportsRemaining: currentPlan.limits.reportsPerMonth - 8,
      storageRemainingMB: currentPlan.limits.storageGB * 1024 - 150,
    },
    billingPlan: currentPlan,
  }

  return mockStats
}

// Check if user has exceeded limits
export function checkUsageLimits(
  stats: UsageStats,
  eventType: UsageEvent["eventType"],
  details: UsageEvent["details"],
): {
  allowed: boolean
  reason?: string
} {
  const { limits, billingPlan } = stats

  switch (eventType) {
    case "document_analysis":
      if (billingPlan.limits.documentsPerMonth !== -1 && limits.documentsRemaining <= 0) {
        return {
          allowed: false,
          reason: "Monthly document analysis limit exceeded. Please upgrade your plan or wait for next billing cycle.",
        }
      }
      break

    case "report_generation":
      if (billingPlan.limits.reportsPerMonth !== -1 && limits.reportsRemaining <= 0) {
        return {
          allowed: false,
          reason: "Monthly report generation limit exceeded. Please upgrade your plan or wait for next billing cycle.",
        }
      }
      break

    case "document_upload":
      const fileSizeMB = (details.fileSize || 0) / (1024 * 1024)
      if (limits.storageRemainingMB < fileSizeMB) {
        return {
          allowed: false,
          reason: "Storage limit exceeded. Please delete some files or upgrade your plan.",
        }
      }
      break
  }

  return { allowed: true }
}

// Simulate Flexprice API integration
async function simulateFlexpriceAPI(event: UsageEvent): Promise<void> {
  // In a real implementation, this would make an API call to Flexprice
  console.log("[v0] Flexprice API call simulated:", {
    event_type: event.eventType,
    cost: event.cost,
    timestamp: event.timestamp,
    billable: event.billable,
  })

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 100))
}

// Generate billing summary
export function generateBillingSummary(
  events: UsageEvent[],
  plan: BillingPlan,
): {
  totalCost: number
  breakdown: Record<string, { count: number; cost: number }>
  period: { start: Date; end: Date }
} {
  const breakdown: Record<string, { count: number; cost: number }> = {}
  let totalCost = 0

  events.forEach((event) => {
    if (event.billable) {
      if (!breakdown[event.eventType]) {
        breakdown[event.eventType] = { count: 0, cost: 0 }
      }
      breakdown[event.eventType].count += 1
      breakdown[event.eventType].cost += event.cost
      totalCost += event.cost
    }
  })

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  return {
    totalCost,
    breakdown,
    period: {
      start: startOfMonth,
      end: now,
    },
  }
}
