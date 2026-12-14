import type { GiftCatalogId } from "@/lib/gift-catalog";

export type RecipientInput = {
  interests: string[];
  budgetAmount: number;
  currency: string;
};

export type GiftSuggestion = {
  id: string;
  catalogId: GiftCatalogId;
  title: string;
  estimatedPrice: number;
  currency: string;
  whyItFits: string;
  matchingInterests: string[];
};

export type ElfDebate = {
  practical: string;
  sentimental: string;
  chaotic: string;
};

export type RecommendationResponse = {
  suggestions: [GiftSuggestion, GiftSuggestion, GiftSuggestion];
  elfDebate: ElfDebate;
  santaPickId: string;
  santaReason: string;
  catalogSize: number;
  source: "ai" | "demo";
};

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string; field?: "interests" | "budgetAmount" | "currency" };
