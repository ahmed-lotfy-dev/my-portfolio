import projectsData from "@/src/data/projects.json";
import caseStudiesData from "@/src/data/case-studies.json";
import { getBlogPostsBySlugs } from "@/src/lib/blog";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ExternalLink, Download } from "lucide-react";
import { IoLogoGithub } from "react-icons/io5";
import { Button } from "@/src/components/ui/button";
import StructuredData from "@/src/components/seo/StructuredData";
import { BreadcrumbSchema } from "@/src/components/seo/BreadcrumbSchema";
import { ImageCarousel } from "@/src/components/ui/ImageCarousel";
import { BackButton } from "@/src/components/ui/BackButton";
import { shouldShowApk } from "@/src/lib/utils/projectUtils";

type CaseStudyData = {
  problem: { en: string; ar: string };
  role: { en: string; ar: string };
  architecture: { en: string; ar: string };
  decisions: { en: string; ar: string };
  results: { en: string; ar: string };
  screenshots: { en: string; ar: string };
  [key: string]: { en: string; ar: string };
};

type CaseStudiesMap = Record<string, CaseStudyData>;

function isNonEmptyUrl(url: string | null | undefined): url is string {
  return typeof url === "string" && url.trim().length > 0;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const project = projectsData.find((p) => p.slug === slug && p.published !== false);
  if (!project) return { title: "Project Not Found" };

  const title = locale === "ar" ? project.title_ar : project.title_en;
  const description = locale === "ar" ? project.desc_ar : project.desc_en;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://alotfy.site/${locale}/projects/${slug}`,
      siteName: "Ahmed Lotfy Portfolio",
      images: [{ url: project.cover_image || "", width: 1200, height: 630, alt: title }],
      locale: locale === "ar" ? "ar_EG" : "en_US",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [project.cover_image || ""],
      creator: "@ahmedlotfy_dev",
    },
    alternates: {
      canonical: `https://alotfy.site/${locale}/projects/${slug}`,
      languages: {
        en: `https://alotfy.site/en/projects/${slug}`,
        ar: `https://alotfy.site/ar/projects/${slug}`,
        "x-default": `https://alotfy.site/en/projects/${slug}`,
      },
    },
  };
}

