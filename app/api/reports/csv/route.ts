import { type NextRequest, NextResponse } from "next/server"
import { generateCSVReport } from "@/lib/report-generator"

export async function POST(request: NextRequest) {
  try {
    const reportData = await request.json()

    if (!reportData.conflicts || !reportData.documents) {
      return NextResponse.json({ error: "Invalid report data" }, { status: 400 })
    }

    // Generate CSV report
    const csvContent = generateCSVReport(reportData)

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="document-conflicts-${Date.now()}.csv"`,
      },
    })
  } catch (error) {
    console.error("CSV generation error:", error)
    return NextResponse.json({ error: "Failed to generate CSV report" }, { status: 500 })
  }
}
