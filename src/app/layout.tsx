import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { getDepartments, getSiteSettings } from "@/lib/db";
import { buildMedicalClinicJsonLd, buildPageMetadata } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { getPageTextFn } from "@/lib/page-text-server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  return buildPageMetadata(settings);
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  const departments = getDepartments(true);
  const jsonLd = buildMedicalClinicJsonLd(settings);
  const gaId = settings.google_analytics_id?.trim();
  const tx = getPageTextFn(settings);
  // Escape "<" so admin-entered text can never close the <script> tag early.
  const jsonLdHtml = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <html lang="en">
      <body className="font-sans min-h-screen flex flex-col bg-white text-slate-800">
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', ${JSON.stringify(gaId).replace(/</g, "\\u003c")});
              `}
            </Script>
          </>
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml }}
        />

        <Navbar settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} departments={departments} footerDescription={tx("footer.description")} />
        <FloatingWhatsApp
          whatsappNumber={settings.whatsapp_number}
          clinicName={settings.clinic_name}
        />
      </body>
    </html>
  );
}

