// Document processing utilities for text extraction and analysis
export interface DocumentContent {
  id: string
  filename: string
  content: string
  sections: DocumentSection[]
  metadata: DocumentMetadata
}

export interface DocumentSection {
  id: string
  title: string
  content: string
  type: "policy" | "rule" | "guideline" | "contract" | "general"
  startIndex: number
  endIndex: number
}

export interface DocumentMetadata {
  wordCount: number
  pageCount?: number
  language: string
  documentType: string
  extractedAt: Date
}

export interface ConflictDetection {
  id: string
  type: "contradiction" | "overlap" | "inconsistency" | "missing_info"
  severity: "low" | "medium" | "high" | "critical"
  description: string
  document1: {
    id: string
    filename: string
    excerpt: string
    section: string
  }
  document2: {
    id: string
    filename: string
    excerpt: string
    section: string
  }
  suggestedResolution: string
  confidence: number
}

// Extract text content from different file types
export async function extractTextFromFile(file: File): Promise<string> {
  const fileType = file.type

  if (fileType === "text/plain") {
    return await file.text()
  }

  if (fileType === "application/pdf") {
    // In a real implementation, you'd use a PDF parsing library
    // For demo purposes, we'll simulate PDF text extraction
    return simulatePDFExtraction(file.name)
  }

  if (fileType.includes("word") || fileType.includes("document")) {
    // In a real implementation, you'd use a Word document parser
    return simulateWordExtraction(file.name)
  }

  throw new Error(`Unsupported file type: ${fileType}`)
}

// Simulate PDF text extraction (in real app, use pdf-parse or similar)
function simulatePDFExtraction(filename: string): string {
  const sampleTexts = {
    "employee-handbook.pdf": `
      EMPLOYEE HANDBOOK
      
      Section 1: Employment Policies
      All employees must provide two weeks notice before termination.
      Working hours are 9 AM to 5 PM, Monday through Friday.
      Attendance requirement: Minimum 90% attendance required.
      
      Section 2: Benefits
      Health insurance coverage begins after 30 days of employment.
      Vacation days: 15 days per year for full-time employees.
      
      Section 3: Code of Conduct
      Professional behavior is expected at all times.
      Confidentiality agreements must be signed within first week.
    `,
    "employment-contract.docx": `
      EMPLOYMENT CONTRACT
      
      Article 1: Terms of Employment
      Employee agrees to provide one month notice before resignation.
      Standard work schedule: 8:30 AM to 5:30 PM, Monday to Friday.
      Minimum attendance: 85% required for performance evaluation.
      
      Article 2: Compensation and Benefits
      Health benefits commence on the first day of employment.
      Annual leave: 20 days per calendar year.
      
      Article 3: Obligations
      Employee must maintain strict confidentiality.
      Non-disclosure agreement effective immediately upon signing.
    `,
    "project-guidelines.pdf": `
      PROJECT SUBMISSION GUIDELINES
      
      Deadline Policy:
      All project submissions must be completed before 10 PM on the due date.
      Late submissions will incur a 10% penalty per day.
      
      Format Requirements:
      Documents must be in PDF format only.
      Maximum file size: 10MB per submission.
      
      Quality Standards:
      Minimum 75% completion required for acceptance.
      All sources must be properly cited.
    `,
    "company-policy.docx": `
      COMPANY POLICY MANUAL
      
      Submission Deadlines:
      Standard deadline for all submissions is midnight (12:00 AM).
      Extensions may be granted with prior approval.
      
      File Requirements:
      Accepted formats: PDF, DOC, DOCX
      Maximum size limit: 25MB per file.
      
      Evaluation Criteria:
      Minimum 80% completion threshold for approval.
      Proper documentation and references required.
    `,
  }

  return sampleTexts[filename.toLowerCase()] || `Sample content for ${filename}`
}

// Simulate Word document extraction
function simulateWordExtraction(filename: string): string {
  return simulatePDFExtraction(filename)
}

// Parse document into structured sections
export function parseDocumentSections(content: string, filename: string): DocumentSection[] {
  const sections: DocumentSection[] = []
  const lines = content.split("\n").filter((line) => line.trim())

  let currentSection: DocumentSection | null = null
  let sectionContent: string[] = []

  lines.forEach((line, index) => {
    const trimmedLine = line.trim()

    // Detect section headers (all caps, or starts with "Section", "Article", etc.)
    if (
      trimmedLine.match(/^(SECTION|ARTICLE|CHAPTER|\d+\.)/i) ||
      (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length > 5)
    ) {
      // Save previous section
      if (currentSection && sectionContent.length > 0) {
        currentSection.content = sectionContent.join("\n")
        currentSection.endIndex = index - 1
        sections.push(currentSection)
      }

      // Start new section
      currentSection = {
        id: `section-${sections.length + 1}`,
        title: trimmedLine,
        content: "",
        type: detectSectionType(trimmedLine),
        startIndex: index,
        endIndex: index,
      }
      sectionContent = []
    } else if (currentSection) {
      sectionContent.push(line)
    }
  })

  // Add final section
  if (currentSection && sectionContent.length > 0) {
    currentSection.content = sectionContent.join("\n")
    currentSection.endIndex = lines.length - 1
    sections.push(currentSection)
  }

  return sections
}

function detectSectionType(title: string): DocumentSection["type"] {
  const titleLower = title.toLowerCase()

  if (titleLower.includes("policy") || titleLower.includes("rule")) return "policy"
  if (titleLower.includes("contract") || titleLower.includes("agreement")) return "contract"
  if (titleLower.includes("guideline") || titleLower.includes("guide")) return "guideline"
  if (titleLower.includes("rule") || titleLower.includes("regulation")) return "rule"

  return "general"
}

// Process uploaded file into structured document
export async function processDocument(file: File): Promise<DocumentContent> {
  const content = await extractTextFromFile(file)
  const sections = parseDocumentSections(content, file.name)

  const metadata: DocumentMetadata = {
    wordCount: content.split(/\s+/).length,
    language: "en",
    documentType: detectDocumentType(file.name),
    extractedAt: new Date(),
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    filename: file.name,
    content,
    sections,
    metadata,
  }
}

function detectDocumentType(filename: string): string {
  const name = filename.toLowerCase()

  if (name.includes("handbook")) return "handbook"
  if (name.includes("contract")) return "contract"
  if (name.includes("policy")) return "policy"
  if (name.includes("guideline")) return "guidelines"
  if (name.includes("manual")) return "manual"

  return "document"
}
