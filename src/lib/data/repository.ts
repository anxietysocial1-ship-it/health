import type {
  Achievement,
  Allergy,
  Condition,
  ConsentGrant,
  DentalRecord,
  DoseLog,
  GamificationState,
  HealthDocument,
  Insight,
  LabReport,
  Medication,
  Profile,
  ScoreBreakdown,
  Surgery,
  TimelineEvent,
  Vaccination,
  VisionPrescription,
  VitalMetric,
  VitalSample,
  WearableConnection,
} from "@/lib/types";
import { summarizeAdherence } from "@/lib/health/adherence";
import { ageFromDob } from "@/lib/health/bmi";
import { computeHealthScore, estimateBiologicalAge, recentAverage } from "@/lib/health/score";
import * as seed from "./sample";
import { generateVitals } from "./vitals";

/**
 * Repository layer — the single seam between UI and persistence.
 *
 * Milestone 1 serves the seeded in-memory store; Milestone 2 swaps these
 * bodies for Prisma queries (see prisma/schema.prisma) without changing a
 * single component. Keep every accessor synchronous-shaped but cheap; the
 * Prisma versions become async and pages already consume them from server
 * components, so the migration is mechanical.
 */

const vitalsCache = generateVitals();
const doseLogsCache = seed.generateDoseLogs();

export const repository = {
  getProfile: (): Profile => seed.profile,
  getConditions: (): Condition[] => seed.conditions,
  getMedications: (): Medication[] => seed.medications,
  getActiveMedications: (): Medication[] => seed.medications.filter((m) => !m.endedOn),
  getPastMedications: (): Medication[] => seed.medications.filter((m) => m.endedOn),
  getDoseLogs: (): DoseLog[] => doseLogsCache,
  getAllergies: (): Allergy[] => seed.allergies,
  getVaccinations: (): Vaccination[] => seed.vaccinations,
  getSurgeries: (): Surgery[] => seed.surgeries,
  getVisionPrescriptions: (): VisionPrescription[] => seed.visionPrescriptions,
  getDentalRecords: (): DentalRecord[] => seed.dentalRecords,
  getDocuments: (): HealthDocument[] => seed.documents,
  getLabReports: (): LabReport[] => seed.labReports,
  getTimeline: (): TimelineEvent[] => seed.timelineEvents,
  getInsights: (): Insight[] => seed.insights,
  getAchievements: (): Achievement[] => seed.achievements,
  getGamification: (): GamificationState => seed.gamification,
  getWearables: (): WearableConnection[] => seed.wearables,
  getConsents: (): ConsentGrant[] => seed.consents,

  getVitals: (metric?: VitalMetric, days?: number): VitalSample[] => {
    let samples = vitalsCache;
    if (metric) samples = samples.filter((s) => s.metric === metric);
    if (days) samples = samples.slice(-days);
    return samples;
  },

  /** 7-day adherence percentage across active medicines. */
  getAdherencePct: (): number => {
    const cutoff = doseLogsCache.slice(-14); // ~7 days × 2 doses
    return summarizeAdherence(cutoff).pct;
  },

  getHealthScore: (): ScoreBreakdown =>
    computeHealthScore({
      avgSleepHours: recentAverage(vitalsCache, "sleepHours"),
      avgSteps: recentAverage(vitalsCache, "steps"),
      avgRestingHr: recentAverage(vitalsCache, "restingHr"),
      avgStress: recentAverage(vitalsCache, "stressScore"),
      adherencePct: repository.getAdherencePct(),
    }),

  getBiologicalAge: (): { chronological: number; biological: number } => {
    const chronological = ageFromDob(seed.profile.dateOfBirth);
    const { overall } = repository.getHealthScore();
    return { chronological, biological: estimateBiologicalAge(chronological, overall) };
  },

  /**
   * Global search across documents, medicines, conditions, and timeline.
   * Keyword tier of the hybrid search described in docs/BLUEPRINT.md §7;
   * the semantic tier arrives with Milestone 3.
   */
  search: (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return { documents: [], medications: [], conditions: [], events: [] };
    const has = (...fields: (string | undefined)[]) =>
      fields.some((f) => f?.toLowerCase().includes(q));
    return {
      documents: seed.documents.filter((d) =>
        has(d.title, d.issuer, d.aiSummary, ...d.tags, d.ocrExtract?.diagnosis),
      ),
      medications: seed.medications.filter((m) => has(m.name, m.genericName, m.purpose, m.prescribedBy)),
      conditions: seed.conditions.filter((c) => has(c.name, c.doctor, c.hospital, c.treatmentSummary)),
      events: seed.timelineEvents.filter((e) => has(e.title, e.detail)),
    };
  },
};

export type Repository = typeof repository;
