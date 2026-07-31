import type {
  HistoricalThemeInput,
  SynthesisFeedbackInput,
} from "@/lib/synthesis/types";

type BuildSynthesisPromptInput = {
  feedbackItems: SynthesisFeedbackInput[];
  historicalThemes: HistoricalThemeInput[];
};

export function buildSynthesisPrompt({
  feedbackItems,
  historicalThemes,
}: BuildSynthesisPromptInput): string {
  const feedbackSection = feedbackItems
    .map((feedback) => {
      return [
        `Reference ID: ${feedback.referenceId}`,
        `Feedback: ${feedback.feedbackText}`,
        `Source: ${feedback.source}`,
        `User type: ${feedback.userType}`,
        `Product area: ${feedback.productArea}`,
        `Date: ${feedback.feedbackDate.toISOString().slice(0, 10)}`,
        `Rating: ${feedback.rating ?? "not provided"}`,
      ].join("\n");
    })
    .join("\n\n---\n\n");

  const historicalSection =
    historicalThemes.length > 0
      ? historicalThemes
          .map((theme) => {
            return [
              `Historical theme ID: ${theme.id}`,
              `Title: ${theme.title}`,
              `Description: ${theme.description}`,
              `Product area: ${theme.productArea}`,
              `Date: ${theme.noteDate.toISOString().slice(0, 10)}`,
            ].join("\n");
          })
          .join("\n\n---\n\n")
      : "No historical themes are available.";

  return `
You are analyzing product feedback.

Your role is to group semantically related feedback into evidence-linked user-problem themes.

STRICT RULES:

1. Use only the feedback supplied below.
2. Every theme must cite one or more exact Reference IDs.
3. Never create or alter a Reference ID.
4. Never cite feedback that is unrelated to the theme.
5. Do not calculate counts, percentages, distributions, priority, severity, impact or frequency.
6. Do not prioritize roadmap work.
7. Do not recommend product features or implementation solutions.
8. Do not claim that a pattern is recurring, emerging or isolated.
   The application will calculate that classification.
9. A problem statement must describe:
   - the affected user
   - the difficulty experienced
   - the context in which it occurs
   - the user consequence
10. Keep themes distinct. Do not create two themes for the same underlying problem.
11. A feedback item may support more than one theme only when it genuinely contains multiple distinct problems.
12. Historical themes are comparison context only.
13. relatedHistoricalThemeIds may contain only IDs from the supplied historical themes.
14. Use null for historicalComparisonSummary when no historical theme is meaningfully related.
15. Do not create a theme from metadata alone.
16. Theme names must be human-readable report titles.
17. Do not use slugs, IDs, kebab-case, snake_case, or prefixes such as "theme-".
18. Good example: "Checkout Performance and Reliability".
19. Bad example: "theme-checkout-issues".
20. recurringProblem and proposedProblemStatement must not be identical.
21. recurringProblem should summarize the observed evidence pattern in one or two sentences.
22. proposedProblemStatement should be a polished user-centered statement.
23. Do not format either field as a list of labels such as "Affected users:", "Difficulty:", "Context:", or "Consequence:".
24. Write natural professional prose.

PRODUCT FEEDBACK:

${feedbackSection}

HISTORICAL THEMES:

${historicalSection}
`.trim();
}
