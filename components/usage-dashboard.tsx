"use client"

import { useState, useEffect } from "react"
import { CreditCard, TrendingUp, AlertCircle, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface UsageStats {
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
  billingPlan: {
    id: string
    name: string
    description: string
    pricing: {
      documentAnalysis: number
      reportGeneration: number
      storagePerMB: number
    }
    limits: {
      documentsPerMonth: number
      reportsPerMonth: number
      storageGB: number
    }
  }
}

export function UsageDashboard() {
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchUsageStats()
  }, [])

  const fetchUsageStats = async () => {
    try {
      const response = await fetch("/api/usage/stats")
      if (response.ok) {
        const stats = await response.json()
        setUsageStats(stats)
      }
    } catch (error) {
      console.error("Failed to fetch usage stats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted animate-pulse rounded-lg"></div>
        <div className="h-48 bg-muted animate-pulse rounded-lg"></div>
      </div>
    )
  }

  if (!usageStats) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Unable to load usage statistics</p>
        </CardContent>
      </Card>
    )
  }

  const { currentPeriod, limits, billingPlan } = usageStats

  const getUsagePercentage = (used: number, total: number) => {
    if (total === -1) return 0 // unlimited
    return Math.min((used / total) * 100, 100)
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return "text-red-500"
    if (percentage >= 75) return "text-yellow-500"
    return "text-green-500"
  }

  const documentsUsed = billingPlan.limits.documentsPerMonth - limits.documentsRemaining
  const reportsUsed = billingPlan.limits.reportsPerMonth - limits.reportsRemaining
  const storageUsedGB = currentPeriod.storageUsedMB / 1024

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold">Usage & Billing</h2>
        <p className="text-muted-foreground">Monitor your usage and manage your billing plan</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Current Plan: {billingPlan.name}
              </CardTitle>
              <p className="text-muted-foreground mt-1">{billingPlan.description}</p>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Document Analysis</p>
              <p className="text-lg font-semibold">${billingPlan.pricing.documentAnalysis}/doc</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Report Generation</p>
              <p className="text-lg font-semibold">${billingPlan.pricing.reportGeneration}/report</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Storage</p>
              <p className="text-lg font-semibold">${billingPlan.pricing.storagePerMB}/MB/month</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">${currentPeriod.totalCost.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">Current Bill</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{currentPeriod.documentsAnalyzed}</p>
                <p className="text-sm text-muted-foreground">Documents Analyzed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{currentPeriod.reportsGenerated}</p>
                <p className="text-sm text-muted-foreground">Reports Generated</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{storageUsedGB.toFixed(1)}GB</p>
                <p className="text-sm text-muted-foreground">Storage Used</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Limits */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Documents */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium">Document Analysis</span>
              <span
                className={`text-sm ${getUsageColor(getUsagePercentage(documentsUsed, billingPlan.limits.documentsPerMonth))}`}
              >
                {billingPlan.limits.documentsPerMonth === -1
                  ? `${documentsUsed} used (Unlimited)`
                  : `${documentsUsed} / ${billingPlan.limits.documentsPerMonth} used`}
              </span>
            </div>
            {billingPlan.limits.documentsPerMonth !== -1 && (
              <Progress
                value={getUsagePercentage(documentsUsed, billingPlan.limits.documentsPerMonth)}
                className="h-2"
              />
            )}
          </div>

          {/* Reports */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium">Report Generation</span>
              <span
                className={`text-sm ${getUsageColor(getUsagePercentage(reportsUsed, billingPlan.limits.reportsPerMonth))}`}
              >
                {billingPlan.limits.reportsPerMonth === -1
                  ? `${reportsUsed} used (Unlimited)`
                  : `${reportsUsed} / ${billingPlan.limits.reportsPerMonth} used`}
              </span>
            </div>
            {billingPlan.limits.reportsPerMonth !== -1 && (
              <Progress value={getUsagePercentage(reportsUsed, billingPlan.limits.reportsPerMonth)} className="h-2" />
            )}
          </div>

          {/* Storage */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium">Storage</span>
              <span
                className={`text-sm ${getUsageColor(getUsagePercentage(storageUsedGB, billingPlan.limits.storageGB))}`}
              >
                {storageUsedGB.toFixed(1)}GB / {billingPlan.limits.storageGB}GB used
              </span>
            </div>
            <Progress value={getUsagePercentage(storageUsedGB, billingPlan.limits.storageGB)} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      <Card>
        <CardHeader>
          <CardTitle>Need More?</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">Upgrade your plan to get higher limits and better pricing.</p>
          <div className="flex gap-2">
            <Button>Upgrade Plan</Button>
            <Button variant="outline">View All Plans</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
