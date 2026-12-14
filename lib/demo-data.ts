import type { RecommendationResponse } from "@/lib/types";
import { giftCatalog } from "@/lib/gift-catalog";

export const sampleInput = {
  interests: ["hiking", "coffee", "birdwatching"],
  budgetAmount: 50,
  currency: "USD",
} as const;

export const sampleRecommendation: RecommendationResponse = {
  suggestions: [
    {
      id: "gift_1",
      catalogId: "insulated-camp-mug",
      title: "Insulated Camp Mug",
      estimatedPrice: 28,
      currency: "USD",
      whyItFits: "A sturdy mug makes coffee breaks warmer on the trail.",
      matchingInterests: ["hiking", "coffee"],
    },
    {
      id: "gift_2",
      catalogId: "birdwatchers-field-journal",
      title: "Birdwatcher’s Field Journal",
      estimatedPrice: 18,
      currency: "USD",
      whyItFits: "A small place to remember favorite birds and quiet walks.",
      matchingInterests: ["birdwatching", "hiking"],
    },
    {
      id: "gift_3",
      catalogId: "pour-over-coffee-set",
      title: "Compact Pour-Over Coffee Set",
      estimatedPrice: 42,
      currency: "USD",
      whyItFits: "Fresh coffee at home or at a favorite campsite.",
      matchingInterests: ["coffee", "hiking"],
    },
  ],
  elfDebate: {
    practical: "I vote for the camp mug: it is sturdy, useful on every hike, and within budget.",
    sentimental: "The field journal is my pick because it can hold memories of every birding walk.",
    chaotic: "Why not the pour-over set? A trail coffee break deserves a tiny café moment!",
  },
  santaPickId: "gift_2",
  santaReason: "The journal connects birdwatching and hiking, and it can become a keepsake.",
  catalogSize: giftCatalog.length,
  source: "demo",
};
