export type SplitChildDraft = {
  clientId: string;
  name: string;
  summary: string;
  recurringProblem: string;
  proposedProblemStatement: string;
  feedbackItemIds: string[];
};

export function createEmptySplitChild(index: number): SplitChildDraft {
  return {
    clientId: crypto.randomUUID(),
    name: `New theme ${index}`,
    summary: "",
    recurringProblem: "",
    proposedProblemStatement: "",
    feedbackItemIds: [],
  };
}
