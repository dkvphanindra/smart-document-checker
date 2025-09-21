"use client"

import { useState, useEffect } from "react"
import { Globe, Plus, Play, Pause, Trash2, RefreshCw, Bell, CheckCircle, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

interface ExternalMonitor {
  id: string
  sessionId: string
  url: string
  documentName: string
  checkInterval: number
  lastChecked?: Date
  lastModified?: Date
  contentHash?: string
  status: "active" | "paused" | "error" | "inactive"
  notifications: boolean
  createdAt: Date
}

interface MonitorAlert {
  id: string
  monitorId: string
  alertType: "content_changed" | "new_conflicts" | "document_unavailable" | "check_failed"
  message: string
  details: any
  timestamp: Date
  acknowledged: boolean
}

export function ExternalMonitoring() {
  const [monitors, setMonitors] = useState<ExternalMonitor[]>([])
  const [alerts, setAlerts] = useState<MonitorAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingMonitor, setIsAddingMonitor] = useState(false)
  const [newMonitorUrl, setNewMonitorUrl] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchMonitors()
    fetchAlerts()
  }, [])

  const fetchMonitors = async () => {
    try {
      const response = await fetch("/api/monitors")
      if (response.ok) {
        const data = await response.json()
        setMonitors(data.monitors)
      }
    } catch (error) {
      console.error("Failed to fetch monitors:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAlerts = async () => {
    try {
      const response = await fetch("/api/monitors/alerts")
      if (response.ok) {
        const data = await response.json()
        setAlerts(data.alerts)
      }
    } catch (error) {
      console.error("Failed to fetch alerts:", error)
    }
  }

  const addMonitor = async () => {
    if (!newMonitorUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter a valid URL",
        variant: "destructive",
      })
      return
    }

    setIsAddingMonitor(true)

    try {
      const response = await fetch("/api/monitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: newMonitorUrl,
          sessionId: `session-${Date.now()}`,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setMonitors((prev) => [...prev, data.monitor])
        setNewMonitorUrl("")
        toast({
          title: "Monitor added",
          description: "External document monitoring started successfully",
        })
      } else {
        const error = await response.json()
        throw new Error(error.error)
      }
    } catch (error) {
      toast({
        title: "Failed to add monitor",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsAddingMonitor(false)
    }
  }

  const checkMonitor = async (monitorId: string) => {
    try {
      const response = await fetch(`/api/monitors/${monitorId}/check`, {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()

        // Update monitor in state
        setMonitors((prev) => prev.map((m) => (m.id === monitorId ? { ...m, lastChecked: new Date() } : m)))

        // Add new alerts if any
        if (data.alerts && data.alerts.length > 0) {
          setAlerts((prev) => [...data.alerts, ...prev])
        }

        toast({
          title: "Check complete",
          description: data.message,
        })
      }
    } catch (error) {
      toast({
        title: "Check failed",
        description: "Failed to check document for updates",
        variant: "destructive",
      })
    }
  }

  const acknowledgeAlert = async (alertId: string) => {
    try {
      const response = await fetch("/api/monitors/alerts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId, acknowledged: true }),
      })

      if (response.ok) {
        setAlerts((prev) => prev.map((alert) => (alert.id === alertId ? { ...alert, acknowledged: true } : alert)))
      }
    } catch (error) {
      console.error("Failed to acknowledge alert:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "paused":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "error":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getAlertIcon = (alertType: string) => {
    switch (alertType) {
      case "content_changed":
        return <RefreshCw className="w-4 h-4" />
      case "new_conflicts":
        return <AlertTriangle className="w-4 h-4" />
      case "check_failed":
        return <AlertTriangle className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  const unacknowledgedAlerts = alerts.filter((alert) => !alert.acknowledged)

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted animate-pulse rounded-lg"></div>
        <div className="h-48 bg-muted animate-pulse rounded-lg"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold">External Document Monitoring</h2>
        <p className="text-muted-foreground">
          Monitor external documents for changes and automatically detect new conflicts
        </p>
      </div>

      {/* Alerts Section */}
      {unacknowledgedAlerts.length > 0 && (
        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <Bell className="w-5 h-5" />
              Recent Alerts ({unacknowledgedAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {unacknowledgedAlerts.slice(0, 3).map((alert) => (
              <div key={alert.id} className="flex items-start justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.alertType)}
                  <div>
                    <p className="font-medium text-sm">{alert.message}</p>
                    <p className="text-xs text-muted-foreground">{new Date(alert.timestamp).toLocaleString()}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => acknowledgeAlert(alert.id)} className="text-xs">
                  Acknowledge
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Add Monitor Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add External Monitor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter document URL (e.g., https://example.com/policy.pdf)"
              value={newMonitorUrl}
              onChange={(e) => setNewMonitorUrl(e.target.value)}
              className="flex-1"
            />
            <Button onClick={addMonitor} disabled={isAddingMonitor}>
              {isAddingMonitor ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                "Add Monitor"
              )}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Monitor external documents for changes and automatically detect conflicts with your uploaded documents.
          </p>
        </CardContent>
      </Card>

      {/* Monitors List */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Active Monitors ({monitors.length})</h3>

        {monitors.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Globe className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No external monitors configured</p>
              <p className="text-sm text-muted-foreground mt-1">Add a monitor to track external document changes</p>
            </CardContent>
          </Card>
        ) : (
          monitors.map((monitor) => (
            <Card key={monitor.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{monitor.documentName}</CardTitle>
                      <Badge className={getStatusColor(monitor.status)}>{monitor.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{monitor.url}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Check every {monitor.checkInterval} minutes</span>
                      {monitor.lastChecked && (
                        <span>Last checked: {new Date(monitor.lastChecked).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => checkMonitor(monitor.id)}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Check Now
                  </Button>
                  <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                    {monitor.status === "active" ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Resume
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 text-destructive hover:text-destructive bg-transparent"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* All Alerts */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Alert History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start justify-between p-3 rounded-lg border ${
                  alert.acknowledged ? "bg-muted/50" : "bg-background"
                }`}
              >
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.alertType)}
                  <div>
                    <p className={`font-medium text-sm ${alert.acknowledged ? "text-muted-foreground" : ""}`}>
                      {alert.message}
                    </p>
                    <p className="text-xs text-muted-foreground">{new Date(alert.timestamp).toLocaleString()}</p>
                    {alert.details.conflictsFound && (
                      <p className="text-xs text-orange-600 mt-1">
                        {alert.details.conflictsFound} new conflicts detected
                      </p>
                    )}
                  </div>
                </div>
                {alert.acknowledged ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => acknowledgeAlert(alert.id)} className="text-xs">
                    Acknowledge
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
