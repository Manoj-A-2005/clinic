import type { Metadata } from "next";
import { Clock, MessageCircle, PhoneCall, ShieldCheck } from "lucide-react";
import { getDepartments, getDoctors, getSiteSettings } from "@/lib/db";
import { buildPageMetadata, getWhatsAppUrl } from "@/lib/seo";
import { AppointmentForm } from "@/components/AppointmentForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  return buildPageMetadata(settings, {
    title: "Book Doctor Appointment Online",
    description: `Schedule an appointment with specialists at ${settings.clinic_name}. Fast confirmation, minimal wait times, and confidential patient care.`,
    path: "/appointment",
  });
}

export default async function AppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ departmentId?: string; doctorId?: string }>;
}) {
  const params = await searchParams;
  const initialDepartmentId = params.departmentId
    ? Number(params.departmentId)
    : undefined;
  const initialDoctorId = params.doctorId ? Number(params.doctorId) : undefined;

  const settings = getSiteSettings();
  const departments = getDepartments(true);
  const doctors = getDoctors(true);

  return (
    <div className="bg-medical-gradient min-h-screen py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800">
            Online Scheduling
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Book Your Medical Appointment
          </h1>
          <p className="text-slate-600">
            Select your department, preferred doctor, and date. Our care coordinator will confirm your visit promptly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <AppointmentForm
              departments={departments}
              doctors={doctors}
              settings={settings}
              initialDepartmentId={initialDepartmentId}
              initialDoctorId={initialDoctorId}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl bg-white border border-slate-200/80 shadow-soft p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-mint-100 text-mint-700 flex items-center justify-center">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">Clinic Timings</h2>
                  <p className="text-xs text-slate-500">Outpatient & Diagnostics</p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-700 border-t border-slate-100 pt-4">
                <p>{settings.working_hours_weekdays}</p>
                <p>{settings.working_hours_saturday}</p>
                <p className="text-mint-700 font-medium">
                  {settings.working_hours_sunday}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-rose-50 border border-rose-200 p-6 space-y-3">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                <PhoneCall className="h-4 w-4" />
                Emergency Medical Attention?
              </div>
              <p className="text-xs text-rose-900/80 leading-relaxed">
                For chest pain, severe trauma, or urgent symptoms, please call our 24/7 emergency desk directly instead of waiting for an online slot.
              </p>
              <a
                href={`tel:${settings.emergency_phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center justify-center w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 text-sm transition-colors"
              >
                Call Emergency: {settings.emergency_phone}
              </a>
            </div>

            <div className="rounded-3xl bg-brand-900 text-white p-6 space-y-4">
              <div className="flex items-center gap-2 text-mint-300 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4" />
                Patient Privacy Protected
              </div>
              <p className="text-sm text-brand-100 leading-relaxed">
                Your medical details are never shared publicly and are accessible only to authorized clinic staff.
              </p>
              <a
                href={getWhatsAppUrl(
                  settings.whatsapp_number,
                  `Hello ${settings.clinic_name}, I need help booking an appointment.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-mint-600 hover:bg-mint-500 text-white font-semibold py-2.5 text-sm transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Need Help? Chat on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

