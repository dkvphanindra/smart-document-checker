import { type NextRequest, NextResponse } from "next/server"
import { processDocument, type DocumentContent } from "@/lib/document-processor"
import { analyzeDocumentsForConflicts } from "@/lib/conflict-analyzer"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll("files") as File[]

    if (files.length < 2) {
      return NextResponse.json({ error: "At least 2 documents are required for analysis" }, { status: 400 })
    }

    if (files.length > 5) {
      return NextResponse.json({ error: "Maximum 5 documents allowed per analysis" }, { status: 400 })
    }

    // Process all documents
    const documents: DocumentContent[] = []
    for (const file of files) {
      try {
        const processedDoc = await processDocument(file)
        documents.push(processedDoc)
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error)
        return NextResponse.json({ error: `Failed to process ${file.name}` }, { status: 400 })
      }
    }

    // Analyze for conflicts
    const conflicts = await analyzeDocumentsForConflicts(documents)

    // Calculate statistics
    const stats = {
      totalConflicts: conflicts.length,
      highSeverity: conflicts.filter((c) => c.severity === "high" || c.severity === "critical").length,
      mediumSeverity: conflicts.filter((c) => c.severity === "medium").length,
      lowSeverity: conflicts.filter((c) => c.severity === "low").length,
      documentsAnalyzed: documents.length,
      averageConfidence:
        conflicts.length > 0 ? conflicts.reduce((sum, c) => sum + c.confidence, 0) / conflicts.length : 0,
    }

    return NextResponse.json({
      success: true,
      documents: documents.map((doc) => ({
        id: doc.id,
        filename: doc.filename,
        metadata: doc.metadata,
        sectionsCount: doc.sections.length,
      })),
      conflicts,
      stats,
      analyzedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Internal server error during analysis" }, { status: 500 })
  }
}
