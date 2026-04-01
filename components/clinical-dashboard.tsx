"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { DashboardHeader } from "@/components/dashboard-header"
import { ControlsBar } from "@/components/controls-bar"
import { SummaryStrip } from "@/components/summary-strip"
import { JourneyTable } from "@/components/journey-table"
import { DashboardFooter } from "@/components/dashboard-footer"
import type { FilterState, SortConfig, RAGBStatus, JourneyAPIResponse, DisplayJourney } from "@/lib/types"

const REFRESH_INTERVAL = 5 * 60 // 5 minutes in seconds

// Transform API response to display format
function transformAPIResponse(data: JourneyAPIResponse[]): DisplayJourney[] {
  return data.map((item) => ({
    ragb: item.ragb,
    patientName: item.patient_name,
    journeyId: item.journey_id,
    disability: item.disability,
    category: item.category,
    hospital: item.hospital,
    clinic: item.clinic,
    journeyType: item.journey_type,
    aptTime: item.apt_time,
    status: item.status,
    desk: item.desk,
  }))
}

// Get RAGB sort order (red first, then amber, then green, then blue)
function getRAGBSortOrder(status: RAGBStatus): number {
  const order = { red: 0, amber: 1, green: 2, blue: 3 }
  return order[status] ?? 4
}

