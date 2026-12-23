"use client";

import { DoctorPhoto } from "@/components/DoctorPhoto";
import { useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import type { Department, Doctor } from "@/lib/types";
import { AVAILABLE_ICON_NAMES, MedicalIcon } from "@/components/MedicalIcon";


export function DoctorsDepartmentsTab({
  departments,
  doctors,
  onRefresh,
  onNotify,
}: {
  departments: Department[];
  doctors: Doctor[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  // Department modal state
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [deptName, setDeptName] = useState("");
  const [deptShort, setDeptShort] = useState("");
  const [deptDesc, setDeptDesc] = useState("");
  const [deptIcon, setDeptIcon] = useState("Stethoscope");
  const [deptFeatures, setDeptFeatures] = useState("");
  const [deptActive, setDeptActive] = useState(true);
  const [deptSort, setDeptSort] = useState("0");

  // Doctor modal state
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Doctor | null>(null);
  const [docName, setDocName] = useState("");
  const [docSpecialty, setDocSpecialty] = useState("");
  const [docDeptId, setDocDeptId] = useState("");
  const [docQual, setDocQual] = useState("");
  const [docExp, setDocExp] = useState("8");
  const [docBio, setDocBio] = useState("");
  const [docPhoto, setDocPhoto] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const [docDays, setDocDays] = useState("Mon – Sat");
  const [docHours, setDocHours] = useState("09:00 AM – 05:00 PM");
  const [docActive, setDocActive] = useState(true);

  const [saving, setSaving] = useState(false);

  function openNewDept() {
    setEditingDept(null);
    setDeptName("");
    setDeptShort("");
    setDeptDesc("");
    setDeptIcon("Stethoscope");
    setDeptFeatures("");
    setDeptActive(true);
    setDeptSort(String(departments.length + 1));
    setDeptModalOpen(true);
  }

  function openEditDept(dept: Department) {
    setEditingDept(dept);
    setDeptName(dept.name);
    setDeptShort(dept.short_description);
    setDeptDesc(dept.description);
    setDeptIcon(dept.icon);
    setDeptFeatures(dept.features.join(", "));
    setDeptActive(dept.is_active === 1);
    setDeptSort(String(dept.sort_order));
    setDeptModalOpen(true);
  }

  async function saveDepartment(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: deptName,
        short_description: deptShort,
        description: deptDesc,
        icon: deptIcon,
        features: deptFeatures
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        is_active: deptActive,
        sort_order: Number(deptSort) || 0,
      };
      const url = editingDept
        ? `/api/admin/departments/${editingDept.id}`
        : "/api/admin/departments";
      const method = editingDept ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save department", true);
        return;
      }
      setDeptModalOpen(false);
      await onRefresh();
      onNotify(editingDept ? "Department updated." : "Department created.");
    } finally {
      setSaving(false);
    }
  }

  async function removeDepartment(dept: Department) {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    const res = await fetch(`/api/admin/departments/${dept.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Department deleted.");
    } else {
      onNotify("Could not delete department.", true);
    }
  }

  function openNewDoctor() {
    setEditingDoc(null);
    setDocName("");
    setDocSpecialty("");
    setDocDeptId(departments[0] ? String(departments[0].id) : "");
    setDocQual("");
    setDocExp("8");
    setDocBio("");
    setDocPhoto("");
    setDocDays("Mon – Sat");
    setDocHours("09:00 AM – 05:00 PM");
    setDocActive(true);
    setDocModalOpen(true);
  }

  function openEditDoctor(doc: Doctor) {
    setEditingDoc(doc);
    setDocName(doc.name);
    setDocSpecialty(doc.specialty);
    setDocDeptId(doc.department_id ? String(doc.department_id) : "");
    setDocQual(doc.qualification);
    setDocExp(String(doc.experience_years));
    setDocBio(doc.bio);
    setDocPhoto(doc.photo_url);
    setDocDays(doc.consultation_days);
    setDocHours(doc.consultation_hours);
    setDocActive(doc.is_active === 1);
    setDocModalOpen(true);
  }

  async function uploadDoctorPhoto(file: File) {
    setPhotoUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to upload photo", true);
        return;
      }
      setDocPhoto(data.url);
      onNotify("Photo uploaded. Save the doctor to keep it.");
    } catch {
      onNotify("Network error while uploading photo", true);
    } finally {
      setPhotoUploading(false);
    }
  }

  async function saveDoctor(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: docName,
        specialty: docSpecialty,
        department_id: Number(docDeptId),
        qualification: docQual,
        experience_years: Number(docExp) || 0,
        bio: docBio,
        photo_url: docPhoto,
        consultation_days: docDays,
        consultation_hours: docHours,
        is_active: docActive,
      };
      const url = editingDoc
        ? `/api/admin/doctors/${editingDoc.id}`
        : "/api/admin/doctors";
      const method = editingDoc ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save doctor", true);
        return;
      }
      setDocModalOpen(false);
      await onRefresh();
      onNotify(editingDoc ? "Doctor updated." : "Doctor added.");
    } finally {
      setSaving(false);
    }
  }

  async function removeDoctor(doc: Doctor) {
    if (!window.confirm(`Remove doctor "${doc.name}"?`)) return;
    const res = await fetch(`/api/admin/doctors/${doc.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Doctor deleted.");
    } else {
      onNotify("Could not delete doctor.", true);
    }
  }

  return (
    <div className="space-y-10">
      {/* Departments Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Medical Departments & Services
            </h2>
            <p className="text-sm text-slate-500">
              Manage specialties displayed on the homepage, services page, and booking form.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewDept}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Department
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <MedicalIcon name={dept.icon} className="h-5 w-5" />
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      dept.is_active
                        ? "bg-mint-100 text-mint-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {dept.is_active ? "Active" : "Hidden"}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900">{dept.name}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {dept.short_description}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEditDept(dept)}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => removeDepartment(dept)}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Doctors Section */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Doctors & Specialists
            </h2>
            <p className="text-sm text-slate-500">
              Add or update physician profiles, schedules, and department assignments.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewDoctor}
            className="inline-flex items-center gap-2 rounded-xl bg-mint-600 hover:bg-mint-700 text-white font-semibold px-4 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Doctor
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 flex gap-4 items-start"
            >
              <DoctorPhoto
                src={doc.photo_url}
                name={doc.name}
                alt={doc.name}
                className="h-20 w-20 rounded-2xl object-cover object-top shrink-0 bg-brand-50"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 truncate">{doc.name}</h3>
                    <p className="text-xs font-semibold text-brand-700">
                      {doc.specialty}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      doc.is_active
                        ? "bg-mint-100 text-mint-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {doc.is_active ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {doc.department_name} • {doc.experience_years} yrs exp •{" "}
                  {doc.consultation_days}
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openEditDoctor(doc)}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDoctor(doc)}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Department Modal */}
      {deptModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={saveDepartment}
            className="bg-white rounded-3xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {editingDept ? "Edit Department" : "Add Department"}
              </h3>
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Department Name
                </label>
                <input
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Icon
                  </label>
                  <select
                    value={deptIcon}
                    onChange={(e) => setDeptIcon(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    {AVAILABLE_ICON_NAMES.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={deptSort}
                    onChange={(e) => setDeptSort(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Short Summary
                </label>
                <input
                  required
                  value={deptShort}
                  onChange={(e) => setDeptShort(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Key Features (comma separated)
                </label>
                <input
                  value={deptFeatures}
                  onChange={(e) => setDeptFeatures(e.target.value)}
                  placeholder="12-Lead ECG, Preventive Checkup, Ultrasound"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={deptActive}
                  onChange={(e) => setDeptActive(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Visible on public website
              </label>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold"
              >
                {saving ? "Saving..." : "Save Department"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Doctor Modal */}
      {docModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={saveDoctor}
            className="bg-white rounded-3xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {editingDoc ? "Edit Doctor Profile" : "Add Doctor"}
              </h3>
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Doctor Name
                  </label>
                  <input
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="Dr. Elena Vance, MD"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    required
                    value={docDeptId}
                    onChange={(e) => setDocDeptId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Specialty Title
                  </label>
                  <input
                    required
                    value={docSpecialty}
                    onChange={(e) => setDocSpecialty(e.target.value)}
                    placeholder="Senior Cardiologist"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={docExp}
                    onChange={(e) => setDocExp(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Qualification
                </label>
                <input
                  required
                  value={docQual}
                  onChange={(e) => setDocQual(e.target.value)}
                  placeholder="MD, FACC"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Consultation Days
                  </label>
                  <input
                    required
                    value={docDays}
                    onChange={(e) => setDocDays(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Consultation Hours
                  </label>
                  <input
                    required
                    value={docHours}
                    onChange={(e) => setDocHours(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Portrait Photo
                </label>
                <div className="flex items-center gap-4 mb-2">
                  <DoctorPhoto
                    src={docPhoto}
                    name={docName || "Doctor"}
                    alt="Doctor photo preview"
                    className="h-20 w-20 rounded-2xl object-cover object-top shrink-0 bg-brand-50 border border-slate-200"
                  />
                  <div className="space-y-2">
                    <label
                      className={`inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2 text-sm cursor-pointer ${
                        photoUploading ? "opacity-60 pointer-events-none" : ""
                      }`}
                    >
                      <Upload className="h-4 w-4" />
                      {photoUploading ? "Uploading..." : "Replace Photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={photoUploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) void uploadDoctorPhoto(file);
                        }}
                      />
                    </label>
                    <p className="text-xs text-slate-500">JPG, PNG or WebP, up to 3 MB.</p>
                  </div>
                </div>
                <input
                  value={docPhoto}
                  onChange={(e) => setDocPhoto(e.target.value)}
                  placeholder="Or enter an image URL"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 mb-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Biography
                </label>
                <textarea
                  required
                  rows={3}
                  value={docBio}
                  onChange={(e) => setDocBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={docActive}
                  onChange={(e) => setDocActive(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Visible on public website
              </label>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || photoUploading}
                className="px-5 py-2 rounded-xl bg-mint-600 text-white text-sm font-semibold"
              >
                {saving ? "Saving..." : "Save Doctor"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

