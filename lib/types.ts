// RAG(B) Status types (Risk Assessment Grade - Basic)
export type RAGBStatus = "red" | "amber" | "green" | "blue"

// Legacy alias for compatibility
export type RAGStatus = RAGBStatus

// Scoring rule configuration
export interface ScoringRule {
  status: RAGStatus
  categories: string[]
  description: string
}

export interface ScoringConfig {
  criticalCategories: string[]
  amberCategories: string[]
  rules: ScoringRule[]
}

// Patient/Journey types matching SOAP API structure
export interface Address {
  Line1?: string
  Line2?: string
  Town?: string
  County?: string
  PostCode?: string
}

export interface Hospital {
  HospitalText?: string
  ClinicText?: string
  DeptText?: string
}

export interface NextOfKin {
  Name?: string
  Relationship?: string
  TelNo?: string
}

export interface PassengerDetails {
  Title?: string
  Forename?: string
  Surname?: string
  DOB?: string
  Sex?: string
  CHI?: string
  HospitalNumber?: string
  Address?: Address
  TelNo?: string
  GPName?: string
  GPPractice?: string
  Disability?: string[]
  NextOfKin?: NextOfKin[]
}

export interface RequestorDetails {
  ReqName?: string
  ReqEmail?: string
  ReqTelNo?: string
}

export interface JourneyDetails {
  JourneyID: string
  LinkedJrnyID?: string
  Direction?: string
  StartDate?: string
  EndDate?: string
  ApptTime?: string
  ReturnTime?: string
  Category?: string
  CancelReason?: string
  JrnyStatusText?: string
  DateModified?: string
  DateRequested?: string
  ContractText?: string
  Mobility?: string
  EscortCount?: number
  RelativeEsc?: number
  MedicalEsc?: number
  EscortReason?: string
  Equipment?: string
  Requirements?: string
  PlannedMileage?: number
  NetCost?: number
  TotalSeatCount?: number
  BookedOnDayOfTransport?: boolean
  BookReadyTime?: string
  PickupAddress?: Address
  PickupHospital?: Hospital
  DropOffAddress?: Address
  DropOffHospital?: Hospital
  PrivateNotes?: string
  JrnyNotes?: string
}

export interface JourneyRecord {
  PassengerDetails: PassengerDetails
  JourneyDetails: JourneyDetails
  RequestorDetails?: RequestorDetails
  ResponseMessage?: string
}

// Scored journey (with computed RAG)
export interface ScoredJourney extends JourneyRecord {
  ragStatus: RAGStatus
  ragReason: string
}

// Sort configuration
export type SortDirection = "asc" | "desc"

export interface SortConfig {
  column: string
  direction: SortDirection
}

// Filter state
export interface FilterState {
  date: Date
  contract: string
  search: string
  ragFilters: {
    red: boolean
    amber: boolean
    green: boolean
    blue: boolean
  }
  category: string
  hospital: string
}

// API Response type (from backend /api/v1/journeys)
export interface JourneyAPIResponse {
  ragb: "red" | "amber" | "green" | "blue"
  patient_name: string
  journey_id: string
  disability: string
  category: string
  hospital: string
  clinic: string
  journey_type: string
  apt_time: string
  status: string
  desk: string
}

// Transformed journey for display (from API response)
export interface DisplayJourney {
  ragb: RAGBStatus
  patientName: string
  journeyId: string
  disability: string
  category: string
  hospital: string
  clinic: string
  journeyType: string
  aptTime: string
  status: string
  desk: string
}
