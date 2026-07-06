import type {
  Achievement,
  Allergy,
  Condition,
  ConsentGrant,
  DentalRecord,
  DoseLog,
  DoseSlot,
  GamificationState,
  HealthDocument,
  Insight,
  LabReport,
  Medication,
  Profile,
  Surgery,
  TimelineEvent,
  Vaccination,
  VisionPrescription,
  WearableConnection,
} from "@/lib/types";
import { isoDaysAgo } from "@/lib/utils";

/**
 * Seed data for the demo persona, Aarav Mehta (35, Pune) — a realistic
 * lifelong record: childhood asthma (resolved), an appendectomy at 17,
 * managed hypertension since 2024, a dust-mite allergy, and steady recent
 * improvement driven by lifestyle change. Milestone 2 replaces this module
 * with Prisma-backed persistence behind the same repository interface.
 */

export const profile: Profile = {
  id: "usr_aarav",
  fullName: "Aarav Mehta",
  dateOfBirth: "1991-03-14",
  gender: "male",
  bloodGroup: "B+",
  heightCm: 176,
  weightKg: 76.8,
  organDonor: true,
  avatarSeed: "AM",
  languagePreference: "en",
  emergencyContacts: [
    { id: "ec_1", name: "Priya Mehta", relationship: "Spouse", phone: "+91 98220 41573", isPrimary: true },
    { id: "ec_2", name: "Dr. Rohan Kulkarni", relationship: "Family physician", phone: "+91 98500 22814", isPrimary: false },
  ],
  insurance: [
    {
      id: "ins_1",
      provider: "Star Health",
      policyNumber: "SH-2043-118276",
      type: "health",
      sumInsuredInr: 1_500_000,
      renewalDate: "2026-11-30",
    },
  ],
  lifestyle: {
    smoking: "never",
    alcohol: "occasional",
    diet: "vegetarian",
    exerciseDaysPerWeek: 4,
    sleepTargetHours: 7.5,
    occupation: "Product manager",
    stressLevel: "moderate",
  },
};

export const conditions: Condition[] = [
  {
    id: "cond_htn",
    name: "Essential hypertension (stage 1)",
    status: "managed",
    severity: "moderate",
    diagnosedOn: "2024-08-19",
    isChronic: true,
    doctor: "Dr. Sneha Iyer",
    hospital: "Ruby Hall Clinic, Pune",
    treatmentSummary:
      "Telmisartan 40 mg daily plus a structured exercise and low-sodium plan. Home BP has fallen from 142/92 to ~122/80 over two years.",
    followUpOn: "2026-08-10",
    documentIds: ["doc_bp_rx"],
  },
  {
    id: "cond_vitd",
    name: "Vitamin D deficiency",
    status: "resolved",
    severity: "mild",
    diagnosedOn: "2025-01-22",
    resolvedOn: "2025-07-30",
    isChronic: false,
    doctor: "Dr. Rohan Kulkarni",
    hospital: "Deenanath Mangeshkar Hospital, Pune",
    treatmentSummary: "8-week course of cholecalciferol 60,000 IU weekly; level recovered from 14 to 38 ng/mL.",
    documentIds: ["doc_vitd_report"],
  },
  {
    id: "cond_asthma",
    name: "Childhood asthma",
    status: "resolved",
    severity: "moderate",
    diagnosedOn: "1998-06-02",
    resolvedOn: "2007-04-15",
    isChronic: false,
    doctor: "Dr. M. Deshpande",
    hospital: "KEM Hospital, Pune",
    treatmentSummary: "Managed with inhaled salbutamol as needed through childhood; symptom-free since age 16.",
    documentIds: [],
  },
];

