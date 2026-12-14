import "server-only";

import { createInstructions, createUserPayload, recommendationJsonSchema } from "@/lib/prompt";
import type { RecipientInput } from "@/lib/types";

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
    finishReason?: string;
  }>;
};

export class RecommendationProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecommendationProviderError";
  }
}

function extractOutputText(response: GeminiResponse): string | undefined {
  const candidate = response.candidates?.[0];
  if (!candidate || candidate.finishReason === "SAFETY") return undefined;
  return candidate.content?.parts?.map((part) => part.text ?? "").join("").trim() || undefined;
}

export async function requestGeminiRecommendations(input: RecipientInput): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new RecommendationProviderError(
      "Live AI is not configured. Add GEMINI_API_KEY to .env.local, or use the sample demo.",
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: createInstructions(input.budgetAmount, input.currency) }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: createUserPayload(input) }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: recommendationJsonSchema,
            maxOutputTokens: 1200,
          },
        }),
        signal: controller.signal,
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new RecommendationProviderError(
        response.status === 401 || response.status === 403
          ? "Gemini rejected the server configuration. Check the API key and try again."
          : "Gemini is unavailable right now. Please try again, or use the sample demo.",
      );
    }

    const payload = (await response.json()) as GeminiResponse;
    const outputText = extractOutputText(payload);
    if (!outputText) {
      throw new RecommendationProviderError(
        "Gemini returned no usable response. Please try again, or use the sample demo.",
      );
    }

    try {
      return JSON.parse(outputText) as unknown;
    } catch {
      throw new RecommendationProviderError(
        "The Gemini response could not be read. Please try again, or use the sample demo.",
      );
    }
  } catch (error) {
    if (error instanceof RecommendationProviderError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new RecommendationProviderError(
        "The Gemini request took too long. Please try again, or use the sample demo.",
      );
    }
    throw new RecommendationProviderError(
      "Could not reach Gemini. Check your connection and try again.",
    );
  } finally {
    clearTimeout(timeout);
  }
}
