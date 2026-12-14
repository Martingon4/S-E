import { giftCatalog, giftCatalogById } from "@/lib/gift-catalog";
import type { GiftCatalogId } from "@/lib/gift-catalog";
import type {
  ElfDebate,
  GiftSuggestion,
  RecommendationResponse,
  RecipientInput,
  ValidationResult,
} from "@/lib/types";

const suggestionIds = ["gift_1", "gift_2", "gift_3"] as const;

function isShortText(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

function isElfDebate(value: unknown): value is ElfDebate {
  if (!value || typeof value !== "object") return false;
  const debate = value as Record<string, unknown>;
  return (
    isShortText(debate.practical, 240) &&
    isShortText(debate.sentimental, 240) &&
    isShortText(debate.chaotic, 240)
  );
}

export function validateRecommendation(
  value: unknown,
  input: RecipientInput,
): ValidationResult<RecommendationResponse> {
  if (!value || typeof value !== "object") {
    return { ok: false, message: "The gift response was incomplete. Please try again." };
  }

  const candidate = value as Record<string, unknown>;
  if (!Array.isArray(candidate.suggestions) || candidate.suggestions.length !== 3) {
    return { ok: false, message: "The gift response did not include exactly three ideas." };
  }

  const suggestions: GiftSuggestion[] = [];
  const ids = new Set<string>();
  const catalogIds = new Set<string>();
  const allowedInterests = new Set(input.interests.map((interest) => interest.toLocaleLowerCase()));

  for (let index = 0; index < candidate.suggestions.length; index += 1) {
    const item = candidate.suggestions[index] as Record<string, unknown>;
    const expectedId = suggestionIds[index];
    const catalogItem = item && typeof item.catalogId === "string"
      ? giftCatalogById.get(item.catalogId as GiftCatalogId)
      : undefined;
    const matches = item && Array.isArray(item.matchingInterests) ? item.matchingInterests : [];
    const matchingInterests = matches.filter(
      (interest): interest is string =>
        typeof interest === "string" && allowedInterests.has(interest.toLocaleLowerCase()),
    );

    if (
      !item ||
      item.id !== expectedId ||
      ids.has(expectedId) ||
      !catalogItem ||
      catalogIds.has(catalogItem.id) ||
      item.title !== catalogItem.title ||
      typeof item.estimatedPrice !== "number" ||
      !Number.isFinite(item.estimatedPrice) ||
      item.estimatedPrice <= 0 ||
      item.estimatedPrice > input.budgetAmount ||
      item.currency !== input.currency ||
      !isShortText(item.whyItFits, 220) ||
      matchingInterests.length === 0
    ) {
      return {
        ok: false,
        message:
          "One of the suggestions did not meet the catalog, budget, or response requirements. Please try again.",
      };
    }

    ids.add(expectedId);
    catalogIds.add(catalogItem.id);
    suggestions.push({
      id: expectedId,
      catalogId: catalogItem.id,
      title: catalogItem.title,
      estimatedPrice: item.estimatedPrice,
      currency: input.currency,
      whyItFits: item.whyItFits.trim(),
      matchingInterests: [...new Set(matchingInterests)],
    });
  }

  const elfDebate = candidate.elfDebate;
  const santaPickId = candidate.santaPickId;
  if (
    !isElfDebate(elfDebate) ||
    typeof santaPickId !== "string" ||
    !ids.has(santaPickId) ||
    !isShortText(candidate.santaReason, 220)
  ) {
    return { ok: false, message: "The gift response was incomplete. Please try again." };
  }

  return {
    ok: true,
    value: {
      suggestions: suggestions as RecommendationResponse["suggestions"],
      elfDebate,
      santaPickId,
      santaReason: candidate.santaReason.trim(),
      catalogSize: giftCatalog.length,
      source: "ai",
    },
  };
}
