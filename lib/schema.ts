import { founders, site, type ServiceItem } from "@/lib/config";
import type { PublicJobRole } from "@/lib/jobs";
import type { BlogPost } from "@/lib/blog";
import type { IndustryDetail } from "@/lib/industries";
import { absoluteUrl, getSiteUrl, ogImageUrl } from "@/lib/seo";

export function buildOrganizationSchema() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    legalName: site.legalName,
    url: siteUrl,
    logo: absoluteUrl("/logo.png"),
    description:
      "Dense AI delivers scalable human data annotation, RLHF, and LLM evaluation for AI teams, plus verified remote AI rater opportunities.",
    email: site.email,
    sameAs: [site.linkedin],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shankargarh, Bara",
      addressLocality: "Prayagraj",
      postalCode: "212108",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        email: site.email,
        contactType: "customer support",
        availableLanguage: ["English", "Hindi"],
      },
      {
        "@type": "ContactPoint",
        email: site.hrEmail,
        contactType: "human resources",
        availableLanguage: ["English", "Hindi"],
      },
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    alternateName: site.legalName,
    url: getSiteUrl(),
    inLanguage: "en",
  };
}

export function buildBreadcrumbSchema(
  items: { label: string; href: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  };
}

export function buildFaqSchema(
  faqs: readonly { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildServiceSchema(service: ServiceItem) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${service.title} Services`,
    serviceType: service.primaryKeyword,
    description: service.description,
    url: absoluteUrl(`/services/${service.slug}`),
    provider: {
      "@type": "Organization",
      name: site.legalName,
      url: getSiteUrl(),
    },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "United States" },
      "Worldwide",
    ],
  };
}

export function buildIndustrySchema(industry: IndustryDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${industry.name} AI Data Annotation & Evaluation`,
    serviceType: industry.primaryKeyword,
    description: industry.metaDescription,
    url: absoluteUrl(`/industries/${industry.slug}`),
    provider: {
      "@type": "Organization",
      name: site.legalName,
      url: getSiteUrl(),
    },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "United States" },
      "Worldwide",
    ],
  };
}

export function buildJobPostingSchema(role: PublicJobRole) {
  const datePosted = new Date(role.created_at || Date.now()).toISOString().slice(0, 10);
  const validThrough = role.deadline
    ? new Date(role.deadline).toISOString().slice(0, 10)
    : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: role.title,
    description: `${role.description} Required skills: ${(role.required_skills || []).join(", ")}. Languages: ${(role.languages || ["English"]).join(", ")}.`,
    datePosted,
    validThrough,
    employmentType: "CONTRACTOR",
    hiringOrganization: {
      "@type": "Organization",
      name: site.legalName,
      sameAs: getSiteUrl(),
      logo: absoluteUrl("/logo.png"),
    },
    jobLocationType: "TELECOMMUTE",
    applicantLocationRequirements: [
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "United States" },
    ],
    ...(role.pay_rate > 0
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "USD",
            value: {
              "@type": "QuantitativeValue",
              value: Number(role.pay_rate),
              unitText: "HOUR",
            },
          },
        }
      : {}),
  };
}

export function buildBlogPostingSchema(post: BlogPost) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: ogImageUrl({ title: post.metaTitle, eyebrow: post.primaryKeyword }),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    author: {
      "@type": "Person",
      name: post.author.name,
      url: post.author.linkedin,
    },
    publisher: {
      "@type": "Organization",
      name: site.legalName,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logo.png"),
      },
    },
  };
}

export function buildAboutPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${site.legalName}`,
    url: absoluteUrl("/about"),
    description:
      "Learn how Dense AI Technology Private Limited builds managed human data annotation, RLHF, and quality workflows for AI teams.",
    mainEntity: {
      "@type": "Organization",
      name: site.legalName,
      url: getSiteUrl(),
      founder: founders.map((f) => ({
        "@type": "Person",
        name: f.name,
        jobTitle: f.role,
        sameAs: f.linkedin,
        worksFor: { "@type": "Organization", name: site.legalName },
      })),
    },
  };
}

export function buildContactPageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${site.name}`,
    url: absoluteUrl("/contact"),
    description:
      "Collaborate with Dense AI as an AI team (Client) or delivery partner (Vendor), or reach HR & freelancer support.",
    mainEntity: {
      "@type": "Organization",
      name: site.legalName,
      email: site.email,
      url: getSiteUrl(),
    },
  };
}

export function buildItemListSchema(
  name: string,
  items: { name: string; path: string; description?: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: absoluteUrl(item.path),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}
