import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, HeartHandshake } from "lucide-react";
import { getSiteSettings } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { MedicalIcon } from "@/components/MedicalIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  return buildPageMetadata(settings, {
    title: "About Our Clinic & Hospital",
    description: settings.about_description,
    path: "/about",
  });
}

export default function AboutPage() {
  const settings = getSiteSettings();

  return (
    <div className="bg-white">
      <section className="bg-medical-gradient border-b border-slate-100 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800">
              {settings.about_subtitle}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
              {settings.about_title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {settings.about_description}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src={settings.about_image || "/images/about-facility.jpg"}
              alt={`${settings.clinic_name} clinical facility`}
              className="rounded-3xl w-full h-[380px] object-cover shadow-soft border border-slate-100"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-mint-700 font-semibold text-sm">
              <HeartHandshake className="h-5 w-5" />
              Our Clinical Philosophy
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Patient Safety, Transparency & Modern Diagnostics
            </h2>
            <p className="text-slate-600 leading-relaxed">{settings.about_mission}</p>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0" />
                Strict clinical hygiene, infection control, and sterile procedure suites
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0" />
                Digital patient records and streamlined online appointment scheduling
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0" />
                Coordinated referrals between family physicians, specialists, and diagnostics
              </li>
            </ul>
            <Link
              href="/appointment"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 text-sm transition-colors"
            >
              <CalendarCheck className="h-4 w-4" />
              Book an Appointment
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8 text-center">
            Why Families Trust {settings.logo_text}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.why_choose_us.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-card space-y-3"
              >
                <div className="h-11 w-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <MedicalIcon name={item.icon} className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

