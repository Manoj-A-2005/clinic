import { getPageTextFn } from "@/lib/page-text-server";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, CheckCircle2 } from "lucide-react";
import { getDepartments, getSiteSettings } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { MedicalIcon } from "@/components/MedicalIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  const tx = getPageTextFn(settings);
  return buildPageMetadata(settings, {
    title: tx("services.title"),
    description: `Explore specialized medical departments and diagnostic services at ${settings.clinic_name}.`,
    path: "/services",
  });
}

export default function ServicesPage() {
  const settings = getSiteSettings();
  const tx = getPageTextFn(settings);
  const departments = getDepartments(true);

  return (
    <div className="bg-white">
      <section className="bg-medical-gradient border-b border-slate-100 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-mint-100 text-mint-800">
              {tx("services.eyebrow")}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
              {tx("services.heading")}
            </h1>
            <p className="text-base sm:text-lg text-slate-600">
              {tx("services.intro")}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {departments.map((dept) => (
            <article
              key={dept.id}
              className="rounded-3xl bg-white border border-slate-200/80 shadow-soft p-7 sm:p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                    <MedicalIcon name={dept.icon} className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{dept.name}</h2>
                    <p className="text-xs font-semibold text-mint-700 uppercase tracking-wide">
                      {tx("services.card_label")}
                    </p>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {dept.description}
                </p>
                {dept.features.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                      {tx("services.features_label")}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {dept.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href={`/appointment?departmentId=${dept.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2.5 text-sm transition-colors"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book {dept.name}
                </Link>
                <Link
                  href="/doctors"
                  className="text-sm font-semibold text-slate-600 hover:text-brand-700"
                >
                  Meet Specialists →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

