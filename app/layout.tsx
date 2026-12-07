import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://noaligpitan-26.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Noa Ligpitan — Software Engineer & Automation Architect",
  description:
    "Portfolio of Noa Ligpitan, a full-stack developer and business automation architect specializing in AI workflows, n8n automation, and custom operational software.",
  keywords: [
    "Noa Ligpitan",
    "Full-Stack Developer",
    "Business Automation Architect",
    "Next.js",
    "TypeScript",
    "n8n Automation",
    "AI Workflows",
    "Custom Software",
  ],
  authors: [{ name: "Noa Ligpitan", url: "https://github.com/Noah202226" }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Noa Ligpitan",
    title: "Noa Ligpitan — Software Engineer & Automation Architect",
    description:
      "Full-stack developer & business automation architect building custom operational software, multi-branch SaaS systems, and AI/n8n workflows.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Noa Ligpitan — Software Engineer & Automation Architect",
    description:
      "Full-stack developer & business automation architect building custom operational software, multi-branch SaaS systems, and AI/n8n workflows.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col font-sans bg-[#090d16] text-slate-100 selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
