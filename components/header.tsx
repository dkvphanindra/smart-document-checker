import { FileText, Settings, Bell, BarChart3, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">Smart Doc Checker</h1>
              <p className="text-sm text-muted-foreground">AI Document Analysis</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link href="/monitoring">
              <Button variant="ghost" size="icon">
                <Globe className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/usage">
              <Button variant="ghost" size="icon">
                <BarChart3 className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
