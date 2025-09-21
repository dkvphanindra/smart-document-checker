import { type NextRequest, NextResponse } from "next/server"
import { generateHTMLReport } from "@/lib/report-generator"

export async function POST(request: NextRequest) {
  try {
    const reportData = await request.json()

    if (!reportData.conflicts || !reportData.documents) {
      return NextResponse.json({ error: "Invalid report data" }, { status: 400 })
    }

    // Generate HTML report
    const htmlContent = generateHTMLReport(reportData)

    // In a real implementation, you would use a library like Puppeteer or Playwright
    // to convert HTML to PDF. For this demo, we'll return the HTML content
    // that can be printed to PDF by the browser.

    return new NextResponse(htmlContent, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `attachment; filename="document-analysis-report-${Date.now()}.html"`,
      },
    })
  } catch (error) {
    console.error("PDF generation error:", error)
    return NextResponse.json({ error: "Failed to generate PDF report" }, { status: 500 })
  }
}
