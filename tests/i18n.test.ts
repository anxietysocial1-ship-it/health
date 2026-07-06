import { describe, expect, it } from "vitest";
import { en, hi, locales, matchLocale, mr } from "@/lib/i18n/dictionaries";

describe("dictionaries", () => {
  it("every locale covers the full canonical key set", () => {
    const keysOf = (obj: object, prefix = ""): string[] =>
      Object.entries(obj).flatMap(([k, v]) =>
        typeof v === "object" ? keysOf(v, `${prefix}${k}.`) : [`${prefix}${k}`],
      );
    const canonical = keysOf(en).sort();
    expect(keysOf(hi).sort()).toEqual(canonical);
    expect(keysOf(mr).sort()).toEqual(canonical);
  });

  it("no locale ships empty strings", () => {
    const values = (obj: object): string[] =>
      Object.values(obj).flatMap((v) => (typeof v === "object" ? values(v) : [v]));
    for (const l of locales) {
      expect(values(l.dictionary).every((v) => v.trim().length > 0)).toBe(true);
    }
  });
});

describe("matchLocale", () => {
  it("matches base languages from BCP-47 tags", () => {
    expect(matchLocale(["hi-IN", "en-US"])).toBe("hi");
    expect(matchLocale(["mr"])).toBe("mr");
  });

  it("falls back to English for unsupported languages", () => {
    expect(matchLocale(["fr-FR", "de"])).toBe("en");
    expect(matchLocale([])).toBe("en");
  });

  it("prefers the first supported language in order", () => {
    expect(matchLocale(["de", "mr-IN", "hi"])).toBe("mr");
  });
});
