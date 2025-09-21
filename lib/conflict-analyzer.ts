import type { DocumentContent, ConflictDetection } from "./document-processor"

// Keywords that often indicate conflicting information
const CONFLICT_KEYWORDS = {
  time: ["deadline", "due", "before", "after", "by", "until", "pm", "am", "midnight", "noon"],
  duration: ["days", "weeks", "months", "hours", "minutes", "notice", "period"],
  requirements: ["must", "required", "mandatory", "minimum", "maximum", "at least", "no more than"],
  percentages: ["%", "percent", "percentage"],
  quantities: ["all", "any", "some", "none", "every", "each"],
}

// Analyze multiple documents for conflicts and contradictions
export async function analyzeDocumentsForConflicts(documents: DocumentContent[]): Promise<ConflictDetection[]> {
  const conflicts: ConflictDetection[] = []

  // Compare each document with every other document
  for (let i = 0; i < documents.length; i++) {
    for (let j = i + 1; j < documents.length; j++) {
      const doc1 = documents[i]
      const doc2 = documents[j]

      const documentConflicts = await compareDocuments(doc1, doc2)
      conflicts.push(...documentConflicts)
    }
  }

  return conflicts.sort((a, b) => {
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
    return severityOrder[b.severity] - severityOrder[a.severity]
  })
}

// Compare two documents and find conflicts
async function compareDocuments(doc1: DocumentContent, doc2: DocumentContent): Promise<ConflictDetection[]> {
  const conflicts: ConflictDetection[] = []

  // Check for time/deadline conflicts
  conflicts.push(...findTimeConflicts(doc1, doc2))

  // Check for numerical conflicts (percentages, quantities)
  conflicts.push(...findNumericalConflicts(doc1, doc2))

  // Check for policy contradictions
  conflicts.push(...findPolicyContradictions(doc1, doc2))

  // Check for requirement conflicts
  conflicts.push(...findRequirementConflicts(doc1, doc2))

  return conflicts
}

// Find time and deadline related conflicts
function findTimeConflicts(doc1: DocumentContent, doc2: DocumentContent): ConflictDetection[] {
  const conflicts: ConflictDetection[] = []

  // Look for notice period conflicts
  const noticePattern1 = doc1.content.match(/(two weeks?|2 weeks?|one month|1 month|30 days?)\s+notice/gi)
  const noticePattern2 = doc2.content.match(/(two weeks?|2 weeks?|one month|1 month|30 days?)\s+notice/gi)

  if (noticePattern1 && noticePattern2) {
    const notice1 = noticePattern1[0].toLowerCase()
    const notice2 = noticePattern2[0].toLowerCase()

    if (notice1 !== notice2) {
      conflicts.push({
        id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        type: "contradiction",
        severity: "high",
        description: `Notice period requirements differ between documents`,
        document1: {
          id: doc1.id,
          filename: doc1.filename,
          excerpt: getExcerptContaining(doc1.content, noticePattern1[0]),
          section: findSectionContaining(doc1, noticePattern1[0]),
        },
        document2: {
          id: doc2.id,
          filename: doc2.filename,
          excerpt: getExcerptContaining(doc2.content, noticePattern2[0]),
          section: findSectionContaining(doc2, noticePattern2[0]),
        },
        suggestedResolution: "Standardize notice period requirements across all documents",
        confidence: 0.9,
      })
    }
  }

  // Look for deadline time conflicts
  const timePattern1 = doc1.content.match(/(\d{1,2}:\d{2}\s*(AM|PM)|midnight|noon|\d{1,2}\s*(AM|PM))/gi)
  const timePattern2 = doc2.content.match(/(\d{1,2}:\d{2}\s*(AM|PM)|midnight|noon|\d{1,2}\s*(AM|PM))/gi)

  if (timePattern1 && timePattern2) {
    const time1 = timePattern1[0].toLowerCase()
    const time2 = timePattern2[0].toLowerCase()

    if (
      time1 !== time2 &&
      (time1.includes("pm") || time1.includes("midnight")) &&
      (time2.includes("pm") || time2.includes("midnight"))
    ) {
      conflicts.push({
        id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        type: "contradiction",
        severity: "medium",
        description: `Different deadline times specified in documents`,
        document1: {
          id: doc1.id,
          filename: doc1.filename,
          excerpt: getExcerptContaining(doc1.content, timePattern1[0]),
          section: findSectionContaining(doc1, timePattern1[0]),
        },
        document2: {
          id: doc2.id,
          filename: doc2.filename,
          excerpt: getExcerptContaining(doc2.content, timePattern2[0]),
          section: findSectionContaining(doc2, timePattern2[0]),
        },
        suggestedResolution: "Clarify and standardize deadline times across all documents",
        confidence: 0.85,
      })
    }
  }

  return conflicts
}

