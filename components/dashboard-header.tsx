"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Activity, ShieldCheck } from "lucide-react"

export function DashboardHeader() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null)

  useEffect(() => {
    setCurrentTime(new Date())
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center size-10 rounded-lg bg-[#005EB8] text-[#FFFFFF]">
          <ShieldCheck className="size-6" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground tracking-tight">
            Clinical Scoring Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            RAG(B) Patient Journey Risk Assessment
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Activity className="size-4 text-[#059669]" />
        <div className="text-right">
          <div className="font-mono font-medium text-foreground tabular-nums">
            {currentTime ? format(currentTime, "HH:mm:ss") : "--:--:--"}
          </div>
          <div className="text-xs">
            {currentTime ? format(currentTime, "EEEE, d MMMM yyyy") : "\u00A0"}
          </div>
        </div>
      </div>
    </header>
  )
}
