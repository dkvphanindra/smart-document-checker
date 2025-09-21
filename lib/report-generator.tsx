// Report generation utilities for PDF and Excel exports
export interface ReportData {
  sessionId: string
  sessionName: string
  documents: Array<{
    id: string
    filename: string
    metadata: any
    sectionsCount: number
  }>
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
  generatedAt: string
}

// Generate HTML content for PDF report
export function generateHTMLReport(data: ReportData): string {
  const { documents, conflicts, stats, generatedAt } = data

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Smart Doc Checker - Analysis Report</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #e2e8f0;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .header h1 {
          color: #1e293b;
          margin: 0;
        }
        .header p {
          color: #64748b;
          margin: 5px 0;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
        }
        .stat-number {
          font-size: 2em;
          font-weight: bold;
          color: #1e293b;
          margin: 0;
        }
        .stat-label {
          color: #64748b;
          margin: 5px 0 0 0;
        }
        .section {
          margin-bottom: 40px;
        }
        .section h2 {
          color: #1e293b;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 10px;
        }
        .document-list {
          background: #f8fafc;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .document-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid #e2e8f0;
        }
        .document-item:last-child {
          border-bottom: none;
        }
        .conflict-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .conflict-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 15px;
        }
        .conflict-title {
          font-weight: bold;
          color: #1e293b;
          margin: 0;
        }
        .severity-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.8em;
          font-weight: bold;
          text-transform: uppercase;
        }
        .severity-high {
          background: #fee2e2;
          color: #dc2626;
        }
        .severity-medium {
          background: #fef3c7;
          color: #d97706;
        }
        .severity-low {
          background: #dbeafe;
          color: #2563eb;
        }
        .conflict-description {
          color: #4b5563;
          margin-bottom: 15px;
        }
        .document-excerpts {
          background: #f9fafb;
          border-radius: 6px;
          padding: 15px;
          margin-bottom: 15px;
        }
        .excerpt {
          margin-bottom: 10px;
        }
        .excerpt:last-child {
          margin-bottom: 0;
        }
        .excerpt-label {
          font-weight: bold;
          color: #374151;
          font-size: 0.9em;
        }
        .excerpt-text {
          color: #6b7280;
          font-style: italic;
          margin-top: 5px;
        }
        .resolution {
          background: #ecfdf5;
          border-left: 4px solid #10b981;
          padding: 15px;
          margin-top: 15px;
        }
        .resolution-title {
          font-weight: bold;
          color: #065f46;
          margin: 0 0 5px 0;
        }
        .resolution-text {
          color: #047857;
          margin: 0;
        }
        .confidence {
          text-align: right;
          color: #6b7280;
          font-size: 0.9em;
          margin-top: 10px;
        }
        .footer {
          text-align: center;
          color: #9ca3af;
          font-size: 0.9em;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Document Analysis Report</h1>
        <p>Smart Doc Checker - AI-Powered Conflict Detection</p>
        <p>Generated on ${new Date(generatedAt).toLocaleString()}</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-number">${stats.totalConflicts}</div>
          <div class="stat-label">Total Conflicts</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${stats.documentsAnalyzed}</div>
          <div class="stat-label">Documents Analyzed</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${stats.highSeverity}</div>
          <div class="stat-label">High Severity</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${Math.round(stats.averageConfidence * 100)}%</div>
          <div class="stat-label">Avg Confidence</div>
        </div>
      </div>

      <div class="section">
        <h2>Analyzed Documents</h2>
        <div class="document-list">
          ${documents
            .map(
              (doc) => `
            <div class="document-item">
              <div>
                <strong>${doc.filename}</strong>
                <div style="color: #64748b; font-size: 0.9em;">
                  ${doc.sectionsCount} sections • ${doc.metadata.wordCount} words
                </div>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>

      <div class="section">
        <h2>Detected Conflicts (${conflicts.length})</h2>
        ${conflicts
          .map(
            (conflict) => `
          <div class="conflict-card">
            <div class="conflict-header">
              <h3 class="conflict-title">${conflict.type}</h3>
              <span class="severity-badge severity-${conflict.severity}">${conflict.severity}</span>
            </div>
            
            <div class="conflict-description">
              ${conflict.description}
            </div>

            <div class="document-excerpts">
              <div class="excerpt">
                <div class="excerpt-label">📄 ${conflict.document1.filename} (${conflict.document1.section})</div>
                <div class="excerpt-text">"${conflict.document1.excerpt}"</div>
              </div>
              <div class="excerpt">
                <div class="excerpt-label">📄 ${conflict.document2.filename} (${conflict.document2.section})</div>
                <div class="excerpt-text">"${conflict.document2.excerpt}"</div>
              </div>
            </div>

            <div class="resolution">
              <div class="resolution-title">💡 Suggested Resolution</div>
              <div class="resolution-text">${conflict.suggestedResolution}</div>
            </div>

            <div class="confidence">
              Confidence: ${Math.round(conflict.confidence * 100)}%
            </div>
          </div>
        `,
          )
          .join("")}
      </div>

      <div class="footer">
        <p>This report was generated by Smart Doc Checker</p>
        <p>For questions or support, please contact your system administrator</p>
      </div>
    </body>
    </html>
  `
}

// Generate CSV data for Excel export
export function generateCSVReport(data: ReportData): string {
  const { conflicts } = data

  const headers = [
    "Conflict ID",
    "Type",
    "Severity",
    "Description",
    "Document 1",
    "Document 1 Section",
    "Document 1 Excerpt",
    "Document 2",
    "Document 2 Section",
    "Document 2 Excerpt",
    "Suggested Resolution",
    "Confidence",
  ]

  const rows = conflicts.map((conflict) => [
    conflict.id,
    conflict.type,
    conflict.severity,
    `"${conflict.description.replace(/"/g, '""')}"`,
    conflict.document1.filename,
    conflict.document1.section,
    `"${conflict.document1.excerpt.replace(/"/g, '""')}"`,
    conflict.document2.filename,
    conflict.document2.section,
    `"${conflict.document2.excerpt.replace(/"/g, '""')}"`,
    `"${conflict.suggestedResolution.replace(/"/g, '""')}"`,
    Math.round(conflict.confidence * 100) + "%",
  ])

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")
}

// Generate summary statistics for reports
export function generateReportSummary(data: ReportData): {
  totalIssues: number
  criticalIssues: number
  documentsWithIssues: number
  mostCommonConflictType: string
  averageConfidence: number
  recommendedActions: string[]
} {
  const { conflicts, documents } = data

  const conflictTypes = conflicts.reduce(
    (acc, conflict) => {
      acc[conflict.type] = (acc[conflict.type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const mostCommonType = Object.entries(conflictTypes).sort(([, a], [, b]) => b - a)[0]?.[0] || "None"

  const documentsWithConflicts = new Set()
  conflicts.forEach((conflict) => {
    documentsWithConflicts.add(conflict.document1.filename)
    documentsWithConflicts.add(conflict.document2.filename)
  })

  const recommendedActions = []
  if (conflicts.filter((c) => c.severity === "high").length > 0) {
    recommendedActions.push("Address high-severity conflicts immediately")
  }
  if (conflicts.filter((c) => c.type === "contradiction").length > 2) {
    recommendedActions.push("Review and standardize conflicting policies")
  }
  if (documentsWithConflicts.size === documents.length) {
    recommendedActions.push("Consider comprehensive document review and alignment")
  }

  return {
    totalIssues: conflicts.length,
    criticalIssues: conflicts.filter((c) => c.severity === "high" || c.severity === "critical").length,
    documentsWithIssues: documentsWithConflicts.size,
    mostCommonConflictType: mostCommonType,
    averageConfidence: data.stats.averageConfidence,
    recommendedActions,
  }
}