export const medications: Medication[] = [
  {
    id: "med_telmisartan",
    name: "Telma 40",
    genericName: "Telmisartan 40 mg",
    purpose: "Blood pressure control",
    dosage: "40 mg · 1 tablet",
    slots: ["morning"],
    foodRelation: "any",
    startedOn: "2024-08-19",
    prescribedBy: "Dr. Sneha Iyer",
    refillDueOn: isoDaysAgo(-9),
    pillsRemaining: 9,
    interactionWarnings: ["Avoid combining with potassium supplements without medical advice."],
  },
  {
    id: "med_omega3",
    name: "Seven Seas Omega-3",
    genericName: "Fish oil 1000 mg",
    purpose: "Heart and joint support",
    dosage: "1000 mg · 1 capsule",
    slots: ["night"],
    foodRelation: "after-food",
    startedOn: "2025-09-01",
    prescribedBy: "Dr. Rohan Kulkarni",
    refillDueOn: isoDaysAgo(-21),
    pillsRemaining: 24,
    interactionWarnings: [],
  },
  {
    id: "med_metformin_past",
    name: "Cholecalciferol 60K",
    genericName: "Vitamin D3 60,000 IU",
    purpose: "Vitamin D repletion course",
    dosage: "60,000 IU · 1 sachet weekly",
    slots: ["morning"],
    foodRelation: "after-food",
    startedOn: "2025-01-25",
    endedOn: "2025-03-22",
    prescribedBy: "Dr. Rohan Kulkarni",
    interactionWarnings: [],
  },
  {
    id: "med_salbutamol_past",
    name: "Asthalin Inhaler",
    genericName: "Salbutamol 100 mcg",
    purpose: "Asthma relief (childhood)",
    dosage: "2 puffs as needed",
    slots: ["morning", "night"],
    foodRelation: "any",
    startedOn: "1998-06-02",
    endedOn: "2007-04-15",
    prescribedBy: "Dr. M. Deshpande",
    interactionWarnings: [],
  },
];

/**
 * 28 days of dose logs for the two active medicines. Deterministic pattern:
 * strong adherence with a few believable misses (~93%).
 */
export function generateDoseLogs(): DoseLog[] {
  const logs: DoseLog[] = [];
  const activeSchedule: { medicationId: string; slot: DoseSlot }[] = [
    { medicationId: "med_telmisartan", slot: "morning" },
    { medicationId: "med_omega3", slot: "night" },
  ];
  const missedOffsets = new Set([3, 11, 19]); // omega-3 evenings that slipped
  for (let i = 27; i >= 0; i--) {
    const date = isoDaysAgo(i);
    for (const { medicationId, slot } of activeSchedule) {
      const missed = medicationId === "med_omega3" && missedOffsets.has(i);
      // Today's night dose isn't due yet — don't count it against adherence.
      if (i === 0 && slot === "night") continue;
      logs.push({
        id: `dose_${medicationId}_${date}_${slot}`,
        medicationId,
        date,
        slot,
        status: missed ? "missed" : "taken",
      });
    }
  }
  return logs;
}

export const allergies: Allergy[] = [
  {
    id: "alg_dustmite",
    allergen: "Dust mites",
    type: "environmental",
    severity: "moderate",
    reaction: "Sneezing, watery eyes, mild wheeze",
    confirmedOn: "2015-11-08",
  },
  {
    id: "alg_penicillin",
    allergen: "Penicillin",
    type: "medicine",
    severity: "severe",
    reaction: "Hives and facial swelling within 30 minutes",
    emergencyInstructions: "Do NOT administer penicillin-class antibiotics. Carry this on the emergency card.",
    confirmedOn: "2009-02-17",
  },
];

export const vaccinations: Vaccination[] = [
  { id: "vac_covid_b", vaccine: "Covishield", disease: "COVID-19", doseLabel: "Booster", administeredOn: "2023-01-14", facility: "Ruby Hall Clinic, Pune", batchNumber: "41220B061" },
  { id: "vac_tet", vaccine: "Tetanus toxoid", disease: "Tetanus", doseLabel: "Booster", administeredOn: "2021-06-03", facility: "Deenanath Mangeshkar Hospital" },
  { id: "vac_hepb", vaccine: "Engerix-B", disease: "Hepatitis B", doseLabel: "Dose 3 of 3", administeredOn: "1992-01-20", facility: "KEM Hospital, Pune" },
  { id: "vac_flu_due", vaccine: "Influenza (quadrivalent)", disease: "Seasonal flu", doseLabel: "Annual dose", dueOn: isoDaysAgo(-26), facility: "Any accredited clinic" },
];

export const surgeries: Surgery[] = [
  {
    id: "sur_appendix",
    procedure: "Laparoscopic appendectomy",
    performedOn: "2008-12-04",
    hospital: "Jehangir Hospital, Pune",
    surgeon: "Dr. A. Bhonsle",
    outcome: "Uncomplicated removal; discharged in 2 days",
    recoveryWeeks: 3,
    documentIds: ["doc_appendix_discharge"],
  },
];

