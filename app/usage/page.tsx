import { Header } from "@/components/header"
import { UsageDashboard } from "@/components/usage-dashboard"

export default function UsagePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <UsageDashboard />
        </div>
      </main>
    </div>
  )
}
