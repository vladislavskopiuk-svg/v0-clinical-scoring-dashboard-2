"use client"

import type { RAGBStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

interface SummaryStripProps {
  counts: {
    red: number
    amber: number
    green: number
    blue: number
    total: number
  }
  ragFilters: {
    red: boolean
    amber: boolean
    green: boolean
    blue: boolean
  }
  onToggleFilter: (status: RAGBStatus) => void
  isLoading: boolean
}

export function SummaryStrip({
  counts,
  ragFilters,
  onToggleFilter,
  isLoading,
}: SummaryStripProps) {
  const badges = [
    {
      key: "red" as RAGBStatus,
      label: "Red",
      count: counts.red,
      bgColor: "bg-[#FEF2F2]",
      textColor: "text-[#DC2626]",
      borderColor: "border-[#DC2626]/20",
      dotColor: "bg-[#DC2626]",
      active: ragFilters.red,
    },
    {
      key: "amber" as RAGBStatus,
      label: "Amber",
      count: counts.amber,
      bgColor: "bg-[#FFFBEB]",
      textColor: "text-[#D97706]",
      borderColor: "border-[#D97706]/20",
      dotColor: "bg-[#D97706]",
      active: ragFilters.amber,
    },
    {
      key: "green" as RAGBStatus,
      label: "Green",
      count: counts.green,
      bgColor: "bg-[#ECFDF5]",
      textColor: "text-[#059669]",
      borderColor: "border-[#059669]/20",
      dotColor: "bg-[#059669]",
      active: ragFilters.green,
    },
    {
      key: "blue" as RAGBStatus,
      label: "Blue",
      count: counts.blue,
      bgColor: "bg-[#EFF6FF]",
      textColor: "text-[#2563EB]",
      borderColor: "border-[#2563EB]/20",
      dotColor: "bg-[#2563EB]",
      active: ragFilters.blue,
    },
    {
      key: null,
      label: "Total",
      count: counts.total,
      bgColor: "bg-secondary",
      textColor: "text-secondary-foreground",
      borderColor: "border-border",
      dotColor: "bg-muted-foreground",
      active: true,
    },
  ]

  return (
    <div className="flex items-center gap-3 border-b border-border bg-card px-6 py-2.5">
      {badges.map((badge) => (
        <button
          key={badge.label}
          onClick={() => badge.key && onToggleFilter(badge.key)}
          disabled={!badge.key}
          className={cn(
            "flex items-center gap-2.5 rounded-lg border px-4 py-2 transition-all",
            badge.bgColor,
            badge.borderColor,
            badge.key ? "cursor-pointer hover:shadow-sm" : "cursor-default",
            !badge.active && "opacity-40"
          )}
          aria-label={`${badge.label}: ${isLoading ? "loading" : badge.count} journeys${badge.key ? ". Click to toggle filter." : ""}`}
        >
          <span
            className={cn(
              "flex items-center justify-center size-3 rounded-full",
              badge.dotColor
            )}
          />
          <span className={cn("text-sm font-medium", badge.textColor)}>
            {badge.label}
          </span>
          <span className={cn("text-lg font-bold tabular-nums", badge.textColor)}>
            {isLoading ? "\u2014" : badge.count}
          </span>
        </button>
      ))}
    </div>
  )
}
