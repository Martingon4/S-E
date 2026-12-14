import {
  RecommendationProviderError,
  requestGeminiRecommendations,
} from "@/lib/providers/gemini-provider";
import { validateRecommendation } from "@/lib/recommendation-validation";
import type { RecipientInput, RecommendationResponse } from "@/lib/types";

export async function getRecommendations(
  input: RecipientInput,
): Promise<RecommendationResponse> {
  const rawResponse = await requestGeminiRecommendations(input);
  const validated = validateRecommendation(rawResponse, input);
  if (!validated.ok) throw new RecommendationProviderError(validated.message);
  return validated.value;
}
