"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Globe,
  KeyRound,
  Type,
  MapPin,
  Stethoscope,
  Users,
  XCircle,
} from "lucide-react";
import type {
  AdminUser,
  Appointment,
  AppointmentStatus,
  DashboardAnalytics,
  Department,
  Doctor,
  SiteSettings,
  Testimonial,
} from "@/lib/types";
import { AppointmentsTab } from "./AppointmentsTab";
import { DoctorsDepartmentsTab } from "./DoctorsDepartmentsTab";
import {
  ContactMapsTab,
  WebsiteContentTab,
} from "./SettingsTabs";
import { SiteImagesSeoTab } from "./SiteImagesSeoTab";
import { PageTextTab } from "./PageTextTab";
import { AccountPasswordTab } from "./AccountPasswordTab";

type AdminTabId =
  | "overview"
  | "appointments"
  | "doctors"
  | "content"
  | "contact"
  | "seo"
  | "pagetext"
  | "account";

const TABS: Array<{ id: AdminTabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Dashboard & Analytics", icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", icon: CalendarCheck },
  { id: "doctors", label: "Doctors & Departments", icon: Stethoscope },
  { id: "content", label: "Website Content", icon: FileText },
  { id: "contact", label: "Contact & Maps", icon: MapPin },
  { id: "seo", label: "Images, SEO & Social", icon: Globe },
  { id: "pagetext", label: "Page Text", icon: Type },
  { id: "account", label: "Change Password", icon: KeyRound },
];

