import { Header } from "@/components/header"
import { ExternalMonitoring } from "@/components/external-monitoring"

export default function MonitoringPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <ExternalMonitoring />
        </div>
      </main>
    </div>
  )
}
