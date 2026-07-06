import { repository } from "@/lib/data/repository";
import { formatDate } from "@/lib/utils";

/**
 * Sphere — the in-app health assistant.
 *
 * Milestone 1 ships the deterministic tier: intent matching over the user's
 * own record, answering in plain language with the mandatory disclaimer
 * posture (informational / wellness / consult — never a diagnosis).
 * Milestone 3 layers an LLM behind the same `answer()` contract, with this
 * tier remaining as the grounding + safety fallback.
 */

export interface AssistantReply {
  text: string;
  kind: "informational" | "wellness" | "consult";
  /** UI renders these as tappable follow-ups. */
  suggestions: string[];
}

/** Report themes → specialist types. Informational only — never a diagnosis. */
export const SPECIALIST_MAP: Record<string, string> = {
  heart: "Cardiologist",
  "blood pressure": "Cardiologist",
  cholesterol: "Cardiologist",
  eye: "Ophthalmologist",
  vision: "Ophthalmologist",
  kidney: "Nephrologist",
  creatinine: "Nephrologist",
  brain: "Neurologist",
  nerve: "Neurologist",
  skin: "Dermatologist",
  tooth: "Dentist",
  dental: "Dentist",
  sugar: "Endocrinologist / Diabetologist",
  thyroid: "Endocrinologist",
  lungs: "Pulmonologist",
  breathing: "Pulmonologist",
  stomach: "Gastroenterologist",
};

const DEFAULT_SUGGESTIONS = [
  "How is my blood pressure trending?",
  "Explain my last blood test",
  "What medicines do I take today?",
  "When is my next appointment?",
];

export function answer(question: string): AssistantReply {
  const q = question.toLowerCase();

  if (/(blood pressure|bp\b|hypertension)/.test(q)) {
    const systolic = repository.getVitals("systolicBp");
    const latest = systolic[systolic.length - 1];
    const first = systolic[0];
    const trend = latest.value < first.value ? "coming down" : "holding steady";
    return {
      kind: "informational",
      text: `Your most recent home reading is around ${latest.value} mmHg systolic, and over the last three months it has been ${trend}. Your hypertension is marked "managed" by Dr. Sneha Iyer, and your next cardiology follow-up is on ${formatDate("2026-08-10")}. Keep taking Telmisartan each morning as prescribed.`,
      suggestions: ["What did my last prescription say?", "Show my medicine adherence", "When is my flu shot due?"],
    };
  }

  if (/(blood test|lab|cbc|cholesterol|lipid|ldl)/.test(q)) {
    return {
      kind: "consult",
      text: `Your June blood test was mostly normal — haemoglobin, platelets, sugar and triglycerides all look good. Two numbers were slightly high: total cholesterol (212, target under 200) and LDL (138, target under 130). That's not an emergency, but it is worth discussing with your cardiologist at the August visit. Until then, more fibre and less fried food usually helps. This is an explanation of your report, not medical advice.`,
      suggestions: ["Which specialist should I see for cholesterol?", "How is my blood pressure trending?"],
    };
  }

  if (/(medicine|medication|dose|pill|tablet)/.test(q) && /(today|take|schedule)/.test(q)) {
    const meds = repository.getActiveMedications();
    const lines = meds
      .map((m) => `• ${m.name} (${m.genericName}) — ${m.slots.join(" & ")}${m.foodRelation !== "any" ? `, ${m.foodRelation.replace("-", " ")}` : ""}`)
      .join("\n");
    return {
      kind: "informational",
      text: `You have ${meds.length} medicines scheduled today:\n${lines}\n\nYour Telma 40 refill is due soon — 9 tablets remain.`,
      suggestions: ["Why do I take Telmisartan?", "Show my missed doses"],
    };
  }

  if (/(appointment|follow.?up|visit|doctor)/.test(q) && /(next|when|upcoming)/.test(q)) {
    return {
      kind: "informational",
      text: `Two things are coming up: your annual flu shot is due this month, and you have a cardiology follow-up with Dr. Sneha Iyer at Ruby Hall Clinic on ${formatDate("2026-08-10")}. Bring the June lipid report to that visit.`,
      suggestions: ["Explain my last blood test", "What medicines do I take today?"],
    };
  }

  if (/(sleep)/.test(q)) {
    return {
      kind: "wellness",
      text: `You average a bit over 7 hours, which is inside the healthy 7–9 hour range — nice. The pattern shows weeknights running about 45 minutes shorter than weekends. Shifting bedtime 30 minutes earlier on work days would smooth that out. This is a wellness suggestion, not medical advice.`,
      suggestions: ["How is my stress trending?", "Show my health score"],
    };
  }

  const specialistHit = Object.keys(SPECIALIST_MAP).find((k) => q.includes(k));
  if (specialistHit && /(specialist|doctor|who|see|consult)/.test(q)) {
    return {
      kind: "consult",
      text: `For anything related to "${specialistHit}", the right specialist type is usually a ${SPECIALIST_MAP[specialistHit]}. This is an informational pointer based on your question — not a diagnosis. A hospital-finder with real availability arrives in a future update; for now your care team list is in Settings.`,
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  if (/(allerg)/.test(q)) {
    return {
      kind: "informational",
      text: `You have two recorded allergies: dust mites (moderate — sneezing and watery eyes) and penicillin (severe — hives and swelling). The penicillin allergy is on your emergency card so any treating doctor sees it immediately.`,
      suggestions: ["Show my emergency card", "What medicines do I take today?"],
    };
  }

  if (/(score|health today|how am i)/.test(q)) {
    const score = repository.getHealthScore();
    return {
      kind: "informational",
      text: `Your health score today is ${score.overall}/100. The strongest contributors: ${score.factors.slice(0, 2).join("; ").toLowerCase()}. Scores are a summary of your own data to help you spot patterns — they are not a medical measurement.`,
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  return {
    kind: "informational",
    text: `I can explain anything in your record — reports, medicines, trends, appointments — in plain language. I'm educational support, not a doctor: for anything urgent or clinical, please contact your care team. Try one of the questions below to start.`,
    suggestions: DEFAULT_SUGGESTIONS,
  };
}