export function AdminDashboardClient({ admin }: { admin: AdminUser }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(
    null
  );

  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const [ovRes, apptRes, deptRes, docRes, testRes, setRes] =
        await Promise.all([
          fetch("/api/admin/overview"),
          fetch("/api/admin/appointments"),
          fetch("/api/admin/departments"),
          fetch("/api/admin/doctors"),
          fetch("/api/admin/testimonials"),
          fetch("/api/admin/settings"),
        ]);

      if (ovRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      const [ovData, apptData, deptData, docData, testData, setData] =
        await Promise.all([
          ovRes.json(),
          apptRes.json(),
          deptRes.json(),
          docRes.json(),
          testRes.json(),
          setRes.json(),
        ]);

      setAnalytics(ovData.analytics);
      setAppointments(apptData.appointments || []);
      setDepartments(deptData.departments || []);
      setDoctors(docData.doctors || []);
      setTestimonials(testData.testimonials || []);
      setSettings(setData.settings || null);
    } catch {
      notify("Failed to load dashboard data.", true);
    } finally {
      setLoading(false);
    }
  }, [notify, router]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  async function handleStatusChange(
    id: number,
    status: AppointmentStatus,
    adminNotes?: string
  ) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, admin_notes: adminNotes }),
    });
    if (res.ok) {
      await loadAllData();
      notify(`Appointment updated to ${status}.`);
    } else {
      notify("Failed to update appointment status.", true);
    }
  }

  async function handleDeleteAppointment(id: number) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadAllData();
      notify("Appointment removed.");
    } else {
      notify("Failed to delete appointment.", true);
    }
  }

  async function handleSaveSettings(patch: Partial<SiteSettings>) {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to save settings.", true);
      return;
    }
    setSettings(data.settings);
    notify("Website settings saved and published.");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  if (loading || !analytics || !settings) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600 font-medium">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
          Loading Clinic Admin Dashboard...
        </div>
      </div>
    );
  }

  const maxDeptCount = Math.max(
    1,
    ...analytics.byDepartment.map((d) => d.count)
  );
  const maxTrendCount = Math.max(
    1,
    ...analytics.recentTrend.map((t) => t.count)
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-68 bg-slate-900 text-slate-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-mint-500 flex items-center justify-center text-white font-bold">
              +
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white truncate">
                {settings.logo_text}
              </p>
              <p className="text-xs text-mint-400">Admin Control Center</p>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {tab.label}
                  </span>
                  {tab.id === "appointments" && analytics.pendingCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400 text-slate-900">
                      {analytics.pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="px-2">
            <p className="text-xs font-semibold text-white truncate">
              {admin.name}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{admin.email}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold py-2 text-slate-200"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-xs font-semibold py-2 text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500">
              {settings.clinic_name} • Real-time database connected
            </p>
          </div>

          {toast && (
            <div
              role="status"
              className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                toast.isError
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-mint-50 text-mint-800 border-mint-200"
              }`}
            >
              {toast.msg}
            </div>
          )}
        </header>

        <div className="p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Top Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Total Appointment Requests
                    </p>
                    <CalendarCheck className="h-5 w-5 text-brand-600" />
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {analytics.totalAppointments}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {analytics.pendingCount} awaiting confirmation
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Total Patients Submitted
                    </p>
                    <Users className="h-5 w-5 text-mint-600" />
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {analytics.totalUniquePatients}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Unique patients across forms
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Approved & Completed
                    </p>
                    <CheckCircle2 className="h-5 w-5 text-mint-600" />
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {analytics.approvedCount + analytics.completedCount}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {analytics.approvedCount} approved • {analytics.completedCount} completed
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Active Clinical Roster
                    </p>
                    <Stethoscope className="h-5 w-5 text-brand-600" />
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mt-2">
                    {analytics.activeDoctors} Doctors
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Across {analytics.activeDepartments} active departments
                  </p>
                </div>
              </div>

              {/* Status Breakdown + Analytics Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Requests by Department */}
                <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-slate-900 flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-brand-600" />
                      Requests by Department
                    </h2>
                  </div>
                  <div className="space-y-3">
                    {analytics.byDepartment.map((item) => (
                      <div key={item.department_name} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700">
                            {item.department_name}
                          </span>
                          <span className="text-brand-700">{item.count}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-500"
                            style={{
                              width: `${Math.round((item.count / maxDeptCount) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status & Recent Activity */}
                <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
                  <h2 className="font-bold text-slate-900">
                    Appointment Status Analytics
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                      <Clock className="h-4 w-4 text-amber-600 mx-auto mb-1" />
                      <p className="text-xl font-bold text-amber-900">
                        {analytics.pendingCount}
                      </p>
                      <p className="text-[11px] font-semibold text-amber-700">
                        Pending
                      </p>
                    </div>
                    <div className="rounded-xl bg-brand-50 border border-brand-200 p-3">
                      <CalendarCheck className="h-4 w-4 text-brand-600 mx-auto mb-1" />
                      <p className="text-xl font-bold text-brand-900">
                        {analytics.approvedCount}
                      </p>
                      <p className="text-[11px] font-semibold text-brand-700">
                        Approved
                      </p>
                    </div>
                    <div className="rounded-xl bg-mint-50 border border-mint-200 p-3">
                      <CheckCircle2 className="h-4 w-4 text-mint-600 mx-auto mb-1" />
                      <p className="text-xl font-bold text-mint-900">
                        {analytics.completedCount}
                      </p>
                      <p className="text-[11px] font-semibold text-mint-700">
                        Completed
                      </p>
                    </div>
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
                      <XCircle className="h-4 w-4 text-rose-600 mx-auto mb-1" />
                      <p className="text-xl font-bold text-rose-900">
                        {analytics.rejectedCount}
                      </p>
                      <p className="text-[11px] font-semibold text-rose-700">
                        Rejected
                      </p>
                    </div>
                  </div>

                  {/* Daily Volume Bar Chart */}
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-3">
                      Recent Submission Trend
                    </p>
                    <div className="flex items-end gap-2 h-28">
                      {analytics.recentTrend.map((day) => (
                        <div
                          key={day.date}
                          className="flex-1 flex flex-col items-center gap-1"
                        >
                          <span className="text-[11px] font-bold text-slate-700">
                            {day.count}
                          </span>
                          <div className="w-full bg-slate-100 rounded-t-lg h-16 flex items-end overflow-hidden">
                            <div
                              className="w-full bg-brand-500 rounded-t-lg"
                              style={{
                                height: `${Math.max(
                                  18,
                                  Math.round((day.count / maxTrendCount) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {day.date.slice(5)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Requests Preview */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">
                    Latest Appointment Requests
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("appointments")}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Manage All Appointments →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {appointments.slice(0, 5).map((appt) => (
                    <div
                      key={appt.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {appt.patient_name}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            ({appt.reference_code})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {appt.department_name} • {appt.doctor_name} •{" "}
                          {appt.preferred_date} at {appt.preferred_time}
                        </p>
                      </div>
                      <span className="self-start sm:self-center text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {appt.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "appointments" && (
            <AppointmentsTab
              appointments={appointments}
              departments={departments}
              clinicName={settings.clinic_name}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteAppointment}
            />
          )}

          {activeTab === "doctors" && (
            <DoctorsDepartmentsTab
              departments={departments}
              doctors={doctors}
              onRefresh={loadAllData}
              onNotify={notify}
            />
          )}

          {activeTab === "content" && (
            <WebsiteContentTab
              settings={settings}
              testimonials={testimonials}
              onSaveSettings={handleSaveSettings}
              onRefresh={loadAllData}
              onNotify={notify}
            />
          )}

          {activeTab === "contact" && (
            <ContactMapsTab
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}

          {activeTab === "pagetext" && <PageTextTab onNotify={notify} />}

          {activeTab === "account" && <AccountPasswordTab onNotify={notify} />}

          {activeTab === "seo" && (
            <SiteImagesSeoTab
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onNotify={notify}
            />
          )}
        </div>
      </div>
    </div>
  );
}

