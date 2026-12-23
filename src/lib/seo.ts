import type { Metadata } from "next";
import type { SiteSettings } from "./types";

export function getSiteBaseUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export function getGoogleMapsEmbedUrl(settings: SiteSettings): string {
  if (settings.maps_embed_url && settings.maps_embed_url.trim().startsWith("http")) {
    return settings.maps_embed_url.trim();
  }
  const query = settings.maps_query || `${settings.address_line}, ${settings.city_state_zip}`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export function getGoogleMapsDirectionsUrl(settings: SiteSettings): string {
  const destination =
    settings.maps_query || `${settings.address_line}, ${settings.city_state_zip}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export function getWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const textParam = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${textParam}`;
}

export function buildPageMetadata(
  settings: SiteSettings,
  options?: {
    title?: string;
    description?: string;
    path?: string;
  }
): Metadata {
  const baseUrl = getSiteBaseUrl();
  const title = options?.title
    ? `${options.title} | ${settings.clinic_name}`
    : settings.seo_title || settings.clinic_name;
  const description = options?.description || settings.seo_description;
  const url = `${baseUrl}${options?.path || ""}`;
  const keywords = settings.seo_keywords
    ? settings.seo_keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : undefined;

  return {
    title,
    description,
    keywords,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: settings.clinic_name,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: settings.hero_image || "/images/hero-clinic.jpg",
          width: 1200,
          height: 630,
          alt: settings.clinic_name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    verification: settings.google_search_console_id
      ? { google: settings.google_search_console_id }
      : undefined,
  };
}

/**
 * Converts admin-entered hours such as "Mon – Fri: 7:30 AM – 11:00 PM" into schema.org
 * OpeningHoursSpecification entries. Lines that cannot be parsed are skipped.
 */
function buildOpeningHoursSpecification(lines: string[]) {
  const dayCodes: Array<[RegExp, string[]]> = [
    [/mon\s*[-–]\s*fri/i, ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]],
    [/mon\s*[-–]\s*sat/i, ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]],
    [/sun/i, ["Sunday"]],
    [/sat/i, ["Saturday"]],
    [/daily|every day|7 days/i, ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]],
  ];
  const to24 = (h: string, m: string, ap: string) => {
    let hour = Number(h) % 12;
    if (ap.toUpperCase() === "PM") hour += 12;
    return `${String(hour).padStart(2, "0")}:${m}`;
  };
  const out: Array<Record<string, unknown>> = [];
  for (const line of lines) {
    const times = [...line.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)];
    if (times.length < 2) continue;
    const days = dayCodes.find(([re]) => re.test(line))?.[1];
    if (!days) continue;
    out.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days,
      opens: to24(times[0][1], times[0][2], times[0][3]),
      closes: to24(times[1][1], times[1][2], times[1][3]),
    });
  }
  return out;
}

export function buildMedicalClinicJsonLd(settings: SiteSettings) {
  const sameAs = [
    settings.facebook_url,
    settings.instagram_url,
    settings.linkedin_url,
    settings.twitter_url,
  ].filter((url) => url && url.startsWith("http"));

  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: settings.clinic_name,
    description: settings.seo_description,
    url: getSiteBaseUrl(),
    telephone: settings.phone,
    email: settings.email,
    image: `${getSiteBaseUrl()}${settings.hero_image || "/images/hero-clinic.jpg"}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address_line,
      addressLocality: settings.city_state_zip,
    },
    logo: `${getSiteBaseUrl()}/images/rdc-logo.png`,
    openingHoursSpecification: buildOpeningHoursSpecification([
      settings.working_hours_weekdays,
      settings.working_hours_saturday,
      settings.working_hours_sunday,
    ]),
    sameAs,
  };
}

