"use client";

import { useState } from "react";
import {
  Eye,
  MessageCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { Appointment, AppointmentStatus, Department } from "@/lib/types";
import { getWhatsAppUrl } from "@/lib/seo";

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Approved: "bg-brand-100 text-brand-800 border-brand-200",
  Completed: "bg-mint-100 text-mint-800 border-mint-200",
  Rejected: "bg-rose-100 text-rose-800 border-rose-200",
};

export function AppointmentsTab({
  appointments,
  departments,
  clinicName,
  onStatusChange,
  onDelete,
}: {
  appointments: Appointment[];
  departments: Department[];
  clinicName: string;
  onStatusChange: (
    id: number,
    status: AppointmentStatus,
    adminNotes?: string
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [deptFilter, setDeptFilter] = useState<string>("All");
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [modalStatus, setModalStatus] = useState<AppointmentStatus>("Pending");
  const [modalNotes, setModalNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = appointments.filter((appt) => {
    if (statusFilter !== "All" && appt.status !== statusFilter) return false;
    if (deptFilter !== "All" && String(appt.department_id) !== deptFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        appt.patient_name.toLowerCase().includes(q) ||
        appt.email.toLowerCase().includes(q) ||
        appt.mobile_number.toLowerCase().includes(q) ||
        appt.reference_code.toLowerCase().includes(q) ||
        appt.doctor_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function openDetail(appt: Appointment) {
    setSelected(appt);
    setModalStatus(appt.status);
    setModalNotes(appt.admin_notes || "");
  }

  async function saveModal() {
    if (!selected) return;
    setSaving(true);
    try {
      await onStatusChange(selected.id, modalStatus, modalNotes);
      setSelected(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Filters Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient name, phone, email, reference..."
            className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by department"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3.5 px-4 font-semibold">Ref & Patient</th>
                <th className="py-3.5 px-4 font-semibold">Contact</th>
                <th className="py-3.5 px-4 font-semibold">Department & Doctor</th>
                <th className="py-3.5 px-4 font-semibold">Preferred Slot</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No appointment requests match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{appt.patient_name}</p>
                      <p className="text-xs text-slate-500">
                        {appt.reference_code} • {appt.age} yrs, {appt.gender}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-800">{appt.mobile_number}</p>
                      <p className="text-xs text-slate-500">{appt.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">
                        {appt.department_name}
                      </p>
                      <p className="text-xs text-slate-500">{appt.doctor_name}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">
                        {appt.preferred_date}
                      </p>
                      <p className="text-xs text-slate-500">{appt.preferred_time}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={appt.status}
                        aria-label={`Change status for ${appt.patient_name}`}
                        onChange={(e) =>
                          onStatusChange(
                            appt.id,
                            e.target.value as AppointmentStatus,
                            appt.admin_notes
                          )
                        }
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer ${STATUS_BADGE[appt.status]}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Completed">Completed</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(appt)}
                          title="View Details"
                          className="p-2 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete appointment ${appt.reference_code} for ${appt.patient_name}?`
                              )
                            ) {
                              onDelete(appt.id);
                            }
                          }}
                          title="Delete Appointment"
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-brand-700 uppercase">
                  {selected.reference_code}
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  Patient Application Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4">
                <div>
                  <p className="text-xs text-slate-500">Patient Name</p>
                  <p className="font-semibold text-slate-900">
                    {selected.patient_name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Age / Gender</p>
                  <p className="font-semibold text-slate-900">
                    {selected.age} yrs • {selected.gender}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Mobile Number</p>
                  <p className="font-semibold text-slate-900">
                    {selected.mobile_number}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-semibold text-slate-900 break-all">
                    {selected.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="font-semibold text-slate-900">
                    {selected.department_name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Doctor</p>
                  <p className="font-semibold text-slate-900">
                    {selected.doctor_name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Preferred Date</p>
                  <p className="font-semibold text-slate-900">
                    {selected.preferred_date}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Preferred Time</p>
                  <p className="font-semibold text-slate-900">
                    {selected.preferred_time}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                  Reason for Visit / Symptoms
                </p>
                <p className="rounded-xl border border-slate-200 bg-white p-3.5 text-slate-700 leading-relaxed">
                  {selected.reason}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                    Update Status
                  </label>
                  <select
                    value={modalStatus}
                    onChange={(e) =>
                      setModalStatus(e.target.value as AppointmentStatus)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <a
                    href={getWhatsAppUrl(
                      selected.mobile_number,
                      `Hello ${selected.patient_name}, regarding your appointment (${selected.reference_code}) at ${clinicName} on ${selected.preferred_date} at ${selected.preferred_time}: status is ${modalStatus}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-mint-600 hover:bg-mint-700 text-white font-semibold py-2 px-3 text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Message Patient on WhatsApp
                  </a>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Internal Admin Notes
                </label>
                <textarea
                  rows={2}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="Add confirmation details, room number, or follow-up notes..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveModal}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Status & Notes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