// Find numerical conflicts (percentages, quantities)
function findNumericalConflicts(doc1: DocumentContent, doc2: DocumentContent): ConflictDetection[] {
  const conflicts: ConflictDetection[] = []

  // Look for percentage conflicts
  const percentPattern1 = doc1.content.match(/(\d+)%|\b(\d+)\s*percent/gi)
  const percentPattern2 = doc2.content.match(/(\d+)%|\b(\d+)\s*percent/gi)

  if (percentPattern1 && percentPattern2) {
    percentPattern1.forEach((percent1) => {
      percentPattern2.forEach((percent2) => {
        const num1 = Number.parseInt(percent1.match(/\d+/)?.[0] || "0")
        const num2 = Number.parseInt(percent2.match(/\d+/)?.[0] || "0")

        if (num1 !== num2 && Math.abs(num1 - num2) >= 5) {
          // Check if they're talking about similar things (attendance, completion, etc.)
          const context1 = getExcerptContaining(doc1.content, percent1).toLowerCase()
          const context2 = getExcerptContaining(doc2.content, percent2).toLowerCase()

          if (
            (context1.includes("attendance") && context2.includes("attendance")) ||
            (context1.includes("completion") && context2.includes("completion")) ||
            (context1.includes("required") && context2.includes("required"))
          ) {
            conflicts.push({
              id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              type: "contradiction",
              severity: "medium",
              description: `Different percentage requirements found`,
              document1: {
                id: doc1.id,
                filename: doc1.filename,
                excerpt: context1,
                section: findSectionContaining(doc1, percent1),
              },
              document2: {
                id: doc2.id,
                filename: doc2.filename,
                excerpt: context2,
                section: findSectionContaining(doc2, percent2),
              },
              suggestedResolution: "Align percentage requirements to ensure consistency",
              confidence: 0.8,
            })
          }
        }
      })
    })
  }

  return conflicts
}

// Find policy contradictions
function findPolicyContradictions(doc1: DocumentContent, doc2: DocumentContent): ConflictDetection[] {
  const conflicts: ConflictDetection[] = []

  // Look for file format conflicts
  const formatPattern1 = doc1.content.match(/PDF\s+format\s+only|only\s+PDF|PDF\s+files?\s+only/gi)
  const formatPattern2 = doc2.content.match(/PDF,?\s*(DOC|DOCX)|multiple\s+formats?|various\s+formats?/gi)

  if (formatPattern1 && formatPattern2) {
    conflicts.push({
      id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: "contradiction",
      severity: "low",
      description: "Conflicting file format requirements",
      document1: {
        id: doc1.id,
        filename: doc1.filename,
        excerpt: getExcerptContaining(doc1.content, formatPattern1[0]),
        section: findSectionContaining(doc1, formatPattern1[0]),
      },
      document2: {
        id: doc2.id,
        filename: doc2.filename,
        excerpt: getExcerptContaining(doc2.content, formatPattern2[0]),
        section: findSectionContaining(doc2, formatPattern2[0]),
      },
      suggestedResolution: "Standardize accepted file formats across all documents",
      confidence: 0.75,
    })
  }

  return conflicts
}

// Find requirement conflicts
function findRequirementConflicts(doc1: DocumentContent, doc2: DocumentContent): ConflictDetection[] {
  const conflicts: ConflictDetection[] = []

  // Look for file size conflicts
  const sizePattern1 = doc1.content.match(/(\d+)\s*MB\s+(?:per\s+)?(?:file|submission)/gi)
  const sizePattern2 = doc2.content.match(/(\d+)\s*MB\s+(?:per\s+)?(?:file|submission)/gi)

  if (sizePattern1 && sizePattern2) {
    const size1 = Number.parseInt(sizePattern1[0].match(/\d+/)?.[0] || "0")
    const size2 = Number.parseInt(sizePattern2[0].match(/\d+/)?.[0] || "0")

    if (size1 !== size2) {
      conflicts.push({
        id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        type: "contradiction",
        severity: "low",
        description: "Different file size limits specified",
        document1: {
          id: doc1.id,
          filename: doc1.filename,
          excerpt: getExcerptContaining(doc1.content, sizePattern1[0]),
          section: findSectionContaining(doc1, sizePattern1[0]),
        },
        document2: {
          id: doc2.id,
          filename: doc2.filename,
          excerpt: getExcerptContaining(doc2.content, sizePattern2[0]),
          section: findSectionContaining(doc2, sizePattern2[0]),
        },
        suggestedResolution: "Establish consistent file size limits across all documents",
        confidence: 0.9,
      })
    }
  }

  return conflicts
}

// Helper function to get text excerpt containing a specific phrase
function getExcerptContaining(content: string, phrase: string, contextWords = 15): string {
  const words = content.split(/\s+/)
  const phraseWords = phrase.split(/\s+/)

  for (let i = 0; i <= words.length - phraseWords.length; i++) {
    const slice = words.slice(i, i + phraseWords.length).join(" ")
    if (slice.toLowerCase().includes(phrase.toLowerCase())) {
      const start = Math.max(0, i - contextWords)
      const end = Math.min(words.length, i + phraseWords.length + contextWords)
      return words.slice(start, end).join(" ")
    }
  }

  return phrase
}

// Helper function to find which section contains a specific phrase
function findSectionContaining(doc: DocumentContent, phrase: string): string {
  for (const section of doc.sections) {
    if (section.content.toLowerCase().includes(phrase.toLowerCase())) {
      return section.title
    }
  }
  return "Unknown Section"
}
