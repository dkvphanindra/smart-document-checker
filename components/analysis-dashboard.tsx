"use client"

import { useState } from "react"
import { AlertTriangle, FileText, Clock, CheckCircle, FileSpreadsheet, FileImage } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"

interface AnalysisDashboardProps {
  conflicts: Array<{
    id: string
    type: string
    severity: string
    description: string
    document1: {
      filename: string
      excerpt: string
      section: string
    }
    document2: {
      filename: string
      excerpt: string
      section: string
    }
    suggestedResolution: string
    confidence: number
  }>
  stats: {
    totalConflicts: number
    highSeverity: number
    mediumSeverity: number
    lowSeverity: number
    documentsAnalyzed: number
    averageConfidence: number
  }
  documents: Array<{
    id: string
    filename: string
    metadata: any
    sectionsCount: number
  }>
}

export function AnalysisDashboard({ conflicts, stats, documents }: AnalysisDashboardProps) {
  const [selectedTab, setSelectedTab] = useState("overview")
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const { toast } = useToast()

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
      case "critical":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "low":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const generateReport = async (format: "pdf" | "csv") => {
    setIsGeneratingReport(true)

    try {
      const reportData = {
        sessionId: `session-${Date.now()}`,
        sessionName: "Document Analysis Session",
        documents,
        conflicts,
        stats,
        generatedAt: new Date().toISOString(),
      }

      const response = await fetch(`/api/reports/${format}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      })

      if (!response.ok) {
        throw new Error(`Failed to generate ${format.toUpperCase()} report`)
      }

      // Create download link
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `document-analysis-report-${Date.now()}.${format === "pdf" ? "html" : "csv"}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: "Report generated",
        description: `${format.toUpperCase()} report has been downloaded successfully`,
      })
    } catch (error) {
      console.error("Report generation error:", error)
      toast({
        title: "Report generation failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingReport(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold">Analysis Results</h2>
        <p className="text-muted-foreground">Review detected conflicts and contradictions between your documents</p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalConflicts}</p>
                    <p className="text-sm text-muted-foreground">Total Conflicts</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{stats.documentsAnalyzed}</p>
                    <p className="text-sm text-muted-foreground">Documents Analyzed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-orange-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.highSeverity}</p>
                    <p className="text-sm text-muted-foreground">High Priority</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{Math.round(stats.averageConfidence * 100)}%</p>
                    <p className="text-sm text-muted-foreground">Avg Confidence</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Severity Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Conflict Severity Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>High Severity</span>
                  </div>
                  <Badge className={getSeverityColor("high")}>{stats.highSeverity}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span>Medium Severity</span>
                  </div>
                  <Badge className={getSeverityColor("medium")}>{stats.mediumSeverity}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>Low Severity</span>
                  </div>
                  <Badge className={getSeverityColor("low")}>{stats.lowSeverity}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Analyzed Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{doc.filename}</p>
                        <p className="text-sm text-muted-foreground">
                          {doc.sectionsCount} sections • {doc.metadata.wordCount} words
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conflicts" className="space-y-4">
          {conflicts.map((conflict) => (
            <Card key={conflict.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{conflict.type}</CardTitle>
                      <Badge className={getSeverityColor(conflict.severity)}>{conflict.severity}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4" />
                      {conflict.document1.filename} • {conflict.document2.filename}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {Math.round(conflict.confidence * 100)}% confidence
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-muted-foreground">{conflict.description}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">📄 {conflict.document1.filename}</h5>
                    <div className="bg-muted p-3 rounded text-sm">
                      <p className="font-medium text-muted-foreground mb-1">{conflict.document1.section}</p>
                      <p className="italic">"{conflict.document1.excerpt}"</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">📄 {conflict.document2.filename}</h5>
                    <div className="bg-muted p-3 rounded text-sm">
                      <p className="font-medium text-muted-foreground mb-1">{conflict.document2.section}</p>
                      <p className="italic">"{conflict.document2.excerpt}"</p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium mb-2 text-green-800">💡 Suggested Resolution</h4>
                  <p className="text-green-700">{conflict.suggestedResolution}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Reports</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Generate comprehensive reports of all detected conflicts and contradictions.
              </p>
              <div className="flex gap-2">
                <Button onClick={() => generateReport("pdf")} disabled={isGeneratingReport}>
                  <FileImage className="w-4 h-4 mr-2" />
                  {isGeneratingReport ? "Generating..." : "Download HTML Report"}
                </Button>
                <Button variant="outline" onClick={() => generateReport("csv")} disabled={isGeneratingReport}>
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                  {isGeneratingReport ? "Generating..." : "Export to CSV"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Analysis Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Total Conflicts Found</span>
                  <span className="font-medium">{stats.totalConflicts}</span>
                </div>
                <div className="flex justify-between">
                  <span>High Priority Issues</span>
                  <span className="font-medium text-red-600">{stats.highSeverity}</span>
                </div>
                <div className="flex justify-between">
                  <span>Documents Analyzed</span>
                  <span className="font-medium">{stats.documentsAnalyzed}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average Confidence</span>
                  <span className="font-medium">{Math.round(stats.averageConfidence * 100)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
