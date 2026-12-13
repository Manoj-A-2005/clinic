import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { GoogleMapSection } from "@/components/GoogleMapSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  return buildPageMetadata(settings, {
    title: "Contact & Location Map",
    description: `Find ${settings.clinic_name} address, Google Maps directions, emergency helpline, WhatsApp contact, and working hours.`,
    path: "/contact",
  });
}

export default function ContactPage() {
  const settings = getSiteSettings();

  return (
    <div className="bg-white">
      <section className="bg-medical-gradient border-b border-slate-100 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800">
              Location & Contact
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
              Get in Touch or Visit Our Hospital
            </h1>
            <p className="text-base sm:text-lg text-slate-600">
              Reach our reception desk, message us on WhatsApp, or get step-by-step Google Maps directions to our clinic.
            </p>
          </div>
          <Link
            href="/appointment"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3.5 text-sm shadow-sm shrink-0 transition-colors"
          >
            <CalendarCheck className="h-4 w-4" />
            Book an Appointment
          </Link>
        </div>
      </section>

      <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GoogleMapSection settings={settings} />
      </section>
    </div>
  );
}

