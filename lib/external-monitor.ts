// External document monitoring utilities with Pathway integration
export interface ExternalMonitor {
  id: string
  sessionId: string
  url: string
  documentName: string
  checkInterval: number // in minutes
  lastChecked?: Date
  lastModified?: Date
  contentHash?: string
  status: "active" | "paused" | "error" | "inactive"
  notifications: boolean
  createdAt: Date
}

export interface MonitorAlert {
  id: string
  monitorId: string
  alertType: "content_changed" | "new_conflicts" | "document_unavailable" | "check_failed"
  message: string
  details: {
    oldHash?: string
    newHash?: string
    conflictsFound?: number
    errorMessage?: string
  }
  timestamp: Date
  acknowledged: boolean
}

export interface PathwayConfig {
  apiKey: string
  webhookUrl: string
  monitoringEnabled: boolean
}

// Mock Pathway API integration
export class PathwayMonitor {
  private config: PathwayConfig

  constructor(config: PathwayConfig) {
    this.config = config
  }

  // Register a new document for monitoring
  async registerDocument(url: string, sessionId: string): Promise<ExternalMonitor> {
    const monitor: ExternalMonitor = {
      id: `monitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sessionId,
      url,
      documentName: this.extractDocumentName(url),
      checkInterval: 60, // Check every hour
      status: "active",
      notifications: true,
      createdAt: new Date(),
    }

    // Simulate Pathway API call
    await this.simulatePathwayAPI("register", { url, sessionId })

    // Perform initial check
    await this.checkDocument(monitor)

    return monitor
  }

  // Check a document for changes
  async checkDocument(monitor: ExternalMonitor): Promise<MonitorAlert[]> {
    const alerts: MonitorAlert[] = []

    try {
      // Simulate fetching document content
      const content = await this.fetchDocumentContent(monitor.url)
      const newHash = this.generateContentHash(content)

      monitor.lastChecked = new Date()

      // Check if content has changed
      if (monitor.contentHash && monitor.contentHash !== newHash) {
        const alert: MonitorAlert = {
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          monitorId: monitor.id,
          alertType: "content_changed",
          message: `Document "${monitor.documentName}" has been updated`,
          details: {
            oldHash: monitor.contentHash,
            newHash: newHash,
          },
          timestamp: new Date(),
          acknowledged: false,
        }

        alerts.push(alert)

        // Trigger conflict re-analysis
        const conflicts = await this.analyzeForNewConflicts(monitor.sessionId, content)
        if (conflicts.length > 0) {
          const conflictAlert: MonitorAlert = {
            id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            monitorId: monitor.id,
            alertType: "new_conflicts",
            message: `New conflicts detected after document update`,
            details: {
              conflictsFound: conflicts.length,
            },
            timestamp: new Date(),
            acknowledged: false,
          }
          alerts.push(conflictAlert)
        }
      }

      monitor.contentHash = newHash
      monitor.status = "active"
    } catch (error) {
      const alert: MonitorAlert = {
        id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        monitorId: monitor.id,
        alertType: "check_failed",
        message: `Failed to check document "${monitor.documentName}"`,
        details: {
          errorMessage: error instanceof Error ? error.message : "Unknown error",
        },
        timestamp: new Date(),
        acknowledged: false,
      }

      alerts.push(alert)
      monitor.status = "error"
    }

    return alerts
  }

  // Simulate fetching document content from external URL
  private async fetchDocumentContent(url: string): Promise<string> {
    // In a real implementation, this would fetch the actual document
    // For demo purposes, we'll simulate content changes
    const mockContent = {
      "https://example.com/college-rules.pdf": `
        COLLEGE RULES AND REGULATIONS
        Updated: ${new Date().toISOString()}
        
        Attendance Policy:
        Students must maintain minimum ${Math.random() > 0.5 ? "75%" : "80%"} attendance.
        
        Submission Guidelines:
        All assignments must be submitted by ${Math.random() > 0.5 ? "11:59 PM" : "midnight"}.
        
        Academic Standards:
        Minimum ${Math.random() > 0.5 ? "65%" : "70%"} marks required for passing.
      `,
      "https://company.com/employee-policy.pdf": `
        EMPLOYEE POLICY MANUAL
        Last Modified: ${new Date().toISOString()}
        
        Notice Period:
        Employees must provide ${Math.random() > 0.5 ? "2 weeks" : "1 month"} notice before resignation.
        
        Working Hours:
        Standard hours are ${Math.random() > 0.5 ? "9 AM to 5 PM" : "8:30 AM to 5:30 PM"}.
        
        Benefits:
        Health insurance starts ${Math.random() > 0.5 ? "immediately" : "after 30 days"}.
      `,
    }

    const content = mockContent[url as keyof typeof mockContent] || `Mock content for ${url} - ${Date.now()}`

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return content
  }

  // Generate content hash for change detection
  private generateContentHash(content: string): string {
    // Simple hash function for demo purposes
    let hash = 0
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return hash.toString(36)
  }

  // Extract document name from URL
  private extractDocumentName(url: string): string {
    try {
      const urlObj = new URL(url)
      const pathname = urlObj.pathname
      const filename = pathname.split("/").pop() || "Unknown Document"
      return filename.replace(/\.[^/.]+$/, "") // Remove extension
    } catch {
      return "External Document"
    }
  }

  // Simulate Pathway API calls
  private async simulatePathwayAPI(action: string, data: any): Promise<void> {
    console.log("[v0] Pathway API call:", { action, data, timestamp: new Date().toISOString() })
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))
  }

  // Analyze for new conflicts after document update
  private async analyzeForNewConflicts(sessionId: string, newContent: string): Promise<any[]> {
    // In a real implementation, this would re-run the conflict analysis
    // with the updated document content
    const mockConflicts =
      Math.random() > 0.7
        ? [
            {
              type: "Policy Update Conflict",
              severity: "medium",
              description: "Updated external policy conflicts with existing documents",
            },
          ]
        : []

    return mockConflicts
  }

  // Update monitor settings
  async updateMonitor(monitorId: string, updates: Partial<ExternalMonitor>): Promise<void> {
    await this.simulatePathwayAPI("update", { monitorId, updates })
  }

  // Pause/resume monitoring
  async toggleMonitor(monitorId: string, active: boolean): Promise<void> {
    await this.simulatePathwayAPI("toggle", { monitorId, active })
  }

  // Remove monitor
  async removeMonitor(monitorId: string): Promise<void> {
    await this.simulatePathwayAPI("remove", { monitorId })
  }
}

// Initialize Pathway monitor with configuration
export function createPathwayMonitor(): PathwayMonitor {
  const config: PathwayConfig = {
    apiKey: process.env.PATHWAY_API_KEY || "demo-key",
    webhookUrl: process.env.PATHWAY_WEBHOOK_URL || "https://example.com/webhook",
    monitoringEnabled: true,
  }

  return new PathwayMonitor(config)
}

// Mock data for demonstration
export const mockMonitors: ExternalMonitor[] = [
  {
    id: "monitor_1",
    sessionId: "session_1",
    url: "https://example.com/college-rules.pdf",
    documentName: "College Rules",
    checkInterval: 60,
    lastChecked: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    lastModified: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    contentHash: "abc123",
    status: "active",
    notifications: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    id: "monitor_2",
    sessionId: "session_1",
    url: "https://company.com/employee-policy.pdf",
    documentName: "Employee Policy",
    checkInterval: 120,
    lastChecked: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
    status: "active",
    notifications: true,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
  },
]

export const mockAlerts: MonitorAlert[] = [
  {
    id: "alert_1",
    monitorId: "monitor_1",
    alertType: "content_changed",
    message: "College Rules document has been updated",
    details: {
      oldHash: "abc123",
      newHash: "def456",
    },
    timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    acknowledged: false,
  },
  {
    id: "alert_2",
    monitorId: "monitor_1",
    alertType: "new_conflicts",
    message: "New conflicts detected after document update",
    details: {
      conflictsFound: 2,
    },
    timestamp: new Date(Date.now() - 8 * 60 * 1000), // 8 minutes ago
    acknowledged: false,
  },
]
