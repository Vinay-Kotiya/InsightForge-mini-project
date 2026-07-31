import type { Metadata } from "next";

import { FeatureGrid } from "@/components/landing/feature-grid";
import { FinalCta } from "@/components/landing/final-cta";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingFaq } from "@/components/landing/landing-faq";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { ProblemSection } from "@/components/landing/problem-section";
import { ResponsibilitySection } from "@/components/landing/responsibility-section";
import { SolutionWorkflow } from "@/components/landing/solution-workflow";
import { TrustSection } from "@/components/landing/trust-section";
import { UseCases } from "@/components/landing/use-cases";
import { WorkflowPipeline } from "@/components/landing/workflow-pipeline";

export const metadata: Metadata = {
  title: "InsightForge — Evidence-Backed Product Feedback Intelligence",
  description:
    "Validate product feedback, generate evidence-linked themes, complete human review, and create immutable synthesis reports with InsightForge.",
  openGraph: {
    title: "InsightForge — Evidence-Backed Product Feedback Intelligence",
    description:
      "Validate product feedback, generate evidence-linked themes, complete human review, and create immutable synthesis reports with InsightForge.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InsightForge — Evidence-Backed Product Feedback Intelligence",
    description:
      "Turn structured feedback into evidence-linked, human-reviewed findings and immutable synthesis reports.",
  },
};

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <LandingNavbar />

      <main>
        <HeroSection />
        <ProblemSection />
        <SolutionWorkflow />
        <HowItWorks />
        <FeatureGrid />
        <ResponsibilitySection />
        <TrustSection />
        <WorkflowPipeline />
        <UseCases />
        <LandingFaq />
        <FinalCta />
      </main>

      <LandingFooter />
    </div>
  );
}
