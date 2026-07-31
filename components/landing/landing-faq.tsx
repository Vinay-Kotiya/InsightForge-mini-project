import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "@/components/landing/section-heading";

const questions = [
  {
    question: "What CSV structure does InsightForge require?",
    answer:
      "Each row should include feedback_text, source, user_type, product_area, and date. Rating is optional. The upload workflow validates headers, file size, row count, dates, ratings, and required values before saving the dataset.",
  },
  {
    question: "Does AI calculate feedback counts and analytics?",
    answer:
      "No. Quantitative metrics such as counts and distributions are calculated deterministically by application logic. AI is used for language-oriented synthesis tasks rather than authoritative arithmetic.",
  },
  {
    question: "Can generated themes be changed?",
    answer:
      "Yes. Reviewers can rename themes, approve or reject them, merge related themes, split broad themes, and inspect the supporting citations before creating a report.",
  },
  {
    question: "What happens when themes are merged?",
    answer:
      "The selected source themes are archived for audit history. Their supporting citations are combined and deduplicated, and a new merged theme returns to the review queue as pending.",
  },
  {
    question: "What happens when a theme is split?",
    answer:
      "The original theme is archived and replaced by two or more focused child themes. Each source citation must be assigned exactly once, and every child theme returns to pending review.",
  },
  {
    question: "Can rejected themes appear in final reports?",
    answer:
      "No. Final reports include approved themes only. Generated, rejected, and archived themes are excluded from report creation.",
  },
  {
    question: "Do reports change after live themes are edited?",
    answer:
      "No. Final reports store copied theme and citation snapshots. Later edits to live themes or feedback records do not mutate previously finalized report content.",
  },
  {
    question: "What export formats are available?",
    answer:
      "Reports can be exported as JSON and CSV, and the report view supports browser printing for PDF generation. Exported citation data comes from the immutable report snapshot.",
  },
  {
    question: "Does InsightForge automatically decide product priorities?",
    answer:
      "No. The platform organizes and verifies feedback findings, but it does not automatically rank roadmap priorities or make product decisions.",
  },
  {
    question: "Is the product intended to replace product judgment?",
    answer:
      "No. InsightForge is designed to strengthen product judgment with structured evidence, explicit review controls, and traceable reporting. Humans remain responsible for interpretation and action.",
  },
];

export function LandingFaq() {
  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t bg-muted/15 py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title="How InsightForge handles data, AI, review, and reporting."
          description="The product is intentionally explicit about what is calculated, what is generated, what is verified, and what requires human approval."
          align="center"
        />

        <Accordion className="mt-12 overflow-hidden rounded-2xl border bg-background px-5 shadow-sm sm:px-6">
          {questions.map((item, index) => (
            <AccordionItem key={item.question} value={`question-${index + 1}`}>
              <AccordionTrigger className="py-5 text-left text-sm font-semibold hover:no-underline sm:text-base">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-3xl pb-5 text-sm leading-7 text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
