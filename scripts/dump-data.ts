/**
 * Dump the seeded repository (plus the emergency QR as a data URI and the
 * i18n dictionaries) to JSON, for embedding in the self-contained hosted
 * build. Run: npx tsx scripts/dump-data.ts <outfile>
 */
import { writeFileSync } from "node:fs";
import QRCode from "qrcode";
import { repository } from "../src/lib/data/repository";
import { adherenceByDay } from "../src/lib/health/adherence";
import { en, hi, mr } from "../src/lib/i18n/dictionaries";

async function main() {
  const profile = repository.getProfile();
  const allergies = repository.getAllergies();
  const meds = repository.getActiveMedications();
  const conditions = repository.getConditions();

  const qrPayload = {
    v: 1,
    name: profile.fullName,
    dob: profile.dateOfBirth,
    blood: profile.bloodGroup,
    donor: profile.organDonor,
    allergies: allergies.map((a) => `${a.allergen} (${a.severity})`),
    meds: meds.map((m) => m.genericName),
    conditions: conditions.filter((c) => c.status !== "resolved").map((c) => c.name),
    contacts: profile.emergencyContacts.map((c) => `${c.name} ${c.phone}`),
  };
  const qrDataUrl = await QRCode.toDataURL(JSON.stringify(qrPayload), {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
    color: { dark: "#10202e", light: "#ffffff" },
  });

  const data = {
    generatedOn: new Date().toISOString().slice(0, 10),
    profile,
    conditions,
    medications: repository.getMedications(),
    doseLogs: repository.getDoseLogs(),
    adherenceDays: adherenceByDay(repository.getDoseLogs()),
    adherencePct: repository.getAdherencePct(),
    allergies,
    vaccinations: repository.getVaccinations(),
    surgeries: repository.getSurgeries(),
    vision: repository.getVisionPrescriptions(),
    dental: repository.getDentalRecords(),
    documents: repository.getDocuments(),
    labReports: repository.getLabReports(),
    timeline: repository.getTimeline(),
    insights: repository.getInsights(),
    achievements: repository.getAchievements(),
    gamification: repository.getGamification(),
    wearables: repository.getWearables(),
    consents: repository.getConsents(),
    vitals: repository.getVitals(),
    score: repository.getHealthScore(),
    bioAge: repository.getBiologicalAge(),
    qrDataUrl,
    i18n: { en, hi, mr },
  };

  writeFileSync(process.argv[2] ?? "healthsphere-data.json", JSON.stringify(data));
  console.log("wrote", process.argv[2], JSON.stringify(data).length, "bytes");
}

main();
