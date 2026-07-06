/**
 * HealthSphere domain model.
 *
 * TypeScript mirror of `prisma/schema.prisma`. The UI is written exclusively
 * against these types via the repository layer (`src/lib/data`), so the
 * persistence backend can change without touching components.
 *
 * Every record carries provenance (`source`) and a `recordedAt` timestamp so
 * the lifelong timeline stays trustworthy.
 */

export type ISODate = string; // "2026-07-05"
export type ISODateTime = string; // "2026-07-05T08:30:00Z"

export type RecordSource = "manual" | "device" | "document" | "clinician";

export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
}

export interface InsurancePolicy {
  id: string;
  provider: string;
  policyNumber: string;
  type: "health" | "life" | "accident";
  sumInsuredInr: number;
  renewalDate: ISODate;
}

export interface Lifestyle {
  smoking: "never" | "former" | "occasional" | "regular";
  alcohol: "never" | "occasional" | "moderate" | "regular";
  diet: "vegetarian" | "vegan" | "non-vegetarian" | "eggetarian";
  exerciseDaysPerWeek: number;
  sleepTargetHours: number;
  occupation: string;
  stressLevel: "low" | "moderate" | "high";
}

export interface Profile {
  id: string;
  fullName: string;
  dateOfBirth: ISODate;
  gender: "female" | "male" | "other" | "unspecified";
  bloodGroup: BloodGroup;
  heightCm: number;
  weightKg: number;
  organDonor: boolean;
  avatarSeed: string;
  languagePreference: string;
  emergencyContacts: EmergencyContact[];
  insurance: InsurancePolicy[];
  lifestyle: Lifestyle;
}

/* ------------------------------- Clinical ------------------------------- */

export type Severity = "mild" | "moderate" | "severe";

export interface Condition {
  id: string;
  name: string;
  status: "active" | "managed" | "resolved";
  severity: Severity;
  diagnosedOn: ISODate;
  resolvedOn?: ISODate;
  isChronic: boolean;
  doctor: string;
  hospital: string;
  treatmentSummary: string;
  followUpOn?: ISODate;
  documentIds: string[];
}

export type DoseSlot = "morning" | "afternoon" | "night";
export type FoodRelation = "before-food" | "after-food" | "with-food" | "any";

export interface Medication {
  id: string;
  name: string;
  genericName: string;
  purpose: string;
  dosage: string; // "500 mg"
  slots: DoseSlot[];
  foodRelation: FoodRelation;
  startedOn: ISODate;
  endedOn?: ISODate; // undefined = current medicine
  prescribedBy: string;
  refillDueOn?: ISODate;
  pillsRemaining?: number;
  interactionWarnings: string[];
}

export interface DoseLog {
  id: string;
  medicationId: string;
  date: ISODate;
  slot: DoseSlot;
  status: "taken" | "missed" | "skipped";
}

export interface Allergy {
  id: string;
  allergen: string;
  type: "medicine" | "food" | "environmental";
  severity: Severity;
  reaction: string;
  emergencyInstructions?: string;
  confirmedOn: ISODate;
}

export interface Vaccination {
  id: string;
  vaccine: string;
  disease: string;
  doseLabel: string; // "Dose 2 of 2", "Booster"
  administeredOn?: ISODate;
  dueOn?: ISODate; // set (with administeredOn undefined) = upcoming
  facility?: string;
  batchNumber?: string;
}

export interface Surgery {
  id: string;
  procedure: string;
  performedOn: ISODate;
  hospital: string;
  surgeon: string;
  outcome: string;
  recoveryWeeks: number;
  complications?: string;
  documentIds: string[];
}

export interface VisionPrescription {
  id: string;
  examinedOn: ISODate;
  examiner: string;
  rightEye: { sphere: number; cylinder: number; axis: number };
  leftEye: { sphere: number; cylinder: number; axis: number };
  eyePressureMmHg?: { right: number; left: number };
  notes?: string;
}