export const visionPrescriptions: VisionPrescription[] = [
  {
    id: "vis_2026",
    examinedOn: "2026-02-11",
    examiner: "Dr. Kavita Rao, National Institute of Ophthalmology",
    rightEye: { sphere: -1.25, cylinder: -0.5, axis: 90 },
    leftEye: { sphere: -1.0, cylinder: -0.25, axis: 85 },
    eyePressureMmHg: { right: 14, left: 15 },
    notes: "Mild myopia, stable versus 2024. Retina scan normal.",
  },
  {
    id: "vis_2024",
    examinedOn: "2024-01-20",
    examiner: "Dr. Kavita Rao, National Institute of Ophthalmology",
    rightEye: { sphere: -1.25, cylinder: -0.25, axis: 88 },
    leftEye: { sphere: -1.0, cylinder: -0.25, axis: 85 },
  },
];

export const dentalRecords: DentalRecord[] = [
  {
    id: "den_rct",
    visitedOn: "2023-09-12",
    dentist: "Dr. Nikhil Shah, Smile Studio Pune",
    procedure: "Root canal treatment",
    teeth: [36],
    notes: "RCT on lower-left first molar with ceramic crown; follow-up healthy.",
  },
  {
    id: "den_clean",
    visitedOn: "2026-03-02",
    dentist: "Dr. Nikhil Shah, Smile Studio Pune",
    procedure: "Scaling & polishing",
    teeth: [],
    notes: "Routine cleaning. Advised annual check-up; no caries found.",
  },
];

export const documents: HealthDocument[] = [
  {
    id: "doc_bp_rx",
    title: "Hypertension follow-up prescription",
    category: "prescription",
    fileType: "pdf",
    uploadedOn: "2026-02-14",
    issuedOn: "2026-02-10",
    issuer: "Dr. Sneha Iyer · Ruby Hall Clinic",
    tags: ["hypertension", "telmisartan", "cardiology"],
    ocrExtract: {
      doctorName: "Dr. Sneha Iyer, MD (Cardiology)",
      diagnosis: "Essential hypertension, well controlled",
      medicines: ["Telmisartan 40 mg — 1 morning daily"],
      advice: "Continue exercise 4×/week; limit added salt; home BP log twice weekly.",
      testsOrdered: ["Lipid profile", "Serum creatinine"],
    },
    aiSummary:
      "Your BP medicine stays the same. Your doctor is happy with your control and wants a lipid profile and kidney check before the August visit.",
    sizeKb: 412,
  },
  {
    id: "doc_cbc_report",
    title: "Complete blood count + lipid profile",
    category: "lab-report",
    fileType: "pdf",
    uploadedOn: "2026-06-19",
    issuedOn: "2026-06-18",
    issuer: "Thyrocare, Pune",
    tags: ["blood-test", "lipids", "routine"],
    aiSummary:
      "Everything in the blood count is normal. Cholesterol is slightly above the ideal line — the report suggests more fibre and a re-test in 6 months.",
    sizeKb: 638,
  },
  {
    id: "doc_vitd_report",
    title: "Vitamin D (25-OH) result",
    category: "lab-report",
    fileType: "pdf",
    uploadedOn: "2025-07-30",
    issuedOn: "2025-07-29",
    issuer: "Metropolis Labs, Pune",
    tags: ["vitamin-d", "follow-up"],
    aiSummary: "Vitamin D recovered to 38 ng/mL — the supplement course worked and has been stopped.",
    sizeKb: 205,
  },
  {
    id: "doc_appendix_discharge",
    title: "Appendectomy discharge summary",
    category: "discharge-summary",
    fileType: "pdf",
    uploadedOn: "2024-05-02",
    issuedOn: "2008-12-06",
    issuer: "Jehangir Hospital, Pune",
    tags: ["surgery", "appendectomy", "2008"],
    aiSummary: "Record of your 2008 appendix removal: keyhole surgery, no complications, discharged in two days.",
    sizeKb: 890,
  },
  {
    id: "doc_chest_xray",
    title: "Chest X-ray (annual check)",
    category: "imaging",
    fileType: "image",
    uploadedOn: "2026-01-08",
    issuedOn: "2026-01-08",
    issuer: "Star Imaging, Pune",
    tags: ["x-ray", "chest", "annual-checkup"],
    aiSummary: "Clear chest X-ray with no abnormal findings.",
    sizeKb: 1740,
  },
  {
    id: "doc_insurance",
    title: "Star Health policy document 2026",
    category: "insurance",
    fileType: "pdf",
    uploadedOn: "2025-12-01",
    issuedOn: "2025-11-30",
    issuer: "Star Health & Allied Insurance",
    tags: ["insurance", "policy", "renewal"],
    aiSummary: "Health cover of ₹15 lakh valid until 30 Nov 2026. Cashless network includes Ruby Hall and Jehangir.",
    sizeKb: 2210,
  },
];