export default async function ProjectDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = await getTranslations("projects");
  const project = projectsData.find((p) => p.slug === slug && p.published !== false);

  if (!project) return notFound();

  const title = locale === "ar" ? project.title_ar : project.title_en;
  const desc = locale === "ar" ? project.desc_ar : project.desc_en;
  const caseStudy = (caseStudiesData as CaseStudiesMap)[slug] || null;

  // Get related blog posts based on project tech stack
  const techToPosts: Record<string, string[]> = {
    "Next.js": ["frontend-build-tools-hitting-a-wall", "react-server-components-vs-qwik-real-world-truth", "tanstack-experimental-react-clone-explained", "cvss-10-0-is-not-a-coincidence-from-next-js-to-n8n"],
    "React": ["react-server-components-vs-qwik-real-world-truth", "tanstack-experimental-react-clone-explained", "frontend-build-tools-hitting-a-wall"],
    "TypeScript": ["react-server-components-vs-qwik-real-world-truth", "tanstack-experimental-react-clone-explained", "production-ready-ai-agents-lessons-refactoring-monolith"],
    "PostgreSQL": ["master-postgresql-self-hosting-guide-dokploy-vps", "connecting-to-postgresql-running-inside-docker"],
    "Docker": ["master-postgresql-self-hosting-guide-dokploy-vps", "connecting-to-postgresql-running-inside-docker", "the-no-open-ports-manual-cloudflare-tunnels-for-backend-devs", "cloudflared-tunnel-full-guide"],
    "Cloudflare": ["the-no-open-ports-manual-cloudflare-tunnels-for-backend-devs", "cloudflared-tunnel-full-guide"],
    "Drizzle": ["master-postgresql-self-hosting-guide-dokploy-vps", "connecting-to-postgresql-running-inside-docker"],
    "Redis": ["react-server-components-vs-qwik-real-world-truth"],
    "Bun": ["react-server-components-vs-qwik-real-world-truth", "gemini-cli-subagents-multi-agent-workflows"],
    "Tailwind": ["frontend-build-tools-hitting-a-wall", "react-server-components-vs-qwik-real-world-truth"],
    "n8n": ["cvss-10-0-is-not-a-coincidence-from-next-js-to-n8n", "ai-agent-auditing-cut-incident-response-90-percent"],
    "Laravel": ["definitive-guide-image-privacy-orientation-laravel", "the-definitive-guide-to-image-privacy-orientation-in-laravel"],
    "Mobile": ["ui-ux-pro-max-skill-linux-setup-guide"],
    "AI": ["ai-agent-auditing-cut-incident-response-90-percent", "gemini-cli-subagents-multi-agent-workflows", "production-ready-ai-agents-lessons-refactoring-monolith", "what-is-mcp-server-no-dumb-questions"],
    "MCP": ["what-is-mcp-server-no-dumb-questions", "gemini-cli-subagents-multi-agent-workflows"],
  };
  const relatedPostSlugs: string[] = [];
  for (const cat of (project.categories || [])) {
    if (techToPosts[cat]) {
      for (const s of techToPosts[cat]) {
        if (!relatedPostSlugs.includes(s)) relatedPostSlugs.push(s);
      }
    }
  }
  const relatedPosts = getBlogPostsBySlugs(relatedPostSlugs.slice(0, 4), locale);

  const caseStudySections = [
    { key: "problem", label: { en: "Problem", ar: "المشكلة" } },
    { key: "role", label: { en: "My Role", ar: "دوري" } },
    { key: "architecture", label: { en: "Architecture & Stack", ar: "البنية التقنية والتقنيات" } },
    { key: "decisions", label: { en: "Key Decisions", ar: "القرارات الرئيسية" } },
    { key: "results", label: { en: "Results", ar: "النتائج" } },
    { key: "screenshots", label: { en: "Screenshots", ar: "لقطات الشاشة" } },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary/20">
    <article className="min-h-screen pb-20">
      <StructuredData
        type="CreativeWork"
        data={{
          title,
          description: desc,
          image: project.cover_image || "",
          url: `https://alotfy.site/${locale}/projects/${slug}`,
          authorName: "Ahmed Lotfy",
          authorUrl: "https://alotfy.site",
          keywords: project.categories?.join(", ") || "",
          categories: project.categories || [],
          language: locale === "ar" ? "ar" : "en",
        }}
      />

      <BreadcrumbSchema
        items={[
          { label: "Home", url: `/${locale}` },
          { label: "Projects", url: `/${locale}/projects` },
          { label: title, url: `/${locale}/projects/${slug}` },
        ]}
      />

      <div className="container mx-auto px-4 md:px-6 pt-24 md:pt-32">
        <BackButton
          href={`/${locale}/projects`}
          label={locale === "ar" ? "رجوع للمشاريع" : "Back to Projects"}
          locale={locale}
        />
      </div>

      {project.cover_image && (
        <figure className="mb-12 md:mb-16 container mx-auto px-4 md:px-6">
          <div className="max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.cover_image}
              alt={title}
              className={`w-full ${
                project.cover_image?.toLowerCase().endsWith(".gif")
                  ? "h-[35vh] md:h-[50vh] max-h-[320px] md:max-h-[500px] object-contain p-4 md:p-6 bg-card"
                  : shouldShowApk(project.categories)
                  ? "h-[50vh] max-h-[400px] object-contain p-6 bg-card"
                  : "h-auto object-cover"
              }`}
            />
          </div>
        </figure>
      )}

      <div className="max-w-4xl mx-auto space-y-8 md:space-y-12 mb-20 text-start md:text-center px-4">
        <header className="space-y-6">
          <div className="flex flex-wrap gap-3 md:justify-center mb-6">
            {project.categories?.map((cat, i) => (
              <span key={i} className="px-4 py-1.5 bg-secondary/30 backdrop-blur-md border border-white/10 rounded-full text-sm font-medium text-foreground capitalize shadow-sm">
                {cat}
              </span>
            ))}
          </div>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight bg-clip-text text-transparent bg-linear-to-b from-foreground to-foreground/70">
            {title}
          </h1>
        </header>

        <p className="text-md md:text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
          {desc}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center pt-4 flex-wrap">
          {project.live_link && (
            <Button asChild size="lg" className="rounded-full text-md h-12 px-8 shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-1">
              <a href={project.live_link} target="_blank">
                <ExternalLink className="w-5 h-5 me-2.5" /> {t("visit_live_site")}
              </a>
            </Button>
          )}
          {project.repo_link && (
            <Button asChild variant="outline" size="lg" className="rounded-full text-md h-12 px-8 backdrop-blur-sm border-white/10 hover:bg-secondary/10 transition-all hover:-translate-y-1">
              <a href={project.repo_link} target="_blank">
                <IoLogoGithub className="w-5 h-5 me-2.5" /> {t("view_code")}
              </a>
            </Button>
          )}
        </div>
      </div>

      {/* Case Study Template Sections */}
      <section className="max-w-4xl mx-auto space-y-16 md:space-y-20 px-4 pb-16">
        {caseStudySections.map((section) => {
          const content = caseStudy?.[section.key]?.[locale === "ar" ? "ar" : "en"];
          const label = section.label[locale === "ar" ? "ar" : "en"];
          return (
            <div key={section.key} className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground border-b border-border/30 pb-2">
                {label}
              </h2>
              {content ? (
                <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
                  {content.split('\n').map((paragraph: string, i: number) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic">
                  {/* TODO(Ahmed): {section.key} for {slug} */}
                </p>
              )}
            </div>
          );
        })}
      </section>

      {/* SelfTracker screenshots placeholder */}
      {slug === "self-tracker" && (
        <>
          <section className="max-w-4xl mx-auto px-4 pb-16">
            <h2 className="text-2xl font-bold text-foreground border-b border-border/30 pb-2 mb-6">
              {locale === "ar" ? "لقطات الشاشة وفيديو العرض" : "Screenshots & Demo Video"}
            </h2>
            <div className="rounded-2xl border border-border/30 bg-card/20 p-8 text-center">
              <p className="text-muted-foreground italic mb-4">
                {locale === "ar" ? "لقطات الشاشة وفيديو العرض قريبًا" : "Screenshots & demo video coming soon"}
              </p>
              <p className="text-xs text-muted-foreground">
                {/* TODO(Ahmed): add SelfTracker screenshots or demo video */}
              </p>
            </div>
          </section>

          {/* APK Download - below media section */}
          {project.live_link && (
            <div className="mt-8 flex justify-center">
              <Button asChild variant="secondary" size="lg" className="rounded-full text-md h-12 px-8 border-border/30 hover:bg-secondary/10 transition-all">
                <a href={project.live_link} target="_blank">
                  <Download className="w-5 h-5 me-2.5" /> {t("apk")}
                </a>
              </Button>
            </div>
          )}
        </>
      )}

      <footer className="mt-32 pt-12 border-t border-border/20 text-center pb-8">
        <Link href={`/${locale}/projects`} className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium tracking-widest uppercase hover:underline underline-offset-4">
          {locale === "ar" ? "شوف كل المشاريع" : "View All Projects"}
        </Link>
      </footer>

      {relatedPosts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-border/20 max-w-4xl mx-auto px-4">
          <h2 className="text-xl font-bold text-center mb-8">
            {locale === "ar" ? "مقالات ذات صلة" : "Related Articles"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
            {relatedPosts.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col p-4 rounded-xl border border-border/50 bg-card/30 hover:border-primary/30 transition-all"
              >
                <h3 className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  <Link href={`/${locale}/blogs/${post.slug}`}>
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                  {post.excerpt.slice(0, 80)}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
    </main>
  );
}
