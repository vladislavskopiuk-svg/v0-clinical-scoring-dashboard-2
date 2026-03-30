"use client"

import { Fragment } from "react"
import { ArrowUp, ArrowDown } from "lucide-react"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import type { DisplayJourney, SortConfig, RAGBStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

interface JourneyTableProps {
  journeys: DisplayJourney[]
  sortConfig: SortConfig
  onSort: (column: string) => void
  isLoading: boolean
}

const ragbStyles: Record<RAGBStatus, {
  border: string
  bg: string
  hoverBg: string
  dot: string
  text: string
  label: string
  ariaLabel: string
}> = {
  red: {
    border: "border-l-4 border-l-[#DC2626]",
    bg: "bg-[#FEF2F2]",
    hoverBg: "hover:bg-[#FEE2E2]",
    dot: "bg-[#DC2626]",
    text: "text-[#991B1B]",
    label: "R",
    ariaLabel: "Red risk",
  },
  amber: {
    border: "border-l-4 border-l-[#D97706]",
    bg: "bg-[#FFFBEB]",
    hoverBg: "hover:bg-[#FEF3C7]",
    dot: "bg-[#D97706]",
    text: "text-[#92400E]",
    label: "A",
    ariaLabel: "Amber risk",
  },
  green: {
    border: "border-l-4 border-l-[#059669]",
    bg: "bg-[#ECFDF5]",
    hoverBg: "hover:bg-[#D1FAE5]",
    dot: "bg-[#059669]",
    text: "text-[#065F46]",
    label: "G",
    ariaLabel: "Green risk",
  },
  blue: {
    border: "border-l-4 border-l-[#2563EB]",
    bg: "bg-[#EFF6FF]",
    hoverBg: "hover:bg-[#DBEAFE]",
    dot: "bg-[#2563EB]",
    text: "text-[#1E40AF]",
    label: "B",
    ariaLabel: "Blue status",
  },
}

function formatTime(timeStr: string): string {
  if (!timeStr) return "-"
  // Handle both "HH:MM:SS" and "HH:MM:SS.sss" formats
  const parts = timeStr.split(":")
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`
  }
  return timeStr
}

const sortableColumns = [
  { key: "ragb", label: "RAG(B)", width: "w-[60px]" },
  { key: "patient", label: "Patient", width: "w-[200px]" },
  { key: "journeyId", label: "Journey ID", width: "w-[140px]" },
  { key: "disability", label: "Disability", width: "w-[150px]" },
  { key: "category", label: "Category", width: "w-[140px]" },
  { key: "hospital", label: "Hospital", width: "w-[180px]" },
  { key: "clinic", label: "Clinic", width: "w-[140px]" },
  { key: "journeyType", label: "Type", width: "w-[100px]" },
  { key: "apptTime", label: "Appt Time", width: "w-[90px]" },
  { key: "status", label: "Status", width: "w-[100px]" },
  { key: "desk", label: "Desk", width: "w-[70px]" },
]

function SortIcon({ column, sortConfig }: { column: string; sortConfig: SortConfig }) {
  if (sortConfig.column !== column) {
    return <ArrowUp className="size-3 opacity-0 group-hover:opacity-30 transition-opacity" />
  }
  return sortConfig.direction === "asc" ? (
    <ArrowUp className="size-3 text-foreground" />
  ) : (
    <ArrowDown className="size-3 text-foreground" />
  )
}

export function JourneyTable({
  journeys,
  sortConfig,
  onSort,
  isLoading,
}: JourneyTableProps) {

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block size-8 animate-spin rounded-full border-4 border-muted border-t-[#005EB8]" />
          <p className="mt-3 text-sm text-muted-foreground">Loading journey data...</p>
        </div>
      </div>
    )
  }

  if (journeys.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
            <svg className="size-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-base font-medium text-foreground">No journeys found</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Try selecting a different date or adjusting your filters.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-card">
          <TableRow className="hover:bg-card">
            {sortableColumns.map((col) => {
              return (
                <TableHead
                  key={col.key}
                  className={cn(
                    col.width,
                    "text-xs font-semibold uppercase tracking-wider text-muted-foreground cursor-pointer select-none group"
                  )}
                  onClick={() => onSort(col.key)}
                >
                  <span className="flex items-center gap-1.5">
                    {col.label}
                    <SortIcon column={col.key} sortConfig={sortConfig} />
                  </span>
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {journeys.map((journey) => {
            const style = ragbStyles[journey.ragb]
            const isCriticalCategory =
              journey.ragb === "red" && journey.category

            return (
              <Fragment key={journey.journeyId}>
                <TableRow
                  className={cn(
                    style.border,
                    style.bg,
                    style.hoverBg,
                    "transition-colors"
                  )}
                >
                  {/* RAG(B) Indicator */}
                  <TableCell className="text-center">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          className={cn(
                            "inline-flex items-center justify-center size-7 rounded-full text-[10px] font-bold leading-none",
                            style.dot,
                            "text-[#FFFFFF]"
                          )}
                          aria-label={style.ariaLabel}
                        >
                          {style.label}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="font-medium">{style.ariaLabel.toUpperCase()}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TableCell>

                  {/* Patient */}
                  <TableCell className={cn("font-medium text-sm", style.text)}>
                    {journey.patientName || "-"}
                  </TableCell>

                  {/* Journey ID */}
                  <TableCell className="text-sm font-mono">
                    {journey.journeyId || "-"}
                  </TableCell>

                  {/* Disability */}
                  <TableCell className="text-sm">
                    {journey.disability || "-"}
                  </TableCell>

                  {/* Category */}
                  <TableCell>
                    <span
                      className={cn(
                        "text-sm",
                        isCriticalCategory && "font-semibold text-[#DC2626]"
                      )}
                    >
                      {journey.category || "-"}
                    </span>
                  </TableCell>

                  {/* Hospital */}
                  <TableCell className="text-sm max-w-[180px]">
                    <span className="truncate block">{journey.hospital || "-"}</span>
                  </TableCell>

                  {/* Clinic */}
                  <TableCell className="text-sm max-w-[140px]">
                    <span className="truncate block">{journey.clinic || "-"}</span>
                  </TableCell>

                  {/* Journey Type */}
                  <TableCell className="text-sm">
                    {journey.journeyType || "-"}
                  </TableCell>

                  {/* Appt Time */}
                  <TableCell className="text-sm font-mono tabular-nums">
                    {formatTime(journey.aptTime)}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    {journey.status ? (
                      <Badge
                        variant={
                          journey.status === "Cancelled"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {journey.status}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>

                  {/* Desk */}
                  <TableCell className="text-sm font-mono">
                    {journey.desk || "-"}
                  </TableCell>
                </TableRow>
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
