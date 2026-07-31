Agent Usage

This document describes how AI coding assistants were used during the development of InsightForge, what work was delegated, which suggestions were rejected or corrected, and how generated output was verified.

The purpose is transparency. AI-assisted output was treated as implementation support, not as an authority or substitute for testing.

Tools used

ChatGPT

ChatGPT was used for:

application architecture review;

Next.js App Router guidance;

TypeScript and Prisma debugging;

integration-test failure analysis;

UI component restructuring;

dashboard and landing-page design;

review-workflow reasoning;

documentation drafting;

identifying invalid link/button composition;

identifying missing selected Prisma relations;

reviewing merge and split request payloads.

Claude Code

Claude Code was intended for repository-aware implementation tasks, including:

inspecting the existing codebase;

creating or modifying components;

preserving project conventions;

running local commands;

fixing TypeScript and lint failures;

validating route-group layout behavior.

Where Claude Code or another coding agent is used, repository access should be granted so it can inspect actual files rather than relying only on copied snippets.

Development tools

The implementation and verification workflow uses:

Git;

Node.js;

npm;

Next.js;

TypeScript;

Prisma CLI;

PostgreSQL;

Vitest;

ESLint;

Vercel build tooling.

Representative prompts

The following are representative examples of prompts used during development. They are shortened for readability while preserving the underlying request.

Backend and integration testing

The report export integration tests are failing.

Review the failing tests for:

- CSV escaping;
- inclusion of every citation;
- exports querying live theme data;
- transaction timeouts.

Identify whether the problem is in the service query, stored snapshots, CSV formatter,
test fixtures, or Prisma transaction configuration. Provide a concrete code correction.

Dataset list type error

The dataset card needs review progress, but TypeScript reports that `themes`
does not exist on the return type of `getDatasets()`.

Review the Prisma query and the inferred service return type.
Do not hide the error with optional chaining.
Return the minimum theme fields required to calculate status totals.

Split-theme review

Review this split-theme dialog and API request.

Every citation must be assigned exactly once.
Every child must have at least one citation.
The original theme should be archived.
The new children should return to pending review.

Check whether the request body contains all fields required by the backend.

Dashboard UI modernization

Modernize this dashboard to match a professional SaaS product.

Keep the existing backend data contract.
Improve information hierarchy, urgent review visibility, responsive behavior,
link composition, accessibility, and light/dark theme consistency.
Avoid excessive gradients and decorative animation.

Landing page implementation

Build a complete public landing page for InsightForge.

Explain:

- structured CSV ingestion;
- deterministic analytics;
- AI-assisted synthesis;
- verified citations;
- human review;
- immutable reports;
- exports.

Keep the page server-rendered by default.
Use client components only for genuine interaction.
Do not invent customers, usage metrics, pricing, certifications, or missing routes.

Work delegated to agents

Architecture and planning

Agents were asked to:

identify an appropriate App Router route-group structure;

keep the public / route outside the dashboard sidebar layout;

separate Server Components from interactive Client Components;

recommend focused service-layer queries;

maintain deterministic business logic outside AI calls.

Backend debugging

Agents assisted with:

diagnosing Prisma client and adapter issues;

reviewing transaction timeout failures;

identifying query-shape mismatches;

correcting report export behavior;

ensuring exports use stored snapshots;

reviewing citation inclusion;

reviewing review-operation payloads.

Frontend implementation support

Agents generated or revised:

dataset detail page structure;

CSV upload workflow;

synthesis review queue;

theme selection UI;

merge dialog;

split dialog;

rename dialog;

reports library;

report detail view;

datasets library;

dashboard;

public landing page;

responsive navigation;

empty states;

metrics and activity cards.

Documentation

Agents helped draft:

project setup instructions;

architecture description;

completed scope;

intentionally excluded scope;

testing guidance;

deployment guidance;

agent-usage disclosure.

Important agent mistakes and rejected suggestions

AI-generated code was reviewed before acceptance. Several suggestions required correction.

1. Referencing a Prisma relation that was not selected

An initial dataset-card implementation used:

dataset.themes

while getDatasets() returned only scalar fields and \_count.

TypeScript correctly reported:

Property 'themes' does not exist on type ...

Correction

The service query was updated to select only the required relation data:

themes: {
select: {
id: true,
status: true,
},
},

The UI then used the inferred service return type.

Lesson

Do not silence a missing-relation error with optional chaining or an incorrect fallback. Fix the query contract.

2. Incorrect fallback from status-aware themes to \_count.themes

A suggestion attempted to calculate active themes using:

dataset.themes?.filter(
(theme) => theme.status !== "ARCHIVED",
).length ?? dataset.\_count.themes;

This was rejected because \_count.themes includes archived themes and therefore does not represent the same metric.

Correction

The relation is selected explicitly, and active totals are calculated from statuses.

3. Split request omitted citation assignments

An early split-dialog request mapped only textual child-theme fields:

{
name,
summary,
recurringProblem,
proposedProblemStatement
}

It omitted:

feedbackItemIds

That would prevent the backend from validating and persisting the citation partition.

Correction

Each child payload includes deduplicated citation IDs:

feedbackItemIds: [...new Set(child.feedbackItemIds)]

Lesson

UI state is not sufficient. Verify the final network payload against the server contract.

