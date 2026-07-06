export interface BmiResult {
  value: number;
  category: "underweight" | "healthy" | "overweight" | "obese";
}

/**
 * Body-mass index with WHO adult categories.
 * Returned value is rounded to one decimal.
 */
export function computeBmi(heightCm: number, weightKg: number): BmiResult {
  if (heightCm <= 0 || weightKg <= 0) {
    throw new RangeError("height and weight must be positive");
  }
  const meters = heightCm / 100;
  const value = Math.round((weightKg / (meters * meters)) * 10) / 10;
  const category =
    value < 18.5 ? "underweight" : value < 25 ? "healthy" : value < 30 ? "overweight" : "obese";
  return { value, category };
}

export function ageFromDob(dateOfBirth: string, today = new Date()): number {
  const dob = new Date(dateOfBirth);
  let age = today.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}
