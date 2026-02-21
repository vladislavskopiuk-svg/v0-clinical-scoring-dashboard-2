"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { ControlsBar } from "@/components/controls-bar"
import { SummaryStrip } from "@/components/summary-strip"
import { JourneyTable } from "@/components/journey-table"
import { DashboardFooter } from "@/components/dashboard-footer"
import { generateMockJourneys } from "@/lib/mock-data"
import { scoreJourneys, getRAGSortOrder } from "@/lib/scoring"
import type { FilterState, SortConfig, ScoredJourney, RAGStatus } from "@/lib/types"

const REFRESH_INTERVAL = 5 * 60 // 5 minutes in seconds

export function ClinicalDashboard() {
  // Data state
  const [allJourneys, setAllJourneys] = useState<ScoredJourney[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    date: new Date(),
    contract: "all",
    search: "",
    ragFilters: { red: true, amber: true, green: true },
    category: "all",
    hospital: "all",
  })

  // Sort state
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    column: "rag",
    direction: "asc",
  })

  // Auto-refresh state
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshCountdown, setRefreshCountdown] = useState(REFRESH_INTERVAL)

  // Load data
  const loadData = useCallback(async () => {
    setIsLoading(true)
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 800))
    const mockData = generateMockJourneys()
    const scored = scoreJourneys(mockData)
    setAllJourneys(scored)
    setLastUpdated(new Date())
    setIsLoading(false)
    setRefreshCountdown(REFRESH_INTERVAL)
  }, [])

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

  // Extract unique filter options from data
  const contracts = useMemo(() => {
    const set = new Set(allJourneys.map((j) => j.JourneyDetails.ContractText).filter(Boolean) as string[])
    return Array.from(set).sort()
  }, [allJourneys])

  const categories = useMemo(() => {
    const set = new Set(allJourneys.map((j) => j.JourneyDetails.Category).filter(Boolean) as string[])
    return Array.from(set).sort()
  }, [allJourneys])

  const hospitals = useMemo(() => {
    const set = new Set(
      allJourneys
        .map((j) => j.JourneyDetails.DropOffHospital?.HospitalText)
        .filter(Boolean) as string[]
    )
    return Array.from(set).sort()
  }, [allJourneys])

  // Apply filters
  const filteredJourneys = useMemo(() => {
    let result = [...allJourneys]

    // RAG filter
    result = result.filter((j) => filters.ragFilters[j.ragStatus])

    // Contract filter
    if (filters.contract !== "all") {
      result = result.filter((j) => j.JourneyDetails.ContractText === filters.contract)
    }

    // Category filter
    if (filters.category !== "all") {
      result = result.filter((j) => j.JourneyDetails.Category === filters.category)
    }

    // Hospital filter
    if (filters.hospital !== "all") {
      result = result.filter(
        (j) => j.JourneyDetails.DropOffHospital?.HospitalText === filters.hospital
      )
    }

    // Search filter (debounce is in the input, this is immediate)
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase().trim()
      result = result.filter((j) => {
        const p = j.PassengerDetails
        const jd = j.JourneyDetails
        return (
          (p.Surname?.toLowerCase().includes(query)) ||
          (p.Forename?.toLowerCase().includes(query)) ||
          (p.CHI?.toLowerCase().includes(query)) ||
          (p.HospitalNumber?.toLowerCase().includes(query)) ||
          (jd.JourneyID?.toLowerCase().includes(query)) ||
          (jd.PickupAddress?.PostCode?.toLowerCase().includes(query)) ||
          (jd.DropOffAddress?.PostCode?.toLowerCase().includes(query)) ||
          (jd.PickupHospital?.HospitalText?.toLowerCase().includes(query)) ||
          (jd.DropOffHospital?.HospitalText?.toLowerCase().includes(query)) ||
          (jd.CancelReason?.toLowerCase().includes(query))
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
        case "rag":
          comparison = getRAGSortOrder(a.ragStatus) - getRAGSortOrder(b.ragStatus)
          // Secondary sort by appt time
          if (comparison === 0) {
            comparison = (a.JourneyDetails.ApptTime || "").localeCompare(
              b.JourneyDetails.ApptTime || ""
            )
          }
          break
        case "patient":
          comparison = (a.PassengerDetails.Surname || "").localeCompare(
            b.PassengerDetails.Surname || ""
          )
          break
        case "chi":
          comparison = (a.PassengerDetails.CHI || a.PassengerDetails.HospitalNumber || "").localeCompare(
            b.PassengerDetails.CHI || b.PassengerDetails.HospitalNumber || ""
          )
          break
        case "category":
          comparison = (a.JourneyDetails.Category || "").localeCompare(
            b.JourneyDetails.Category || ""
          )
          break
        case "apptTime":
          comparison = (a.JourneyDetails.ApptTime || "").localeCompare(
            b.JourneyDetails.ApptTime || ""
          )
          break
        case "cancelReason":
          comparison = (a.JourneyDetails.CancelReason || "").localeCompare(
            b.JourneyDetails.CancelReason || ""
          )
          break
        case "lastModified":
          comparison =
            new Date(a.JourneyDetails.DateModified || 0).getTime() -
            new Date(b.JourneyDetails.DateModified || 0).getTime()
          break
        case "status":
          comparison = (a.JourneyDetails.JrnyStatusText || "").localeCompare(
            b.JourneyDetails.JrnyStatusText || ""
          )
          break
        case "contract":
          comparison = (a.JourneyDetails.ContractText || "").localeCompare(
            b.JourneyDetails.ContractText || ""
          )
          break
        default:
          break
      }

      return comparison * multiplier
    })

    return sorted
  }, [filteredJourneys, sortConfig])

  // RAG counts (from filtered data before RAG toggle - counts all regardless of RAG filter for the badges)
  const ragCounts = useMemo(() => {
    // Count from data before RAG filtering but after other filters
    let result = [...allJourneys]

    if (filters.contract !== "all") {
      result = result.filter((j) => j.JourneyDetails.ContractText === filters.contract)
    }
    if (filters.category !== "all") {
      result = result.filter((j) => j.JourneyDetails.Category === filters.category)
    }
    if (filters.hospital !== "all") {
      result = result.filter(
        (j) => j.JourneyDetails.DropOffHospital?.HospitalText === filters.hospital
      )
    }
    if (filters.search.trim()) {
      const query = filters.search.toLowerCase().trim()
      result = result.filter((j) => {
        const p = j.PassengerDetails
        const jd = j.JourneyDetails
        return (
          (p.Surname?.toLowerCase().includes(query)) ||
          (p.Forename?.toLowerCase().includes(query)) ||
          (p.CHI?.toLowerCase().includes(query)) ||
          (p.HospitalNumber?.toLowerCase().includes(query)) ||
          (jd.JourneyID?.toLowerCase().includes(query)) ||
          (jd.CancelReason?.toLowerCase().includes(query))
        )
      })
    }

    return {
      red: result.filter((j) => j.ragStatus === "red").length,
      amber: result.filter((j) => j.ragStatus === "amber").length,
      green: result.filter((j) => j.ragStatus === "green").length,
      total: result.length,
    }
  }, [allJourneys, filters.contract, filters.category, filters.hospital, filters.search])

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

  const handleToggleRAGFilter = useCallback((status: RAGStatus) => {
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
        contracts={contracts}
        categories={categories}
        hospitals={hospitals}
        onRefresh={loadData}
        isLoading={isLoading}
        autoRefresh={autoRefresh}
        onAutoRefreshToggle={setAutoRefresh}
        refreshCountdown={refreshCountdown}
      />
      <SummaryStrip
        counts={ragCounts}
        ragFilters={filters.ragFilters}
        onToggleFilter={handleToggleRAGFilter}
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
        totalCount={ragCounts.total}
        autoRefresh={autoRefresh}
        refreshCountdown={refreshCountdown}
      />
    </div>
  )
}
