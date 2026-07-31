InsightForge

InsightForge is an AI-assisted product-feedback synthesis platform that converts structured customer feedback into evidence-linked themes, human-reviewed findings, and immutable reports.

The application is designed around a clear responsibility boundary:

deterministic application logic validates and measures feedback;

AI assists with synthesis and historical comparison;

humans make final review decisions;

finalized reports preserve immutable snapshots of approved findings and citations.

Core workflow

Upload a product-feedback CSV.

Validate headers, field values, dates, ratings, and row limits.

Store valid feedback records in PostgreSQL.

Calculate deterministic feedback analytics.

Run AI-assisted theme synthesis.

Verify that every generated citation maps to a stored feedback record.

Review generated themes.

Rename, approve, reject, merge, or split themes.

Preserve review actions in an audit trail.

Create a final report using approved themes only.

Store copied theme and citation snapshots.

Export reports as JSON, CSV, or a print-ready document.

Technology stack

Application

Next.js App Router

React

TypeScript

Tailwind CSS v4

shadcn/ui

Lucide icons

Data and persistence

PostgreSQL

Prisma ORM

@prisma/adapter-pg

AI

Vercel AI SDK

OpenRouter-compatible model provider

Validation and testing

Application-level CSV validation

Deterministic citation verification

Vitest

Integration tests against the application and database

Project architecture

A representative project structure is shown below. Exact filenames may differ slightly as the project evolves.

app/
├── page.tsx
├── layout.tsx
├── globals.css
├── api/
│ ├── datasets/
│ ├── reports/
│ └── themes/
└── (dashboard)/
├── layout.tsx
├── dashboard/
├── datasets/
│ ├── page.tsx
│ ├── new/
│ └── [datasetId]/
└── reports/
├── page.tsx
└── [reportId]/

components/
├── dashboard/
├── datasets/
├── landing/
├── layouts/
├── reports/
├── review/
├── synthesis/
└── ui/

lib/
├── analytics/
├── csv/
├── dashboard/
├── reports/
├── review/
└── synthesis/

services/
├── dashboard.service.ts
├── dataset.service.ts
├── report.service.ts
└── reports-list.service.ts

prisma/
├── schema.prisma
└── migrations/

tests/
└── integration/

Architectural principles

Server-first rendering

Pages and data-loading components remain Server Components by default. Client Components are used only where local interaction is required, such as:

CSV file selection and preview;

theme selection;

rename, merge, and split dialogs;

mobile navigation;

export controls.

Service-layer data access

Database queries are grouped in service modules rather than embedded throughout page components. This keeps data selection explicit and helps prevent accidental use of mutable live records in report exports.

Deterministic logic remains outside AI

The following work is performed by application code rather than delegated to a language model:

CSV validation;

source, user-type, and product-area distributions;

feedback counts;

review progress;

status totals;

citation existence checks;

report eligibility;

snapshot export formatting.

Human-reviewed synthesis

Generated themes are not considered final findings until reviewed. Reviewers can:

rename;

approve;

reject;

merge;

split;

inspect citations.

Immutable report snapshots

Final reports store copied theme and citation values. Export operations read those snapshots rather than querying current live theme content.

This protects report reproducibility after later theme edits.

Setup

Prerequisites

Install the following:

Node.js 20 or newer

npm

PostgreSQL

Git

The project has been developed with a modern Node.js runtime. Use the version defined by the repository's .nvmrc, package.json, or deployment configuration when present.

1. Clone the repository

git clone https://github.com/Vinay-Kotiya/InsightForge-mini-project.git
cd insightforge-mini-project

2. Install dependencies

npm install

3. Configure environment variables

Create a local environment file:

cp .env.example .env

If the repository does not include .env.example, create .env manually using the variables referenced by the application.

Typical configuration includes:

DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

OPENROUTER_API_KEY="your-openrouter-api-key"
AI_MODEL="your-configured-model"

NEXT_PUBLIC_APP_URL="http://localhost:3000"

The exact AI variable names must match the provider configuration used in the project.

For integration tests, create .env.test and point it to an isolated test database:

DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/insightforge_test"

