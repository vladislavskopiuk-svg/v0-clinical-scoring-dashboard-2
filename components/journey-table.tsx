"use client"

import { useState, Fragment } from "react"
import { formatDistanceToNow } from "date-fns"
import { ChevronDown, ChevronRight, ArrowUp, ArrowDown } from "lucide-react"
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
import { DetailPanel } from "@/components/detail-panel"
import type { ScoredJourney, SortConfig } from "@/lib/types"
import { cn } from "@/lib/utils"

interface JourneyTableProps {
  journeys: ScoredJourney[]
  sortConfig: SortConfig
  onSort: (column: string) => void
  isLoading: boolean
}

const ragStyles = {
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
}

function formatPatientName(journey: ScoredJourney): string {
  const p = journey.PassengerDetails
  const surname = (p.Surname || "").toUpperCase()
  const forename = p.Forename || ""
  const title = p.Title ? ` (${p.Title})` : ""
  return `${surname}, ${forename}${title}`
}

function formatPickup(journey: ScoredJourney): string {
  const j = journey.JourneyDetails
  if (j.PickupHospital?.HospitalText) return j.PickupHospital.HospitalText
  if (j.PickupAddress) {
    const parts = [j.PickupAddress.Town, j.PickupAddress.PostCode].filter(Boolean)
    return j.PickupAddress.Line1 ? `${j.PickupAddress.Line1}, ${parts.join(" ")}` : parts.join(", ")
  }
  return "-"
}

function formatDropoff(journey: ScoredJourney): string {
  const j = journey.JourneyDetails
  if (j.DropOffHospital?.HospitalText) {
    return j.DropOffHospital.ClinicText
      ? `${j.DropOffHospital.HospitalText}, ${j.DropOffHospital.ClinicText}`
      : j.DropOffHospital.HospitalText
  }
  if (j.DropOffAddress) {
    const parts = [j.DropOffAddress.Town, j.DropOffAddress.PostCode].filter(Boolean)
    return parts.join(", ")
  }
  return "-"
}

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return "-"
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
  } catch {
    return dateStr
  }
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen) + "..."
}

const sortableColumns = [
  { key: "rag", label: "RAG", width: "w-[50px]" },
  { key: "patient", label: "Patient", width: "w-[180px]" },
  { key: "chi", label: "CHI / Hosp No", width: "w-[120px]" },
  { key: "category", label: "Category", width: "w-[120px]" },
  { key: "apptTime", label: "Appt Time", width: "w-[80px]" },
  { key: "pickup", label: "Pickup", width: "w-[180px]", sortable: false },
  { key: "dropoff", label: "Drop-off", width: "w-[180px]", sortable: false },
  { key: "cancelReason", label: "Cancel Reason", width: "w-[200px]" },
  { key: "lastModified", label: "Last Modified", width: "w-[100px]" },
  { key: "status", label: "Status", width: "w-[100px]" },
  { key: "contract", label: "Contract", width: "w-[140px]" },
  { key: "actions", label: "", width: "w-[50px]", sortable: false },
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
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const toggleRow = (journeyId: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(journeyId)) {
        next.delete(journeyId)
      } else {
        next.add(journeyId)
      }
      return next
    })
  }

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
              const isSortable = col.sortable !== false
              return (
                <TableHead
                  key={col.key}
                  className={cn(
                    col.width,
                    "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                    isSortable && "cursor-pointer select-none group"
                  )}
                  onClick={() => isSortable && onSort(col.key)}
                >
                  <span className="flex items-center gap-1.5">
                    {col.label}
                    {isSortable && <SortIcon column={col.key} sortConfig={sortConfig} />}
                  </span>
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {journeys.map((journey) => {
            const id = journey.JourneyDetails.JourneyID
            const isExpanded = expandedRows.has(id)
            const style = ragStyles[journey.ragStatus]
            const isCriticalCategory =
              journey.ragStatus === "red" &&
              journey.JourneyDetails.Category

            return (
              <Fragment key={id}>
                <TableRow
                  className={cn(
                    style.border,
                    style.bg,
                    style.hoverBg,
                    "cursor-pointer transition-colors border-b-0"
                  )}
                  onClick={() => toggleRow(id)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      toggleRow(id)
                    }
                  }}
                  aria-expanded={isExpanded}
                >
                  {/* RAG Indicator */}
                  <TableCell className="text-center">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          className={cn(
                            "inline-flex items-center justify-center size-7 rounded-full text-[10px] font-bold leading-none",
                            style.dot,
                            "text-[#FFFFFF]"
                          )}
                          aria-label={`${style.ariaLabel} - ${journey.ragReason}`}
                        >
                          {style.label}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="font-medium">{style.ariaLabel.toUpperCase()}</p>
                        <p className="text-xs opacity-80 mt-0.5">{journey.ragReason}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TableCell>

                  {/* Patient */}
                  <TableCell className={cn("font-medium text-sm", style.text)}>
                    {formatPatientName(journey)}
                  </TableCell>

                  {/* CHI / Hosp No */}
                  <TableCell className="text-sm font-mono">
                    {journey.PassengerDetails.CHI || journey.PassengerDetails.HospitalNumber || "-"}
                  </TableCell>

                  {/* Category */}
                  <TableCell>
                    <span
                      className={cn(
                        "text-sm",
                        isCriticalCategory && "font-semibold text-[#DC2626]"
                      )}
                    >
                      {journey.JourneyDetails.Category || "-"}
                    </span>
                  </TableCell>

                  {/* Appt Time */}
                  <TableCell className="text-sm font-mono tabular-nums">
                    {journey.JourneyDetails.ApptTime || "-"}
                  </TableCell>

                  {/* Pickup */}
                  <TableCell className="text-sm max-w-[180px]">
                    <span className="truncate block">{formatPickup(journey)}</span>
                  </TableCell>

                  {/* Drop-off */}
                  <TableCell className="text-sm max-w-[180px]">
                    <span className="truncate block">{formatDropoff(journey)}</span>
                  </TableCell>

                  {/* Cancel Reason */}
                  <TableCell className="text-sm max-w-[200px]">
                    {journey.JourneyDetails.CancelReason ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="truncate block cursor-default">
                            {truncate(journey.JourneyDetails.CancelReason, 50)}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-sm">
                          {journey.JourneyDetails.CancelReason}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>

                  {/* Last Modified */}
                  <TableCell className="text-sm text-muted-foreground">
                    {formatRelativeTime(journey.JourneyDetails.DateModified)}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    {journey.JourneyDetails.JrnyStatusText ? (
                      <Badge
                        variant={
                          journey.JourneyDetails.JrnyStatusText === "Cancelled"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {journey.JourneyDetails.JrnyStatusText}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>

                  {/* Contract */}
                  <TableCell className="text-sm">
                    {journey.JourneyDetails.ContractText || "-"}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-center">
                    {isExpanded ? (
                      <ChevronDown className="size-4 text-muted-foreground mx-auto" />
                    ) : (
                      <ChevronRight className="size-4 text-muted-foreground mx-auto" />
                    )}
                  </TableCell>
                </TableRow>

                {/* Expanded Detail Panel */}
                {isExpanded && (
                  <TableRow className={cn(style.border, "hover:bg-transparent")}>
                    <TableCell colSpan={12} className="p-0">
                      <DetailPanel journey={journey} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
