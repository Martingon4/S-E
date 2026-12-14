import { getRecommendations } from "@/lib/recommendation-service";
import { validateRecipientInput } from "@/lib/validation";
import { RecommendationProviderError } from "@/lib/providers/gemini-provider";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Add interests and a budget, then try again." }, { status: 400 });
  }

  const input = validateRecipientInput(body);
  if (!input.ok) {
    return Response.json({ error: input.message, field: input.field }, { status: 400 });
  }

  try {
    const recommendation = await getRecommendations(input.value);
    return Response.json(recommendation, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const message =
      error instanceof RecommendationProviderError
        ? error.message
        : "Gift ideas could not be created right now. Please try again.";
    const status = message.startsWith("Live AI is not configured") ? 503 : 502;
    return Response.json({ error: message }, { status });
  }
}
