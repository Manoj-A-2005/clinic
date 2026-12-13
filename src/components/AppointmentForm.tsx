"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  Stethoscope,
  User,
} from "lucide-react";
import type { Department, Doctor, SiteSettings } from "@/lib/types";
import { getWhatsAppUrl } from "@/lib/seo";

const TIME_SLOTS = [
  "06:00 AM (Home Collection)",
  "06:30 AM (Home Collection)",
  "07:00 AM (Home Collection)",
  "07:30 AM",
  "08:00 AM",
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
  "10:00 PM",
];

interface SubmissionReceipt {
  reference_code: string;
  patient_name: string;
  department_name: string;
  doctor_name: string;
  preferred_date: string;
  preferred_time: string;
  status: string;
}

export function AppointmentForm({
  departments,
  doctors,
  settings,
  initialDepartmentId,
  initialDoctorId,
}: {
  departments: Department[];
  doctors: Doctor[];
  settings: SiteSettings;
  initialDepartmentId?: number;
  initialDoctorId?: number;
}) {
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const defaultDeptId = useMemo(() => {
    if (initialDoctorId) {
      const matchedDoc = doctors.find((d) => d.id === initialDoctorId);
      if (matchedDoc?.department_id) return String(matchedDoc.department_id);
    }
    if (initialDepartmentId) return String(initialDepartmentId);
    return departments[0] ? String(departments[0].id) : "";
  }, [departments, doctors, initialDepartmentId, initialDoctorId]);

  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [departmentId, setDepartmentId] = useState(defaultDeptId);
  const [doctorId, setDoctorId] = useState(
    initialDoctorId ? String(initialDoctorId) : ""
  );
  const [preferredDate, setPreferredDate] = useState(todayStr);
  const [preferredTime, setPreferredTime] = useState("10:00 AM");
  const [reason, setReason] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const filteredDoctors = useMemo(() => {
    if (!departmentId) return doctors;
    const matched = doctors.filter(
      (doc) => String(doc.department_id) === departmentId
    );
    return matched.length > 0 ? matched : doctors;
  }, [doctors, departmentId]);

  useEffect(() => {
    if (doctorId && !filteredDoctors.some((d) => String(d.id) === doctorId)) {
      setDoctorId("");
    }
  }, [filteredDoctors, doctorId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: patientName,
          age: Number(age),
          gender,
          mobile_number: mobileNumber,
          email,
          department_id: Number(departmentId),
          doctor_id: doctorId ? Number(doctorId) : null,
          preferred_date: preferredDate,
          preferred_time: preferredTime,
          reason,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Please check the form fields and try again.");
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }

      setReceipt(data.appointment);
      setPatientName("");
      setAge("");
      setMobileNumber("");
      setEmail("");
      setReason("");
    } catch {
      setError("Network error while submitting appointment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="rounded-3xl bg-white border border-mint-200 shadow-soft p-6 sm:p-10 text-center space-y-6">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-mint-50 border border-mint-200 flex items-center justify-center text-mint-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <div className="space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-mint-100 text-mint-700">
            Appointment Request Received
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Thank You, {receipt.patient_name}!
          </h2>
          <p className="text-slate-600 max-w-lg mx-auto text-sm sm:text-base">
            Your appointment request has been securely saved. Our patient care
            coordinator will confirm your slot shortly via phone or email.
          </p>
        </div>

        <div className="max-w-md mx-auto rounded-2xl bg-slate-50 border border-slate-200 p-5 text-left space-y-3 text-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <span className="text-slate-500">Reference Code</span>
            <span className="font-bold text-brand-700 text-base">
              {receipt.reference_code}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Department</span>
            <span className="font-semibold text-slate-900">
              {receipt.department_name}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Doctor</span>
            <span className="font-semibold text-slate-900">
              {receipt.doctor_name}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Preferred Date & Time</span>
            <span className="font-semibold text-slate-900">
              {receipt.preferred_date} at {receipt.preferred_time}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Status</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              {receipt.status}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={getWhatsAppUrl(
              settings.whatsapp_number,
              `Hello ${settings.clinic_name}, I submitted appointment request ${receipt.reference_code} for ${receipt.patient_name} on ${receipt.preferred_date} (${receipt.preferred_time}).`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-mint-600 hover:bg-mint-700 text-white font-semibold px-6 py-3 text-sm transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Fast-Track via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-6 py-3 text-sm transition-colors"
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    );
  }

  const getFieldErr = (key: string) => fieldErrors[key]?.[0];

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white border border-slate-200/80 shadow-soft p-6 sm:p-8 lg:p-10 space-y-6"
      noValidate
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Patient Appointment Application
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Fill in your details below. Patient records are encrypted and kept strictly confidential.
          </p>
        </div>
        <div className="hidden sm:flex h-11 w-11 rounded-2xl bg-brand-50 text-brand-600 items-center justify-center">
          <CalendarCheck className="h-6 w-6" />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium"
        >
          {error}
        </div>
      )}

      {/* Personal Information */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
          <User className="h-4 w-4" />
          Patient Details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="patient_name" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Patient Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="patient_name"
              name="patient_name"
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. Emily Carter"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
            {getFieldErr("patient_name") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("patient_name")}</p>
            )}
          </div>

          <div>
            <label htmlFor="age" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Age (Years) <span className="text-rose-500">*</span>
            </label>
            <input
              id="age"
              name="age"
              type="number"
              min={0}
              max={120}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 32"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
            {getFieldErr("age") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("age")}</p>
            )}
          </div>

          <div>
            <label htmlFor="gender" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Gender <span className="text-rose-500">*</span>
            </label>
            <select
              id="gender"
              name="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            {getFieldErr("gender") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("gender")}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="mobile_number" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Mobile Number <span className="text-rose-500">*</span>
            </label>
            <input
              id="mobile_number"
              name="mobile_number"
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+1 (512) 555-0199"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
            {getFieldErr("mobile_number") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("mobile_number")}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
            {getFieldErr("email") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("email")}</p>
            )}
          </div>
        </div>
      </div>

      {/* Clinical Schedule */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-mint-700">
          <Stethoscope className="h-4 w-4" />
          Department, Doctor & Schedule
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="department_id" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Select Department <span className="text-rose-500">*</span>
            </label>
            <select
              id="department_id"
              name="department_id"
              required
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="">Choose a medical department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            {getFieldErr("department_id") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("department_id")}</p>
            )}
          </div>

          <div>
            <label htmlFor="doctor_id" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Select Doctor
            </label>
            <select
              id="doctor_id"
              name="doctor_id"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="">Any Available Specialist</option>
              {filteredDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} — {doc.specialty}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="preferred_date" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Preferred Appointment Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="preferred_date"
              name="preferred_date"
              type="date"
              min={todayStr}
              required
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
            {getFieldErr("preferred_date") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("preferred_date")}</p>
            )}
          </div>

          <div>
            <label htmlFor="preferred_time" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Preferred Time Slot <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                id="preferred_time"
                name="preferred_time"
                required
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            {getFieldErr("preferred_time") && (
              <p className="text-xs text-rose-600 mt-1">{getFieldErr("preferred_time")}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="reason" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Message / Reason for Visit <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="reason"
            name="reason"
            rows={4}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe your symptoms, routine checkup needs, or questions for the doctor..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
          />
          {getFieldErr("reason") && (
            <p className="text-xs text-rose-600 mt-1">{getFieldErr("reason")}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-mint-600 shrink-0" />
          Typical confirmation within 15–30 minutes during clinic hours.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold px-7 py-3.5 text-sm shadow-md shadow-brand-600/20 transition-all"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Request...
            </>
          ) : (
            <>
              <CalendarCheck className="h-4 w-4" />
              Submit Appointment Request
            </>
          )}
        </button>
      </div>
    </form>
  );
}

