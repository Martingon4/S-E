import type { RecipientInput, ValidationResult } from "@/lib/types";

const validCurrencies = new Set(["USD", "CAD", "EUR", "GBP"]);

export function parseInterests(raw: string): string[] {
  return [...new Set(raw.split(/[\n,]/).map((item) => item.trim()).filter(Boolean))];
}

export function validateRecipientInput(value: unknown): ValidationResult<RecipientInput> {
  if (!value || typeof value !== "object") {
    return { ok: false, message: "Add interests and a budget to get started." };
  }

  const candidate = value as Record<string, unknown>;
  if (!Array.isArray(candidate.interests)) {
    return {
      ok: false,
      field: "interests",
      message: "Enter between 1 and 8 interests.",
    };
  }

  const interests = candidate.interests
    .filter((interest): interest is string => typeof interest === "string")
    .map((interest) => interest.trim())
    .filter(Boolean);
  const normalized = interests.map((interest) => interest.toLocaleLowerCase());

  if (interests.length < 1 || interests.length > 8 || new Set(normalized).size !== interests.length) {
    return {
      ok: false,
      field: "interests",
      message:
        interests.length > 8
          ? "Use up to 8 interests."
          : "Enter between 1 and 8 different interests.",
    };
  }

  if (interests.some((interest) => interest.length > 80)) {
    return {
      ok: false,
      field: "interests",
      message: "Keep each interest under 80 characters.",
    };
  }

  const budgetAmount = candidate.budgetAmount;
  if (typeof budgetAmount !== "number" || !Number.isFinite(budgetAmount) || budgetAmount <= 0) {
    return {
      ok: false,
      field: "budgetAmount",
      message: "Enter a budget greater than zero.",
    };
  }

  if (typeof candidate.currency !== "string" || !validCurrencies.has(candidate.currency)) {
    return {
      ok: false,
      field: "currency",
      message: "Choose a supported currency.",
    };
  }

  return {
    ok: true,
    value: { interests, budgetAmount, currency: candidate.currency },
  };
}
