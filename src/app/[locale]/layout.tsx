import dynamic from "next/dynamic";
import { ErrorBoundary } from "@/src/components/shared/ErrorBoundary";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/src/i18n/routing";

import "../globals.css";

import { Nav } from "@/src/components/features/homepage/Nav";
import type { Metadata, Viewport } from "next";
import { getMessages, setRequestLocale } from "next-intl/server";

import { geistSans, geistMono, tajawal } from "@/src/components/ui/fonts";
 const Footer = dynamic(() => import("@/src/components/features/homepage/Footer"), {
   ssr: true,
 });
 import { PersonSchema } from "@/src/components/seo/PersonSchema";
 import { OrganizationSchema } from "@/src/components/seo/OrganizationSchema";
 import PostHogClient from "@/src/components/shared/PostHogClient";
 import { LazyMotion, m, domMax } from "motion/react";
 import { Toaster } from "@/src/components/ui/sonner";
 import { WebMcpProvider } from "@/src/components/agent/WebMcpProvider";
import { FeatureFlagsProvider } from "@/src/providers/feature-flags";
import { MaintenanceGate } from "@/src/components/shared/MaintenanceGate";

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#000000",
};

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  metadataBase: new URL("https://alotfy.site"),
  title: {
    default: "Ahmed Lotfy — Full-Stack Developer (React, Next.js, Node.js)",
    template: "%s",
  },
  description:
    "Portfolio of Ahmed Lotfy, a Full-Stack Developer with 2+ years of experience building production web and mobile applications with React, Next.js, Node.js, and TypeScript. Open to full-time remote roles.",
  keywords: [
    "Ahmed Lotfy",
    "Full-Stack Developer",
    "Software Engineer",
    "Portfolio",
    "Web Development",
    "React",
    "Next.js",
    "Node.js",
    "TypeScript",
    "أحمد لطفي",
    "مطور ويب",
    "مهندس برمجيات",
    "تطوير الويب",
  ],
  authors: [{ name: "Ahmed Lotfy", url: "https://alotfy.site" }],
  openGraph: {
    type: "website",
    url: "https://alotfy.site",
    title: "Ahmed Lotfy — Full-Stack Developer (React, Next.js, Node.js)",
    description:
      "Portfolio of Ahmed Lotfy, a Full-Stack Developer with 2+ years of experience building production web and mobile applications with React, Next.js, Node.js, and TypeScript.",
    siteName: "Ahmed Lotfy Portfolio",
    images: [
      {
        url: "https://alotfy.site/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ahmed Lotfy — Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmed Lotfy — Full-Stack Developer (React, Next.js, Node.js)",
    description:
      "Portfolio of Ahmed Lotfy, a Full-Stack Developer with 2+ years of experience building production web and mobile applications with React, Next.js, Node.js, and TypeScript.",
    images: ["https://alotfy.site/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale); // Enable SSG for next-intl
  const isArabic = locale === "ar";
  const posthogApiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY || process.env.POSTHOG_PROJECT_API_KEY || "";
  const posthogIngestHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || process.env.POSTHOG_INGEST_HOST || "/ingest";
  const posthogUiHost = process.env.NEXT_PUBLIC_POSTHOG_UI_HOST || process.env.POSTHOG_HOST;
  const isPostHogEnabled = Boolean(posthogApiKey);

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={isArabic ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={`dark scroll-smooth ${geistSans.variable} ${geistMono.variable} ${isArabic ? tajawal.variable : ""}`}
      data-scroll-behavior="smooth"
    >
      <head>
          <base href="https://alotfy.site/" />
          {/* Images served locally from /images-downloaded/ */}
          <link rel="preload" as="image" href="/images/optimized/About-Image.webp" />
          <link rel="alternate" type="application/atom+xml" title="Ahmed Lotfy Blog & Portfolio (Atom Feed)" href="/feed.xml" />
          <link rel="search" type="application/opensearchdescription+xml" title="Ahmed Lotfy Portfolio" href="/opensearch.xml" />
          <PersonSchema />
         <OrganizationSchema />
       </head>
      <body
        className="antialiased font-main"
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <NextIntlClientProvider messages={messages}>
          <FeatureFlagsProvider>
            <WebMcpProvider />
            <LazyMotion features={domMax} strict>
              <ErrorBoundary>
                {isPostHogEnabled ? (
                  <PostHogClient
                    apiKey={posthogApiKey}
                    ingestHost={posthogIngestHost}
                    uiHost={posthogUiHost}
                  >
                    <MaintenanceGate>
                      <div className="relative bg-background overflow-x-hidden min-h-dvh pb-20 md:pb-0">
                        <Nav />
                        {children}
                        <Footer />
                      </div>
                    </MaintenanceGate>
                  </PostHogClient>
                ) : (
                  <MaintenanceGate>
                    <div className="relative bg-background overflow-x-hidden min-h-dvh pb-20 md:pb-0">
                      <Nav />
                      {children}
                      <Footer />
                    </div>
                  </MaintenanceGate>
                )}
              </ErrorBoundary>
            </LazyMotion>
            <Toaster richColors closeButton position="top-center" />
          </FeatureFlagsProvider>
        </NextIntlClientProvider>
        </body>
    </html>
  );
}
// Cache buster
