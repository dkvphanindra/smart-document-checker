"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File, X, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"

interface UploadedFile {
  id: string
  name: string
  size: number
  file: File
  status: "uploading" | "uploaded" | "processing" | "processed" | "error"
  progress: number
}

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

interface DocumentUploadProps {
  onAnalysisComplete?: (result: AnalysisResult) => void
}

export function DocumentUpload({ onAnalysisComplete }: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const { toast } = useToast()

  const trackUsageEvent = async (eventType: string, details: any, sessionId: string) => {
    try {
      const response = await fetch("/api/usage/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType, details, sessionId }),
      })

      if (!response.ok) {
        const error = await response.json()
        if (response.status === 429) {
          toast({
            title: "Usage limit exceeded",
            description: error.reason,
            variant: "destructive",
          })
          return false
        }
      }
      return true
    } catch (error) {
      console.error("Usage tracking error:", error)
      return true // Don't block the operation if tracking fails
    }
  }

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const sessionId = `session-${Date.now()}`

      // Track file upload usage
      for (const file of acceptedFiles) {
        const canProceed = await trackUsageEvent("document_upload", { fileSize: file.size }, sessionId)
        if (!canProceed) return
      }

      const newFiles = acceptedFiles.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        file,
        status: "uploaded" as const,
        progress: 100,
      }))

      setFiles((prev) => [...prev, ...newFiles])

      toast({
        title: "Files uploaded",
        description: `${acceptedFiles.length} file(s) ready for analysis`,
      })
    },
    [toast],
  )

  const removeFile = (fileId: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== fileId))
  }

  const startAnalysis = async () => {
    if (files.length < 2) {
      toast({
        title: "Error",
        description: "At least 2 documents are required for analysis",
        variant: "destructive",
      })
      return
    }

    const sessionId = `session-${Date.now()}`

    // Track document analysis usage
    const canProceed = await trackUsageEvent("document_analysis", { documentCount: files.length }, sessionId)
    if (!canProceed) return

    setIsAnalyzing(true)
    setFiles((prev) => prev.map((file) => ({ ...file, status: "processing" })))

    try {
      const formData = new FormData()
      files.forEach((file) => {
        formData.append("files", file.file)
      })

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Analysis failed")
      }

      const result: AnalysisResult = await response.json()

      setFiles((prev) => prev.map((file) => ({ ...file, status: "processed" })))

      toast({
        title: "Analysis complete",
        description: `Found ${result.stats.totalConflicts} potential conflicts`,
      })

      onAnalysisComplete?.(result)
    } catch (error) {
      console.error("Analysis error:", error)
      setFiles((prev) => prev.map((file) => ({ ...file, status: "error" })))

      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 5,
  })

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold">Upload Documents</h2>
        <p className="text-muted-foreground">Upload 2-5 documents to analyze for contradictions and conflicts</p>
      </div>

      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        {isDragActive ? (
          <p className="text-lg">Drop the files here...</p>
        ) : (
          <div className="space-y-2">
            <p className="text-lg">Drag & drop files here, or click to select</p>
            <p className="text-sm text-muted-foreground">Supports PDF, DOC, DOCX, TXT files (max 5 files)</p>
          </div>
        )}
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-medium">Uploaded Files ({files.length})</h3>
          <div className="space-y-2">
            {files.map((file) => (
              <Card key={file.id} className="p-4">
                <div className="flex items-center gap-3">
                  <File className="w-8 h-8 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                    {file.status === "uploading" && <Progress value={file.progress} className="mt-2" />}
                  </div>
                  <div className="flex items-center gap-2">
                    {file.status === "uploaded" && <CheckCircle className="w-5 h-5 text-green-500" />}
                    {file.status === "processing" && (
                      <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    )}
                    {file.status === "processed" && <CheckCircle className="w-5 h-5 text-green-500" />}
                    {file.status === "error" && <AlertCircle className="w-5 h-5 text-red-500" />}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(file.id)}
                      className="text-muted-foreground hover:text-destructive"
                      disabled={isAnalyzing}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Analysis Button */}
      {files.length >= 2 && (
        <div className="text-center">
          <Button
            onClick={startAnalysis}
            disabled={isAnalyzing || files.some((f) => f.status === "uploading")}
            size="lg"
            className="px-8"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Analyzing Documents...
              </>
            ) : (
              "Start AI Analysis"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