export function ClinicalDashboard() {
  const { toast } = useToast()

  // Data state
  const [allJourneys, setAllJourneys] = useState<DisplayJourney[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    date: new Date(),
    contract: "all",
    search: "",
    ragFilters: { red: true, amber: true, green: true, blue: true },
    category: "all",
    hospital: "all",
  })

  // Sort state
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    column: "ragb",
    direction: "asc",
  })

  // Auto-refresh state
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshCountdown, setRefreshCountdown] = useState(REFRESH_INTERVAL)

  // Load data from API
  const loadData = useCallback(async () => {
    setIsLoading(true)
    try {
      const dateParam = format(filters.date, "yyyy-MM-dd")
      const response = await fetch(`/api/v1/journeys?date=${dateParam}`)
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        const detail = body?.message ?? `Status ${response.status}`
        toast({
          variant: "destructive",
          title: "Failed to load journeys",
          description: detail,
        })
        setAllJourneys([])
        return
      }
      const data: JourneyAPIResponse[] = await response.json()
      const transformed = transformAPIResponse(data)
      setAllJourneys(transformed)
      setLastUpdated(new Date())
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error"
      toast({
        variant: "destructive",
        title: "Connection error",
        description: `Could not reach the server: ${message}`,
      })
      setAllJourneys([])
    } finally {
      setIsLoading(false)
      setRefreshCountdown(REFRESH_INTERVAL)
    }
  }, [filters.date, toast])

  // Initial load
  useEffect(() => {
    loadData()
  }, [loadData])

  // Auto-refresh countdown
  useEffect(() => {
    if (!autoRefresh) return
    const timer = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          loadData()
          return REFRESH_INTERVAL
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [autoRefresh, loadData])

  // Extract unique filter options from data (frontend filtering logic)
  const categories = useMemo(() => {
    const set = new Set(allJourneys.map((j) => j.category).filter(Boolean))
    return Array.from(set).sort()
  }, [allJourneys])

  const hospitals = useMemo(() => {
    const set = new Set(allJourneys.map((j) => j.hospital).filter(Boolean))
    return Array.from(set).sort()
  }, [allJourneys])

  // Apply filters (all filtering is done on frontend)
  const filteredJourneys = useMemo(() => {
    let result = [...allJourneys]

    // RAGB filter
    result = result.filter((j) => filters.ragFilters[j.ragb])

    // Category filter
    if (filters.category !== "all") {
      result = result.filter((j) => j.category === filters.category)
    }

    // Hospital filter
    if (filters.hospital !== "all") {
      result = result.filter((j) => j.hospital === filters.hospital)
    }

    // Search filter
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase().trim()
      result = result.filter((j) => {
        return (
          j.patientName?.toLowerCase().includes(query) ||
          j.journeyId?.toLowerCase().includes(query) ||
          j.category?.toLowerCase().includes(query) ||
          j.hospital?.toLowerCase().includes(query) ||
          j.clinic?.toLowerCase().includes(query) ||
          j.disability?.toLowerCase().includes(query) ||
          j.desk?.toLowerCase().includes(query)
        )
      })
    }

    return result
  }, [allJourneys, filters])

  // Apply sorting
  const sortedJourneys = useMemo(() => {
    const sorted = [...filteredJourneys]
    const { column, direction } = sortConfig
    const multiplier = direction === "asc" ? 1 : -1

    sorted.sort((a, b) => {
      let comparison = 0

      switch (column) {
        case "ragb":
          comparison = getRAGBSortOrder(a.ragb) - getRAGBSortOrder(b.ragb)
          // Secondary sort by appt time
          if (comparison === 0) {
            comparison = (a.aptTime || "").localeCompare(b.aptTime || "")
          }
          break
        case "patient":
          comparison = (a.patientName || "").localeCompare(b.patientName || "")
          break
        case "category":
          comparison = (a.category || "").localeCompare(b.category || "")
          break
        case "apptTime":
          comparison = (a.aptTime || "").localeCompare(b.aptTime || "")
          break
        case "hospital":
          comparison = (a.hospital || "").localeCompare(b.hospital || "")
          break
        case "status":
          comparison = (a.status || "").localeCompare(b.status || "")
          break
        default:
          break
      }

      return comparison * multiplier
    })

    return sorted
  }, [filteredJourneys, sortConfig])

  // RAGB counts (from filtered data before RAGB toggle)
  const ragbCounts = useMemo(() => {
    // Count from data before RAGB filtering but after other filters
    let result = [...allJourneys]

    if (filters.category !== "all") {
      result = result.filter((j) => j.category === filters.category)
    }
    if (filters.hospital !== "all") {
      result = result.filter((j) => j.hospital === filters.hospital)
    }
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase().trim()
      result = result.filter((j) => {
        return (
          j.patientName?.toLowerCase().includes(query) ||
          j.journeyId?.toLowerCase().includes(query) ||
          j.category?.toLowerCase().includes(query) ||
          j.hospital?.toLowerCase().includes(query)
        )
      })
    }

    return {
      red: result.filter((j) => j.ragb === "red").length,
      amber: result.filter((j) => j.ragb === "amber").length,
      green: result.filter((j) => j.ragb === "green").length,
      blue: result.filter((j) => j.ragb === "blue").length,
      total: result.length,
    }
  }, [allJourneys, filters.category, filters.hospital, filters.search])

  // Handlers
  const handleFilterChange = useCallback((changes: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...changes }))
  }, [])

  const handleSort = useCallback((column: string) => {
    setSortConfig((prev) => ({
      column,
      direction: prev.column === column && prev.direction === "asc" ? "desc" : "asc",
    }))
  }, [])

  const handleToggleRAGBFilter = useCallback((status: RAGBStatus) => {
    setFilters((prev) => ({
      ...prev,
      ragFilters: {
        ...prev.ragFilters,
        [status]: !prev.ragFilters[status],
      },
    }))
  }, [])

  return (
    <div className="flex flex-col h-screen bg-background">
      <DashboardHeader />
      <ControlsBar
        filters={filters}
        onFilterChange={handleFilterChange}
        categories={categories}
        hospitals={hospitals}
        onRefresh={loadData}
        isLoading={isLoading}
        autoRefresh={autoRefresh}
        onAutoRefreshToggle={setAutoRefresh}
        refreshCountdown={refreshCountdown}
      />
      <SummaryStrip
        counts={ragbCounts}
        ragFilters={filters.ragFilters}
        onToggleFilter={handleToggleRAGBFilter}
        isLoading={isLoading}
      />
      <JourneyTable
        journeys={sortedJourneys}
        sortConfig={sortConfig}
        onSort={handleSort}
        isLoading={isLoading}
      />
      <DashboardFooter
        lastUpdated={lastUpdated}
        showingCount={sortedJourneys.length}
        totalCount={ragbCounts.total}
        autoRefresh={autoRefresh}
        refreshCountdown={refreshCountdown}
      />
    </div>
  )
}
