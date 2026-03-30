"use client"

import { format } from "date-fns"
import { CalendarIcon, Search, RefreshCw, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import type { FilterState } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ControlsBarProps {
  filters: FilterState
  onFilterChange: (filters: Partial<FilterState>) => void
  categories: string[]
  hospitals: string[]
  onRefresh: () => void
  isLoading: boolean
  autoRefresh: boolean
  onAutoRefreshToggle: (enabled: boolean) => void
  refreshCountdown: number
}

export function ControlsBar({
  filters,
  onFilterChange,
  categories,
  hospitals,
  onRefresh,
  isLoading,
  autoRefresh,
  onAutoRefreshToggle,
  refreshCountdown,
}: ControlsBarProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.hospital !== "all" ||
    !filters.ragFilters.red ||
    !filters.ragFilters.amber ||
    !filters.ragFilters.green ||
    !filters.ragFilters.blue

  return (
    <div className="border-b border-border bg-card px-6 py-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* Date Picker */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-[180px] justify-start text-left font-normal"
            >
              <CalendarIcon className="mr-2 size-4" />
              {format(filters.date, "dd/MM/yyyy")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={filters.date}
              onSelect={(date) => date && onFilterChange({ date })}
            />
          </PopoverContent>
        </Popover>

        {/* Category Filter */}
        <Select
          value={filters.category}
          onValueChange={(value) => onFilterChange({ category: value })}
        >
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Hospital Filter */}
        <Select
          value={filters.hospital}
          onValueChange={(value) => onFilterChange({ hospital: value })}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Hospitals" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Hospitals</SelectItem>
            {hospitals.map((h) => (
              <SelectItem key={h} value={h}>
                {h}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-[320px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search patient, journey ID..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="pl-9 pr-8"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* RAG(B) Filter Toggles */}
        <div className="flex items-center gap-1">
          <button
            onClick={() =>
              onFilterChange({
                ragFilters: { ...filters.ragFilters, red: !filters.ragFilters.red },
              })
            }
            className={cn(
              "flex items-center justify-center size-8 rounded-md text-xs font-bold border transition-all",
              filters.ragFilters.red
                ? "bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/30"
                : "bg-muted text-muted-foreground border-border opacity-40"
            )}
            aria-label={filters.ragFilters.red ? "Hide red risk journeys" : "Show red risk journeys"}
          >
            R
          </button>
          <button
            onClick={() =>
              onFilterChange({
                ragFilters: { ...filters.ragFilters, amber: !filters.ragFilters.amber },
              })
            }
            className={cn(
              "flex items-center justify-center size-8 rounded-md text-xs font-bold border transition-all",
              filters.ragFilters.amber
                ? "bg-[#FFFBEB] text-[#D97706] border-[#D97706]/30"
                : "bg-muted text-muted-foreground border-border opacity-40"
            )}
            aria-label={filters.ragFilters.amber ? "Hide amber risk journeys" : "Show amber risk journeys"}
          >
            A
          </button>
          <button
            onClick={() =>
              onFilterChange({
                ragFilters: { ...filters.ragFilters, green: !filters.ragFilters.green },
              })
            }
            className={cn(
              "flex items-center justify-center size-8 rounded-md text-xs font-bold border transition-all",
              filters.ragFilters.green
                ? "bg-[#ECFDF5] text-[#059669] border-[#059669]/30"
                : "bg-muted text-muted-foreground border-border opacity-40"
            )}
            aria-label={filters.ragFilters.green ? "Hide green risk journeys" : "Show green risk journeys"}
          >
            G
          </button>
          <button
            onClick={() =>
              onFilterChange({
                ragFilters: { ...filters.ragFilters, blue: !filters.ragFilters.blue },
              })
            }
            className={cn(
              "flex items-center justify-center size-8 rounded-md text-xs font-bold border transition-all",
              filters.ragFilters.blue
                ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/30"
                : "bg-muted text-muted-foreground border-border opacity-40"
            )}
            aria-label={filters.ragFilters.blue ? "Hide blue risk journeys" : "Show blue risk journeys"}
          >
            B
          </button>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onFilterChange({
                search: "",
                category: "all",
                hospital: "all",
                ragFilters: { red: true, amber: true, green: true, blue: true },
              })
            }
            className="text-xs text-muted-foreground"
          >
            Clear filters
          </Button>
        )}

        <div className="flex-1" />

        {/* Auto-refresh */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className={cn(
            "size-2 rounded-full transition-colors",
            autoRefresh ? "bg-[#059669] animate-pulse" : "bg-muted-foreground/30"
          )} />
          <span className="text-xs">Auto</span>
          <Switch checked={autoRefresh} onCheckedChange={onAutoRefreshToggle} />
          {autoRefresh && (
            <span className="text-xs font-mono tabular-nums text-muted-foreground">
              {Math.floor(refreshCountdown / 60)}:{String(refreshCountdown % 60).padStart(2, "0")}
            </span>
          )}
        </div>

        {/* Refresh Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={cn("size-4 mr-1.5", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>
    </div>
  )
}