export interface DentalRecord {
  id: string;
  visitedOn: ISODate;
  dentist: string;
  procedure: string;
  teeth: number[]; // FDI notation
  notes: string;
}

/* ------------------------- Documents & lab reports ----------------------- */

export type DocumentCategory =
  | "prescription"
  | "lab-report"
  | "imaging"
  | "discharge-summary"
  | "insurance"
  | "bill"
  | "vaccination-certificate"
  | "other";

export interface HealthDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  fileType: "pdf" | "image";
  uploadedOn: ISODate;
  issuedOn: ISODate;
  issuer: string; // doctor / lab / hospital
  tags: string[];
  ocrExtract?: {
    doctorName?: string;
    diagnosis?: string;
    medicines?: string[];
    advice?: string;
    testsOrdered?: string[];
  };
  aiSummary: string;
  sizeKb: number;
}

export type ResultFlag = "low" | "normal" | "high" | "critical";

export interface LabResult {
  analyte: string;
  value: number;
  unit: string;
  referenceLow: number;
  referenceHigh: number;
  flag: ResultFlag;
}

export interface LabReport {
  id: string;
  documentId: string;
  panel: string; // "Complete Blood Count"
  collectedOn: ISODate;
  lab: string;
  results: LabResult[];
}

/* ------------------------------- Timeline -------------------------------- */

export type TimelineEventType =
  | "diagnosis"
  | "recovery"
  | "surgery"
  | "vaccination"
  | "visit"
  | "report"
  | "milestone"
  | "medication";

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  date: ISODate;
  title: string;
  detail: string;
  refId?: string; // id of the underlying entity
}

/* -------------------------------- Vitals --------------------------------- */

export type VitalMetric =
  | "steps"
  | "sleepHours"
  | "restingHr"
  | "hrv"
  | "spo2"
  | "weightKg"
  | "systolicBp"
  | "diastolicBp"
  | "glucoseFasting"
  | "stressScore"
  | "activeCalories";

export interface VitalSample {
  date: ISODate;
  metric: VitalMetric;
  value: number;
  source: RecordSource;
  device?: string;
}

export interface WearableConnection {
  id: string;
  provider:
    | "apple-health"
    | "google-health-connect"
    | "garmin"
    | "fitbit"
    | "oura"
    | "whoop"
    | "samsung-health"
    | "polar";
  status: "connected" | "available";
  lastSyncedAt?: ISODateTime;
  metrics: VitalMetric[];
}

/* ------------------------------ Intelligence ----------------------------- */

/** Every AI output is one of these — never a diagnosis. */
export type InsightKind = "informational" | "wellness" | "consult";

export interface Insight {
  id: string;
  kind: InsightKind;
  title: string;
  body: string; // plain language, 12-year-old readable
  metric?: VitalMetric;
  generatedOn: ISODate;
}

export interface ScoreBreakdown {
  overall: number; // 0–100
  sleep: number;
  activity: number;
  heart: number;
  adherence: number;
  stress: number;
  factors: string[]; // human-readable "why"
}

/* ------------------------------ Gamification ----------------------------- */

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  xp: number;
  unlockedOn?: ISODate; // undefined = locked
  progress?: { current: number; target: number };
}

export interface GamificationState {
  xp: number;
  streakDays: number;
  longestStreakDays: number;
  weeklyMissions: { id: string; title: string; current: number; target: number; xp: number }[];
}

/* ----------------------------- Consent & audit --------------------------- */

export interface ConsentGrant {
  id: string;
  grantee: string;
  scope: "emergency-minimal" | "full-record" | "reports-only" | "medications-only";
  grantedOn: ISODate;
  expiresOn?: ISODate;
  revokedOn?: ISODate;
}

export interface AuditEntry {
  id: string;
  at: ISODateTime;
  actor: string;
  action: string;
  scope: string;
}