export const labReports: LabReport[] = [
  {
    id: "lab_jun26",
    documentId: "doc_cbc_report",
    panel: "CBC + Lipid profile",
    collectedOn: "2026-06-18",
    lab: "Thyrocare, Pune",
    results: [
      { analyte: "Haemoglobin", value: 14.6, unit: "g/dL", referenceLow: 13, referenceHigh: 17, flag: "normal" },
      { analyte: "WBC count", value: 6.8, unit: "×10³/µL", referenceLow: 4, referenceHigh: 11, flag: "normal" },
      { analyte: "Platelets", value: 262, unit: "×10³/µL", referenceLow: 150, referenceHigh: 450, flag: "normal" },
      { analyte: "Total cholesterol", value: 212, unit: "mg/dL", referenceLow: 0, referenceHigh: 200, flag: "high" },
      { analyte: "HDL", value: 48, unit: "mg/dL", referenceLow: 40, referenceHigh: 100, flag: "normal" },
      { analyte: "LDL", value: 138, unit: "mg/dL", referenceLow: 0, referenceHigh: 130, flag: "high" },
      { analyte: "Triglycerides", value: 128, unit: "mg/dL", referenceLow: 0, referenceHigh: 150, flag: "normal" },
      { analyte: "Fasting glucose", value: 94, unit: "mg/dL", referenceLow: 70, referenceHigh: 100, flag: "normal" },
    ],
  },
];

const timelineEventsRaw: TimelineEvent[] = [
  { id: "tl_flu", type: "vaccination", date: isoDaysAgo(-26), title: "Flu shot due", detail: "Annual influenza vaccine — book at any accredited clinic.", refId: "vac_flu_due" },
  { id: "tl_followup", type: "visit", date: "2026-08-10", title: "Cardiology follow-up", detail: "Dr. Sneha Iyer · Ruby Hall Clinic — bring the June lipid report.", refId: "cond_htn" },
  { id: "tl_cbc", type: "report", date: "2026-06-18", title: "Blood panel completed", detail: "CBC normal; LDL slightly high — diet tweak suggested.", refId: "lab_jun26" },
  { id: "tl_dental", type: "visit", date: "2026-03-02", title: "Dental cleaning", detail: "Routine scaling at Smile Studio; no caries.", refId: "den_clean" },
  { id: "tl_vision", type: "report", date: "2026-02-11", title: "Eye examination", detail: "Mild myopia, stable. Retina scan normal.", refId: "vis_2026" },
  { id: "tl_xray", type: "report", date: "2026-01-08", title: "Chest X-ray clear", detail: "Annual check-up imaging — no abnormal findings.", refId: "doc_chest_xray" },
  { id: "tl_vitd_res", type: "recovery", date: "2025-07-30", title: "Vitamin D restored", detail: "Level back to 38 ng/mL after the 8-week course.", refId: "cond_vitd" },
  { id: "tl_vitd", type: "diagnosis", date: "2025-01-22", title: "Vitamin D deficiency found", detail: "Routine screen showed 14 ng/mL; weekly D3 course started.", refId: "cond_vitd" },
  { id: "tl_htn", type: "diagnosis", date: "2024-08-19", title: "Hypertension diagnosed", detail: "Stage 1 · started Telmisartan 40 mg and lifestyle plan.", refId: "cond_htn" },
  { id: "tl_covid", type: "vaccination", date: "2023-01-14", title: "COVID-19 booster", detail: "Covishield booster at Ruby Hall Clinic.", refId: "vac_covid_b" },
  { id: "tl_rct", type: "visit", date: "2023-09-12", title: "Root canal treatment", detail: "Lower-left molar RCT with ceramic crown.", refId: "den_rct" },
  { id: "tl_appendix", type: "surgery", date: "2008-12-04", title: "Appendectomy", detail: "Laparoscopic removal at Jehangir Hospital; 3-week recovery.", refId: "sur_appendix" },
  { id: "tl_asthma_res", type: "recovery", date: "2007-04-15", title: "Asthma resolved", detail: "Symptom-free for two years; inhaler discontinued.", refId: "cond_asthma" },
  { id: "tl_asthma", type: "diagnosis", date: "1998-06-02", title: "Childhood asthma diagnosed", detail: "Managed with salbutamol inhaler as needed.", refId: "cond_asthma" },
  { id: "tl_birth", type: "milestone", date: "1991-03-14", title: "Born in Pune", detail: "3.1 kg · full term · KEM Hospital.", refId: undefined },
];

