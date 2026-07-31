import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import "./globals.css";

import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "InsightForge",
    template: "%s • InsightForge",
  },

  description:
    "AI-powered product feedback synthesis with deterministic analytics and human review.",

  applicationName: "InsightForge",

  icons: {
    icon: "/brand/favicon.ico",
  },

  keywords: [
    "AI",
    "Feedback Analysis",
    "Theme Detection",
    "Customer Feedback",
    "LLM",
    "Analytics",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground">
        {children}

        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
