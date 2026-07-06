/**
 * Translation dictionaries.
 *
 * `en` is the canonical shape; other locales are checked against it at compile
 * time. Adding a language = adding one object here plus a `locales` entry —
 * the provider, switcher, and persistence need no changes. RTL locales set
 * `dir: "rtl"`.
 */

export const en = {
  appName: "HealthSphere",
  tagline: "Your lifelong health record",
  nav: {
    dashboard: "Dashboard",
    profile: "Profile",
    timeline: "Timeline",
    medications: "Medicines",
    records: "Records",
    vitals: "Vitals & Trends",
    emergency: "Emergency Card",
    assistant: "Assistant",
    achievements: "Achievements",
    settings: "Settings",
  },
  common: {
    viewAll: "View all",
    today: "Today",
    thisWeek: "This week",
    active: "Active",
    resolved: "Resolved",
    managed: "Managed",
    upcoming: "Upcoming",
    search: "Search records, medicines, reports…",
    level: "Level",
    dayStreak: "day streak",
    estimateNote: "Estimate for motivation — not a medical measurement.",
    aiDisclaimer:
      "AI insights are educational and do not replace advice from a qualified clinician.",
  },
  dashboard: {
    greetingMorning: "Good morning",
    greetingAfternoon: "Good afternoon",
    greetingEvening: "Good evening",
    healthScore: "Health score",
    sleep: "Sleep",
    activity: "Activity",
    heart: "Heart",
    adherence: "Medicines",
    stress: "Calm",
    todaysMedicines: "Today's medicines",
    insights: "Insights for you",
    biologicalAge: "Biological age",
    years: "years",
    steps: "Steps",
    restingHr: "Resting HR",
    upcomingCare: "Upcoming care",
  },
};

/** Every locale must provide exactly the `en` shape. */
export type Dictionary = typeof en;

export const hi: typeof en = {
  appName: "हेल्थस्फीयर",
  tagline: "आपका आजीवन स्वास्थ्य रिकॉर्ड",
  nav: {
    dashboard: "डैशबोर्ड",
    profile: "प्रोफ़ाइल",
    timeline: "टाइमलाइन",
    medications: "दवाइयाँ",
    records: "रिकॉर्ड",
    vitals: "वाइटल्स और ट्रेंड",
    emergency: "आपातकालीन कार्ड",
    assistant: "सहायक",
    achievements: "उपलब्धियाँ",
    settings: "सेटिंग्स",
  },
  common: {
    viewAll: "सभी देखें",
    today: "आज",
    thisWeek: "इस सप्ताह",
    active: "सक्रिय",
    resolved: "ठीक हो गया",
    managed: "नियंत्रित",
    upcoming: "आगामी",
    search: "रिकॉर्ड, दवाइयाँ, रिपोर्ट खोजें…",
    level: "स्तर",
    dayStreak: "दिन की स्ट्रीक",
    estimateNote: "यह केवल प्रेरणा हेतु अनुमान है — चिकित्सीय माप नहीं।",
    aiDisclaimer: "AI जानकारी शैक्षिक है और योग्य डॉक्टर की सलाह का विकल्प नहीं है।",
  },
  dashboard: {
    greetingMorning: "सुप्रभात",
    greetingAfternoon: "नमस्कार",
    greetingEvening: "शुभ संध्या",
    healthScore: "स्वास्थ्य स्कोर",
    sleep: "नींद",
    activity: "गतिविधि",
    heart: "हृदय",
    adherence: "दवाइयाँ",
    stress: "शांति",
    todaysMedicines: "आज की दवाइयाँ",
    insights: "आपके लिए सुझाव",
    biologicalAge: "जैविक आयु",
    years: "वर्ष",
    steps: "कदम",
    restingHr: "विश्राम हृदय गति",
    upcomingCare: "आगामी देखभाल",
  },
};

export const mr: typeof en = {
  appName: "हेल्थस्फीअर",
  tagline: "तुमची आयुष्यभराची आरोग्य नोंद",
  nav: {
    dashboard: "डॅशबोर्ड",
    profile: "प्रोफाइल",
    timeline: "टाइमलाइन",
    medications: "औषधे",
    records: "नोंदी",
    vitals: "व्हायटल्स आणि ट्रेंड",
    emergency: "आपत्कालीन कार्ड",
    assistant: "सहाय्यक",
    achievements: "यश",
    settings: "सेटिंग्ज",
  },
  common: {
    viewAll: "सर्व पहा",
    today: "आज",
    thisWeek: "या आठवड्यात",
    active: "सक्रिय",
    resolved: "बरे झाले",
    managed: "नियंत्रित",
    upcoming: "आगामी",
    search: "नोंदी, औषधे, अहवाल शोधा…",
    level: "स्तर",
    dayStreak: "दिवसांची मालिका",
    estimateNote: "हा केवळ प्रेरणेसाठी अंदाज आहे — वैद्यकीय मोजमाप नाही.",
    aiDisclaimer: "AI माहिती शैक्षणिक आहे; ती पात्र डॉक्टरांच्या सल्ल्याची जागा घेत नाही.",
  },
  dashboard: {
    greetingMorning: "सुप्रभात",
    greetingAfternoon: "नमस्कार",
    greetingEvening: "शुभ संध्याकाळ",
    healthScore: "आरोग्य गुण",
    sleep: "झोप",
    activity: "हालचाल",
    heart: "हृदय",
    adherence: "औषधे",
    stress: "शांतता",
    todaysMedicines: "आजची औषधे",
    insights: "तुमच्यासाठी सूचना",
    biologicalAge: "जैविक वय",
    years: "वर्षे",
    steps: "पावले",
    restingHr: "विश्रांती हृदयगती",
    upcomingCare: "आगामी काळजी",
  },
};

export interface LocaleInfo {
  code: string;
  label: string; // endonym, shown in the switcher
  dir: "ltr" | "rtl";
  dictionary: typeof en;
}

export const locales: LocaleInfo[] = [
  { code: "en", label: "English", dir: "ltr", dictionary: en },
  { code: "hi", label: "हिन्दी", dir: "ltr", dictionary: hi },
  { code: "mr", label: "मराठी", dir: "ltr", dictionary: mr },
];

export const DEFAULT_LOCALE = "en";

/** Best-match a BCP-47 browser language ("hi-IN") to a supported locale. */
export function matchLocale(browserLanguages: readonly string[]): string {
  for (const lang of browserLanguages) {
    const base = lang.toLowerCase().split("-")[0];
    if (locales.some((l) => l.code === base)) return base;
  }
  return DEFAULT_LOCALE;
}