4. Rename dialog always reopened itself

An early controlled-dialog handler ignored the provided open state and called:

onOpenChange(true)

for every state change.

That could prevent Escape, overlay click, or close controls from closing the dialog.

Correction

The controlled value is forwarded directly:

<Dialog open={open} onOpenChange={onOpenChange}>

The form state is reset by remounting keyed dialog content or synchronizing only when opening.

5. Nested interactive elements

Some early UI snippets used:

<Button>
  <Link href="/reports">View reports</Link>
</Button>

This creates nested interactive elements and can cause accessibility and event issues.

Correction

shadcn button composition uses:

<Button asChild>
  <Link href="/reports">View reports</Link>
</Button>

6. Duplicate page layout wrappers

Several initial page snippets rendered a new <main> with width and padding even though the shared dashboard layout already provided those elements.

Correction

Dashboard pages return a page-level <div> and rely on the shared route-group layout.

Lesson

Generated components must be checked in the context of the existing layout hierarchy.

7. Unverified claims about repository-wide validation

A generated response must not claim that typecheck, lint, tests, or build passed unless those commands were actually run against the repository.

Where the repository was not mounted, documentation and code bundles were labeled as drop-in output rather than verified project changes.

8. Overly decorative design suggestions

Some generated UI recommendations leaned toward:

excessive gradients;

large glow effects;

too many equally weighted metric cards;

unnecessary animation.

These were reduced or rejected in favor of:

stronger information hierarchy;

restrained motion;

semantic status colors;

neutral surfaces;

accessible contrast;

fewer primary metrics.

Verification process

Generated work was verified through multiple layers.

1. TypeScript verification

After code changes:

npm run typecheck

or:

npx tsc --noEmit

This was used to detect:

missing selected relations;

incompatible Prisma return types;

invalid component props;

unused or incorrect imports;

incorrect enum assumptions;

malformed API payload types.

2. Lint verification

npm run lint

This was used to detect:

unused imports;

accessibility issues;

invalid React patterns;

component-quality issues;

inconsistent code structure.

3. Integration tests

npm run test:integration

Representative verified behaviors include:

JSON exports contain report snapshots;

CSV exports correctly escape commas and quotes;

every report citation is exported;

a missing report returns 404;

exports do not query live theme content;

review operations persist expected changes.

4. Production build

npm run build

The production build verifies:

server/client component boundaries;

route compilation;

type compatibility;

environment-dependent build failures;

prerender behavior;

module resolution.

5. Manual application review

The following flows were manually checked during development:

Dataset flow

Upload CSV
→ preview validation
→ save dataset
→ open dataset
→ run synthesis
→ inspect generated themes

Review flow

Rename theme
Approve or reject theme
Merge related themes
Split broad theme
Inspect review history

Report flow

Complete review
Create report
Open immutable report
Export JSON
Export CSV
Print report

Navigation and layout

/ does not render dashboard sidebar
/dashboard uses dashboard shell
/datasets opens dataset library
/reports opens report library
mobile navigation remains usable

6. Database-state verification

Review and report operations were checked against persisted state rather than only UI state.

Important checks include:

source themes are archived after merge or split;

new merged or split themes return to pending review;

approved themes only are copied into final reports;

report citation snapshots remain available after live data changes;

review events are persisted;

export services read snapshot relations.

7. Payload inspection

Network request bodies were reviewed for:

correct IDs;

trimmed text fields;

citation assignments;

content type;

API route compatibility;

response error handling.

Human review policy

AI-generated code was accepted only after checking that it:

matched the existing project architecture;

did not change backend behavior unintentionally;

did not invent routes or features;

did not weaken validation;

did not replace deterministic logic with AI;

did not bypass human review;

did not introduce inaccessible nested controls;

did not claim unperformed verification.

The final responsibility for implementation, review decisions, and deployment remained with the developer.

Current limitations of agent-assisted work

Repository context

An agent without direct repository access can only reason from pasted snippets. It cannot reliably know:

exact paths;

installed package versions;

local shadcn API variants;

Prisma schema details;

environment variable names;

route-group layout structure;

hidden build failures.

Repository-aware agents should inspect files and run commands before making final claims.

Library version drift

Next.js, Prisma, Tailwind, shadcn/ui, Vitest, and the AI SDK change frequently. Suggestions must be verified against the installed versions.

UI verification

Text-based agents cannot fully verify:

visual spacing;

dark-mode contrast;

overflow at every breakpoint;

print pagination;

real browser focus behavior.

Browser-based manual review remains necessary.

Model output variability

Different AI models may produce different code quality from the same prompt. Generated code should be treated as a draft until tested.

Recommended reproducible agent workflow

Give the agent repository access.

Ask it to inspect relevant files before editing.

Require a concise implementation plan.

Restrict changes to the requested scope.

Require reuse of existing design tokens and services.

Run typecheck after structural changes.

Run focused tests after backend changes.

Run lint.

Run the production build.

Review the diff manually.

Test the main application flow in a browser.

Reject unsupported claims or invented behavior.

Disclosure summary

AI assistants contributed to planning, debugging, UI implementation, and documentation.

They did not independently approve the final behavior, product conclusions, or deployment. Generated output was reviewed through TypeScript, linting, integration tests, production builds, payload inspection, persisted-state checks, and manual application testing.