export const timelineEvents: TimelineEvent[] = [...timelineEventsRaw].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export const insights: Insight[] = [
  {
    id: "ins_hr",
    kind: "informational",
    title: "Your resting heart rate keeps improving",
    body: "Over the last three months your resting heart rate has dropped from about 64 to 61 beats per minute. That usually means your heart is getting fitter — regular exercise is working.",
    metric: "restingHr",
    generatedOn: isoDaysAgo(0),
  },
  {
    id: "ins_sleep",
    kind: "wellness",
    title: "Weeknight sleep dips below 7 hours",
    body: "You sleep about 45 minutes less on weeknights than weekends. Moving bedtime 30 minutes earlier on work days would put you in the 7–9 hour zone almost every night.",
    metric: "sleepHours",
    generatedOn: isoDaysAgo(1),
  },
  {
    id: "ins_ldl",
    kind: "consult",
    title: "LDL cholesterol is slightly above target",
    body: "Your June blood test showed LDL at 138 mg/dL (target: under 130). This is not an emergency, but it's worth discussing at your August cardiology visit. More fibre and less fried food usually helps.",
    generatedOn: isoDaysAgo(2),
  },
];

export const achievements: Achievement[] = [
  { id: "ach_streak30", title: "30-Day Streak", description: "Logged your health 30 days in a row", icon: "Flame", xp: 300, unlockedOn: isoDaysAgo(12) },
  { id: "ach_adherence", title: "Perfect Week", description: "Took every scheduled dose for 7 days", icon: "Pill", xp: 150, unlockedOn: isoDaysAgo(6) },
  { id: "ach_steps", title: "Step Master", description: "Hit 10,000 steps five days in one week", icon: "Footprints", xp: 200, unlockedOn: isoDaysAgo(20) },
  { id: "ach_records", title: "Historian", description: "Digitised your complete medical history", icon: "Archive", xp: 250, unlockedOn: "2026-04-02" },
  { id: "ach_bp", title: "Pressure Tamer", description: "Home BP in the healthy zone for 3 months", icon: "HeartPulse", xp: 400, unlockedOn: isoDaysAgo(30) },
  { id: "ach_streak100", title: "Century Streak", description: "Log your health 100 days in a row", icon: "Trophy", xp: 1000, progress: { current: 47, target: 100 } },
  { id: "ach_marathon", title: "Distance Collector", description: "Walk 500 km in total", icon: "Map", xp: 500, progress: { current: 312, target: 500 } },
  { id: "ach_sleep", title: "Sleep Guardian", description: "14 consecutive nights of 7+ hours", icon: "Moon", xp: 300, progress: { current: 9, target: 14 } },
];

export const gamification: GamificationState = {
  xp: 4380,
  streakDays: 47,
  longestStreakDays: 61,
  weeklyMissions: [
    { id: "mis_steps", title: "Walk 56,000 steps this week", current: 41200, target: 56000, xp: 120 },
    { id: "mis_doses", title: "Take all 14 scheduled doses", current: 11, target: 14, xp: 100 },
    { id: "mis_sleep", title: "Five nights of 7+ hours sleep", current: 3, target: 5, xp: 80 },
  ],
};

export const wearables: WearableConnection[] = [
  { id: "wear_garmin", provider: "garmin", status: "connected", lastSyncedAt: `${isoDaysAgo(0)}T06:42:00Z`, metrics: ["steps", "sleepHours", "restingHr", "hrv", "stressScore", "activeCalories", "spo2"] },
  { id: "wear_apple", provider: "apple-health", status: "available", metrics: [] },
  { id: "wear_google", provider: "google-health-connect", status: "available", metrics: [] },
  { id: "wear_fitbit", provider: "fitbit", status: "available", metrics: [] },
  { id: "wear_oura", provider: "oura", status: "available", metrics: [] },
  { id: "wear_whoop", provider: "whoop", status: "available", metrics: [] },
];

export const consents: ConsentGrant[] = [
  { id: "cons_emergency", grantee: "Emergency QR card (public)", scope: "emergency-minimal", grantedOn: "2026-01-05" },
  { id: "cons_spouse", grantee: "Priya Mehta", scope: "full-record", grantedOn: "2026-01-05" },
  { id: "cons_cardio", grantee: "Dr. Sneha Iyer", scope: "reports-only", grantedOn: "2026-02-10", expiresOn: "2026-12-31" },
];
