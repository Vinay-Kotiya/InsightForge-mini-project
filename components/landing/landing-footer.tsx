import Link from "next/link";

import Image from "next/image";

const productLinks = [
  { label: "Product", href: "#product" },
  { label: "Workflow", href: "#workflow" },
  { label: "Features", href: "#features" },
  { label: "Trust", href: "#trust" },
  { label: "FAQ", href: "#faq" },
];

const workspaceLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Datasets", href: "/datasets" },
  { label: "Upload feedback", href: "/datasets/new" },
  { label: "Reports", href: "/reports" },
];

export function LandingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/15">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_0.8fr_0.8fr] lg:px-8 lg:py-16">
        <div className="max-w-md">
          <Link
            href="/"
            className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src="/brand/logo.png"
              alt="InsightForge"
              width={100}
              height={70}
              priority
              className="size-14 w-auto"
            />
            {/* <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BrainCircuit className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold">InsightForge</span>
              <span className="text-xs text-muted-foreground">
                Product Feedback Intelligence
              </span>
            </span> */}
          </Link>

          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            AI-assisted product-feedback synthesis with deterministic analytics,
            verified citations, explicit human review, and immutable reports.
          </p>
        </div>

        <FooterLinkGroup title="Product" links={productLinks} />
        <FooterLinkGroup title="Workspace" links={workspaceLinks} />
      </div>

      <div className="border-t">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {currentYear} InsightForge.</p>
          <p>
            Built by{" "}
            <Link
              href={"https://vinaykotiyaportfolio.vercel.app"}
              target="_blank"
              className="hover:text-primary transition duration-100"
            >
              Vinay Kotiya
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

type FooterLinkGroupProps = {
  title: string;
  links: Array<{
    label: string;
    href: string;
  }>;
};

function FooterLinkGroup({ title, links }: FooterLinkGroupProps) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-4 space-y-3">
        {links.map((link) => (
          <li key={`${title}-${link.label}`}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
