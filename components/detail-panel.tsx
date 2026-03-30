"use client"

import { format } from "date-fns"
import type { ScoredJourney } from "@/lib/types"
import { cn } from "@/lib/utils"

interface DetailPanelProps {
  journey: ScoredJourney
}

function calculateAge(dob: string): number {
  const birthDate = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
        {title}
      </h4>
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value?: string | number | boolean | null }) {
  if (value === undefined || value === null || value === "") return null
  const displayValue = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value)
  return (
    <div className="flex items-start gap-2 text-sm">
      <span className="text-muted-foreground min-w-[120px] shrink-0">{label}:</span>
      <span className="text-foreground">{displayValue}</span>
    </div>
  )
}

const ragConfig: Record<string, { bg: string; text: string; border: string; label: string }> = {
  red: { bg: "bg-[#FEF2F2]", text: "text-[#DC2626]", border: "border-[#DC2626]/20", label: "RED" },
  amber: { bg: "bg-[#FFFBEB]", text: "text-[#D97706]", border: "border-[#D97706]/20", label: "AMBER" },
  green: { bg: "bg-[#ECFDF5]", text: "text-[#059669]", border: "border-[#059669]/20", label: "GREEN" },
  blue: { bg: "bg-[#EFF6FF]", text: "text-[#2563EB]", border: "border-[#2563EB]/20", label: "BLUE" },
}

export function DetailPanel({ journey }: DetailPanelProps) {
  const { PassengerDetails: p, JourneyDetails: j, RequestorDetails: r, ragStatus, ragReason } = journey
  const config = ragConfig[ragStatus]
  const age = p.DOB ? calculateAge(p.DOB) : null

  return (
    <div className="bg-muted/30 border-t border-border px-6 py-4">
      <div className="grid grid-cols-3 gap-8">
        {/* Column 1: Patient Details */}
        <div className="space-y-4">
          <DetailSection title="Patient Details">
            <DetailRow label="Name" value={`${p.Title || ""} ${p.Forename || ""} ${p.Surname || ""}`.trim()} />
            <DetailRow label="DOB" value={p.DOB ? `${format(new Date(p.DOB), "dd/MM/yyyy")}${age !== null ? ` (${age}y)` : ""}` : undefined} />
            <DetailRow label="Sex" value={p.Sex} />
            <DetailRow label="CHI" value={p.CHI} />
            <DetailRow label="Hospital No" value={p.HospitalNumber} />
            <DetailRow label="Telephone" value={p.TelNo} />
            <DetailRow label="GP" value={p.GPName} />
            <DetailRow label="GP Practice" value={p.GPPractice} />
            {p.Disability && p.Disability.length > 0 && (
              <DetailRow label="Disabilities" value={p.Disability.join(", ")} />
            )}
          </DetailSection>

          {p.Address && (
            <DetailSection title="Address">
              {p.Address.Line1 && <p className="text-sm text-foreground">{p.Address.Line1}</p>}
              {p.Address.Line2 && <p className="text-sm text-foreground">{p.Address.Line2}</p>}
              <p className="text-sm text-foreground">
                {[p.Address.Town, p.Address.County, p.Address.PostCode].filter(Boolean).join(", ")}
              </p>
            </DetailSection>
          )}

          {p.NextOfKin && p.NextOfKin.length > 0 && (
            <DetailSection title="Next of Kin">
              {p.NextOfKin.map((nok, i) => (
                <div key={i}>
                  <DetailRow label="Name" value={`${nok.Name || ""}${nok.Relationship ? ` (${nok.Relationship})` : ""}`} />
                  <DetailRow label="Telephone" value={nok.TelNo} />
                </div>
              ))}
            </DetailSection>
          )}

          {/* Scoring Rationale */}
          <DetailSection title="Scoring Rationale">
            <div className={cn("rounded-lg border px-3 py-2.5", config.bg, config.border)}>
              <div className="flex items-center gap-2 mb-1">
                <span className={cn("text-sm font-bold", config.text)}>
                  RAG: {config.label}
                </span>
              </div>
              <p className="text-sm text-foreground">{ragReason}</p>
            </div>
          </DetailSection>
        </div>

        {/* Column 2: Journey Details */}
        <div className="space-y-4">
          <DetailSection title="Journey Details">
            <DetailRow label="Journey ID" value={j.JourneyID} />
            <DetailRow label="Linked Journey" value={j.LinkedJrnyID} />
            <DetailRow label="Direction" value={j.Direction} />
            <DetailRow label="Start Date" value={j.StartDate ? format(new Date(j.StartDate), "dd/MM/yyyy") : undefined} />
            <DetailRow label="Appt Time" value={j.ApptTime} />
            <DetailRow label="Return Time" value={j.ReturnTime} />
            <DetailRow label="Category" value={j.Category} />
            <DetailRow label="Contract" value={j.ContractText} />
          </DetailSection>

          <DetailSection title="Mobility & Equipment">
            <DetailRow label="Mobility" value={j.Mobility} />
            <DetailRow label="Escorts" value={j.EscortCount !== undefined ? `${j.EscortCount}${j.RelativeEsc ? ` (${j.RelativeEsc} relative)` : ""}${j.MedicalEsc ? ` (${j.MedicalEsc} medical)` : ""}` : undefined} />
            <DetailRow label="Escort Reason" value={j.EscortReason} />
            <DetailRow label="Equipment" value={j.Equipment} />
            <DetailRow label="Requirements" value={j.Requirements} />
            <DetailRow label="Seats" value={j.TotalSeatCount} />
          </DetailSection>

          <DetailSection title="Cost & Distance">
            <DetailRow label="Planned Mileage" value={j.PlannedMileage ? `${j.PlannedMileage} miles` : undefined} />
            <DetailRow label="Net Cost" value={j.NetCost ? `\u00A3${j.NetCost.toFixed(2)}` : undefined} />
            <DetailRow label="Booked On Day" value={j.BookedOnDayOfTransport} />
            <DetailRow label="Date Requested" value={j.DateRequested ? format(new Date(j.DateRequested), "dd/MM/yyyy") : undefined} />
          </DetailSection>
        </div>

        {/* Column 3: Cancel Info, Requestor, Notes */}
        <div className="space-y-4">
          {(j.CancelReason || j.JrnyStatusText) && (
            <DetailSection title="Cancel Information">
              <DetailRow label="Reason" value={j.CancelReason} />
              <DetailRow label="Status" value={j.JrnyStatusText} />
              <DetailRow label="Modified" value={j.DateModified ? format(new Date(j.DateModified), "dd/MM/yyyy HH:mm") : undefined} />
            </DetailSection>
          )}

          {r && (
            <DetailSection title="Requestor">
              <DetailRow label="Name" value={r.ReqName} />
              <DetailRow label="Email" value={r.ReqEmail} />
              <DetailRow label="Telephone" value={r.ReqTelNo} />
            </DetailSection>
          )}

          {(j.PrivateNotes || j.JrnyNotes) && (
            <DetailSection title="Notes">
              {j.PrivateNotes && (
                <div>
                  <span className="text-xs font-medium text-muted-foreground">Private:</span>
                  <p className="text-sm text-foreground mt-0.5">{j.PrivateNotes}</p>
                </div>
              )}
              {j.JrnyNotes && (
                <div>
                  <span className="text-xs font-medium text-muted-foreground">Journey:</span>
                  <p className="text-sm text-foreground mt-0.5">{j.JrnyNotes}</p>
                </div>
              )}
            </DetailSection>
          )}
        </div>
      </div>
    </div>
  )
}