Do not run integration tests against production data.

4. Generate the Prisma client

npx prisma generate

5. Apply database migrations

For local development:

npx prisma migrate dev

For deployment:

npx prisma migrate deploy

6. Start the application

npm run dev

Open:

http://localhost:3000

CSV input format

The upload workflow expects structured product-feedback data.

Required columns:

feedback_text
source
user_type
product_area
date

Optional column:

rating

A representative CSV:

feedback_text,source,user_type,product_area,date,rating
"Search results are difficult to filter","support","customer","search","2026-07-01",3
"The onboarding checklist was helpful","survey","trial user","onboarding","2026-07-02",5

The application validates the selected file before persistence.

Current upload constraints include:

CSV files only;

maximum file size enforced by application configuration;

maximum row count enforced by application configuration;

required headers;

valid date values;

valid optional rating values;

row-level validation feedback.

Available routes

/ Public product landing page
/dashboard Workspace overview
/datasets Dataset library
/datasets/new CSV upload and validation
/datasets/[datasetId] Dataset operations and review
/reports Final report library
/reports/[reportId] Report view and export

Completed scope

Public product experience

modern public landing page;

product explanation;

workflow overview;

feature presentation;

AI-versus-human responsibility model;

trust and evidence section;

FAQ;

responsive navigation;

light and dark theme support.

Dataset ingestion

CSV file selection;

client-side file checks;

parsing and normalization;

row-level validation;

validation summary;

preview before persistence;

server-side upload handling;

dataset naming;

upload limits.

Dataset operations

dataset detail view;

source feedback table;

deterministic metrics;

workflow history;

synthesis execution;

synthesis result review;

review progress;

review event history.

Theme synthesis and review

AI-assisted theme generation;

evidence-linked findings;

citation verification;

theme rename;

theme approval;

theme rejection;

theme merge;

theme split;

archived-theme audit visibility;

human-review progress calculations.

Reporting

report readiness rules;

approved-theme-only report creation;

immutable theme snapshots;

immutable citation snapshots;

report library;

report detail view;

historical comparison display;

JSON export;

CSV export;

print-ready report output.

Dashboard

workspace metrics;

pending review queue;

failed workflow warning;

recent datasets;

recent reports;

modern responsive dashboard UI.

Testing

Integration coverage includes the main report and review behaviors, including:

report export contains stored report snapshots;

CSV export escapes commas and quotation marks;

CSV export includes every citation;

missing report returns 404;

exports do not query mutable live theme content;

review operations persist expected state changes;

merge and split workflows preserve review semantics.

Intentionally excluded scope

The following items are outside the current project scope unless added later.

Authentication and multi-tenancy

The project does not currently present itself as a full multi-tenant production SaaS with:

user registration;

login;

organization membership;

role-based permissions;

workspace isolation;

invitation flows.

Billing

The project does not include:

subscriptions;

metered usage;

invoices;

payment processing;

pricing plans.

Real-time collaboration

The project does not include:

simultaneous editing;

live cursors;

reviewer comments;

in-app notifications;

presence indicators.

Broad ingestion integrations

The completed workflow focuses on structured CSV ingestion. Direct integrations with external feedback sources are intentionally excluded, including:

Zendesk;

Intercom;

Jira;

Slack;

app-store reviews;

survey platforms;

CRM systems.

Automated roadmap prioritization

InsightForge does not automatically:

prioritize roadmap items;

assign business value;

estimate engineering effort;

approve generated findings;

make product strategy decisions.

Advanced document generation

The project supports print-ready reports and structured exports. Native server-generated DOCX or fully branded PDF generation may require an additional document-rendering pipeline.

Production observability

A production deployment may still require:

centralized logs;

tracing;

error monitoring;

alerting;

usage analytics;

performance monitoring.

Tests

Run all tests

npm test

Run integration tests

npm run test:integration

Run a specific test file

npx vitest run tests/integration/report-export.integration.test.ts

Type checking

Use the script defined in package.json, for example:

npm run typecheck

If no dedicated script exists:

npx tsc --noEmit

Linting

npm run lint

Production build

npm run build

Recommended verification sequence

