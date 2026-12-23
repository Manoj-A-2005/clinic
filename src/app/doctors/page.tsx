import { getPageTextFn } from "@/lib/page-text-server";
import { DoctorPhoto } from "@/components/DoctorPhoto";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Clock, GraduationCap } from "lucide-react";
import { getDepartments, getDoctors, getSiteSettings } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  const tx = getPageTextFn(settings);
  return buildPageMetadata(settings, {
    title: tx("doctors.title"),
    description: `Meet our experienced physicians and specialists at ${settings.clinic_name} and book your consultation online.`,
    path: "/doctors",
  });
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ departmentId?: string }>;
}) {
  const params = await searchParams;
  const selectedDeptId = params.departmentId ? Number(params.departmentId) : undefined;
  const settings = getSiteSettings();
  const tx = getPageTextFn(settings);
  const departments = getDepartments(true);
  const doctors = getDoctors(true, selectedDeptId);

  return (
    <div className="bg-white">
      <section className="bg-medical-gradient border-b border-slate-100 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800">
              Medical Team
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
              {tx("doctors.heading")}
            </h1>
            <p className="text-base sm:text-lg text-slate-600">
              {tx("doctors.intro")}
            </p>
          </div>

          {/* Department Filter Pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href="/doctors"
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                !selectedDeptId
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-brand-300"
              }`}
            >
              All Departments
            </Link>
            {departments.map((dept) => (
              <Link
                key={dept.id}
                href={`/doctors?departmentId=${dept.id}`}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  selectedDeptId === dept.id
                    ? "bg-brand-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-brand-300"
                }`}
              >
                {dept.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {doctors.length === 0 ? (
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-10 text-center space-y-3">
            <p className="text-lg font-semibold text-slate-800">
              {tx("doctors.empty")}
            </p>
            <Link
              href="/doctors"
              className="inline-flex items-center text-sm font-semibold text-brand-600 hover:underline"
            >
              View all specialists
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {doctors.map((doc) => (
              <article
                key={doc.id}
                className="rounded-3xl bg-white border border-slate-200/80 shadow-soft overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-brand-50 overflow-hidden relative">
                    <DoctorPhoto
                      src={doc.photo_url}
                      name={doc.name}
                      alt={doc.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg text-xs font-bold bg-white/95 text-brand-800 shadow-sm">
                      {doc.experience_years}+ Years Experience
                    </span>
                  </div>
                  <div className="p-6 space-y-3">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-mint-50 text-mint-700">
                      {doc.department_name}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900">{doc.name}</h2>
                    <p className="text-sm font-semibold text-brand-700">
                      {doc.specialty}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <GraduationCap className="h-4 w-4 text-brand-500 shrink-0" />
                      <span>{doc.qualification}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed pt-1">
                      {doc.bio}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Clock className="h-4 w-4 text-mint-600 shrink-0" />
                    <span>
                      {doc.consultation_days} • {doc.consultation_hours}
                    </span>
                  </div>
                  <Link
                    href={`/appointment?doctorId=${doc.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-3 text-sm transition-colors"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Book with {doc.name.split(",")[0]}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

