"use client"

import { format } from "date-fns"

interface DashboardFooterProps {
  lastUpdated: Date | null
  showingCount: number
  totalCount: number
  autoRefresh: boolean
  refreshCountdown: number
}

export function DashboardFooter({
  lastUpdated,
  showingCount,
  totalCount,
  autoRefresh,
  refreshCountdown,
}: DashboardFooterProps) {
  return (
    <footer className="flex items-center justify-between border-t border-border bg-card px-6 py-2 text-xs text-muted-foreground">
      <span>
        Data as of:{" "}
        {lastUpdated ? format(lastUpdated, "dd/MM/yyyy HH:mm:ss") : "-"}
      </span>
      <span>
        Showing {showingCount} of {totalCount} journeys
      </span>
      {autoRefresh && (
        <span className="font-mono tabular-nums">
          Next refresh in: {Math.floor(refreshCountdown / 60)}:
          {String(refreshCountdown % 60).padStart(2, "0")}
        </span>
      )}
      <span>v1.0 - Phase 1</span>
    </footer>
  )
}
