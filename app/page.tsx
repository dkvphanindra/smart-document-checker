"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { DocumentUpload } from "@/components/document-upload"
import { AnalysisDashboard } from "@/components/analysis-dashboard"
import { Card } from "@/components/ui/card"

interface AnalysisResult {
  documents: Array<{
    id: string
    filename: string
    metadata: any
    sectionsCount: number
  }>
  conflicts: any[]
  stats: {
    totalConflicts: number
    highSeverity: number
    mediumSeverity: number
    lowSeverity: number
    documentsAnalyzed: number
    averageConfidence: number
  }
  analyzedAt: string
}

export default function HomePage() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-balance">Smart Document Analysis</h1>
            <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
              Upload multiple documents and let AI automatically detect contradictions, overlaps, and conflicts between
              policies, contracts, and guidelines.
            </p>
          </div>

          {/* Upload Section */}
          <Card className="p-6">
            <DocumentUpload onAnalysisComplete={handleAnalysisComplete} />
          </Card>

          {/* Analysis Dashboard */}
          {analysisResult && (
            <AnalysisDashboard
              conflicts={analysisResult.conflicts}
              stats={analysisResult.stats}
              documents={analysisResult.documents}
            />
          )}
        </div>
      </main>
    </div>
  )
}
