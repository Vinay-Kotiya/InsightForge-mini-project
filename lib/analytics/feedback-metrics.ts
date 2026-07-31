import type { SynthesisFeedbackInput } from "@/lib/synthesis/types";

export type DistributionItem = {
  label: string;
  count: number;
  percentage: number;
};

export type TimeFrequencyItem = {
  period: string;
  count: number;
};

export type FeedbackMetrics = {
  totalFeedback: number;
  sourceDistribution: DistributionItem[];
  userTypeDistribution: DistributionItem[];
  productAreaDistribution: DistributionItem[];
  frequencyOverTime: TimeFrequencyItem[];
  rating: {
    ratedFeedbackCount: number;
    averageRating: number | null;
    minimumRating: number | null;
    maximumRating: number | null;
  };
};

export function calculateFeedbackMetrics(
  feedbackItems: SynthesisFeedbackInput[],
): FeedbackMetrics {
  return {
    totalFeedback: feedbackItems.length,
    sourceDistribution: calculateDistribution(
      feedbackItems.map((item) => item.source),
      feedbackItems.length,
    ),
    userTypeDistribution: calculateDistribution(
      feedbackItems.map((item) => item.userType),
      feedbackItems.length,
    ),
    productAreaDistribution: calculateDistribution(
      feedbackItems.map((item) => item.productArea),
      feedbackItems.length,
    ),
    frequencyOverTime: calculateMonthlyFrequency(feedbackItems),
    rating: calculateRatingMetrics(feedbackItems),
  };
}

function calculateDistribution(
  values: string[],
  total: number,
): DistributionItem[] {
  const counts = new Map<string, number>();

  for (const value of values) {
    const normalizedValue = value.trim().toLowerCase();

    counts.set(normalizedValue, (counts.get(normalizedValue) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, count]) => ({
      label,
      count,
      percentage: total === 0 ? 0 : Number(((count / total) * 100).toFixed(2)),
    }))
    .sort((left, right) => {
      if (right.count !== left.count) {
        return right.count - left.count;
      }

      return left.label.localeCompare(right.label);
    });
}

function calculateMonthlyFrequency(
  feedbackItems: SynthesisFeedbackInput[],
): TimeFrequencyItem[] {
  const counts = new Map<string, number>();

  for (const feedback of feedbackItems) {
    const period = feedback.feedbackDate.toISOString().slice(0, 7);

    counts.set(period, (counts.get(period) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([period, count]) => ({
      period,
      count,
    }))
    .sort((left, right) => left.period.localeCompare(right.period));
}

function calculateRatingMetrics(
  feedbackItems: SynthesisFeedbackInput[],
): FeedbackMetrics["rating"] {
  const ratings = feedbackItems
    .map((feedback) => feedback.rating)
    .filter((rating): rating is number => rating !== null);

  if (ratings.length === 0) {
    return {
      ratedFeedbackCount: 0,
      averageRating: null,
      minimumRating: null,
      maximumRating: null,
    };
  }

  const ratingTotal = ratings.reduce((sum, rating) => sum + rating, 0);

  return {
    ratedFeedbackCount: ratings.length,
    averageRating: Number((ratingTotal / ratings.length).toFixed(2)),
    minimumRating: Math.min(...ratings),
    maximumRating: Math.max(...ratings),
  };
}