npx prisma generate
npm run typecheck
npm run lint
npm run test:integration
npm run build

Test database guidance

Integration tests should run against an isolated database.

Recommended process:

create a dedicated PostgreSQL test database;

set its URL in .env.test;

apply the current schema;

clear or recreate test data between test suites;

never reuse a production database.

Known limitations

AI output quality depends on the configured model

Theme quality, historical comparison quality, and structured-output reliability vary by model and provider.

The application protects the workflow with schema validation and citation verification, but generated wording may still require human editing.

CSV-only ingestion

The current ingestion workflow expects CSV input and does not automatically ingest feedback from third-party services.

Fixed upload constraints

File-size and record-count limits are application constants. Larger datasets may require:

background processing;

streamed parsing;

batched database writes;

job queues;

progress reporting.

Synchronous synthesis workflow

Long model requests or large datasets may increase request duration. A production-scale version should consider:

durable jobs;

queues;

retries;

idempotency keys;

cancellation;

progress polling.

Report printing depends on the browser

Print-ready output is optimized for browser printing, but exact pagination can vary between browser engines and printer settings.

No user identity in the review trail

Without authentication, review history can preserve the action and timestamp but cannot reliably attribute actions to individual users.

Historical comparison depends on available history

Historical matches are only as useful as the previously stored themes or comparison material available to the synthesis workflow.

UI data previews may be intentionally capped

Large feedback and citation collections may require pagination or virtualization to avoid rendering excessive rows.

Deployment

Recommended platform

The application is suitable for deployment on Vercel with a managed PostgreSQL provider.

Possible PostgreSQL providers include:

Neon;

Supabase;

Railway;

Render;

AWS RDS;

another PostgreSQL-compatible host.

Vercel deployment

1. Push the repository

Push the project to a Git provider supported by Vercel.

2. Import the repository in Vercel

Create a new Vercel project and select the repository.

3. Add environment variables

Configure the production equivalents of all required local variables, including:

DATABASE_URL;

AI provider credentials;

configured model identifier;

public application URL, when used.

Do not expose server-only credentials through variables prefixed with NEXT*PUBLIC*.

4. Configure the build

Typical settings:

Framework preset: Next.js
Install command: npm install
Build command: npm run build
Output directory: managed by Next.js

5. Apply production migrations

Run:

npx prisma migrate deploy

This can be executed:

manually before deployment;

in a controlled CI step;

through a dedicated deployment command.

Avoid using prisma migrate dev in production.

6. Deploy

Deploy the application and verify:

/
/dashboard
/datasets
/datasets/new
/reports

Prisma and serverless considerations

The project uses Prisma with the PostgreSQL adapter. Ensure:

production dependencies include the required Prisma adapter;

the generated client is available during build;

database connection limits are appropriate for serverless execution;

the database provider supports pooling when necessary.

Production verification checklist

[ ] Landing page renders without the dashboard sidebar
[ ] Dashboard routes retain the dashboard layout
[ ] Database migrations are applied
[ ] CSV upload succeeds
[ ] Synthesis provider credentials are available
[ ] Citation verification succeeds
[ ] Review actions persist
[ ] Reports are created from approved themes only
[ ] JSON export downloads successfully
[ ] CSV export downloads successfully
[ ] Report printing is usable
[ ] Dark mode renders correctly
[ ] No server credentials are exposed to the client
[ ] Integration tests pass against the deployment candidate

Security and data handling notes

Treat uploaded feedback as potentially sensitive customer data.

Do not log complete feedback records unnecessarily.

Restrict production database access.

Rotate provider credentials when exposed.

Validate all route input on the server.

Keep AI credentials server-side.

Review retention requirements before storing production customer data.

Add authentication and authorization before exposing the application to multiple external users.

Future improvements

Potential next steps include:

authentication and organizations;

reviewer identity and role-based permissions;

asynchronous synthesis jobs;

direct feedback-source integrations;

paginated and searchable feedback tables;

configurable model selection;

richer historical comparison;

automated report branding;

server-generated PDF documents;

comments and review assignments;

production monitoring and alerting.

Author

Built by Vinay Kotiya.
