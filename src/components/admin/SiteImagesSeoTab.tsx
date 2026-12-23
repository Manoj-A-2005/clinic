"use client";

import { useState } from "react";
import { Save, Upload } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

type FormState = {
  hero_image: string;
  about_image: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  google_analytics_id: string;
  google_search_console_id: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  twitter_url: string;
};

const inputClass = "w-full rounded-xl border border-slate-300 px-3.5 py-2";

function ImageField({
  label,
  value,
  uploading,
  onChange,
  onUpload,
}: {
  label: string;
  value: string;
  uploading: boolean;
  onChange: (value: string) => void;
  onUpload: (file: File) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="block font-semibold text-slate-700">{label}</label>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt=""
          className="h-28 w-full max-w-sm rounded-xl object-cover border border-slate-200"
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/doctors/your-image.jpg or https://…"
          className={`${inputClass} max-w-xl`}
        />
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-50">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <p className="text-xs text-slate-500">JPG, PNG or WebP, up to 3 MB.</p>
    </div>
  );
}

export function SiteImagesSeoTab({
  settings,
  onSaveSettings,
  onNotify,
}: {
  settings: SiteSettings;
  onSaveSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState<FormState>({
    hero_image: settings.hero_image,
    about_image: settings.about_image,
    seo_title: settings.seo_title,
    seo_description: settings.seo_description,
    seo_keywords: settings.seo_keywords,
    google_analytics_id: settings.google_analytics_id,
    google_search_console_id: settings.google_search_console_id,
    facebook_url: settings.facebook_url,
    instagram_url: settings.instagram_url,
    linkedin_url: settings.linkedin_url,
    twitter_url: settings.twitter_url,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"hero_image" | "about_image" | null>(null);

  async function uploadImage(field: "hero_image" | "about_image", file: File) {
    setUploading(field);
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: data });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error || "Failed to upload image", true);
        return;
      }
      setForm((f) => ({ ...f, [field]: json.url }));
      onNotify("Image uploaded. Click Save to publish it.");
    } catch {
      onNotify("Network error while uploading image", true);
    } finally {
      setUploading(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-white border border-slate-200 p-6 space-y-8 text-sm"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">Images, SEO & Social Links</h2>
        <p className="text-slate-500 mt-0.5">
          These control what appears in Google search results, social shares, and the site footer.
        </p>
      </div>

      <section className="space-y-5">
        <h3 className="font-bold text-slate-800">Photos</h3>
        <ImageField
          label="Home page hero photo"
          value={form.hero_image}
          uploading={uploading === "hero_image"}
          onChange={(v) => setForm({ ...form, hero_image: v })}
          onUpload={(file) => void uploadImage("hero_image", file)}
        />
        <ImageField
          label="About page photo"
          value={form.about_image}
          uploading={uploading === "about_image"}
          onChange={(v) => setForm({ ...form, about_image: v })}
          onUpload={(file) => void uploadImage("about_image", file)}
        />
      </section>

      <section className="space-y-4 pt-2 border-t border-slate-100">
        <h3 className="font-bold text-slate-800">Search Engines (SEO)</h3>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Page title (browser tab and Google)</label>
          <input
            value={form.seo_title}
            onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Meta description (max 320 characters)</label>
          <textarea
            value={form.seo_description}
            onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
            rows={3}
            maxLength={320}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Keywords (comma separated)</label>
          <input
            value={form.seo_keywords}
            onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Google Analytics ID (G-XXXXXXX)</label>
            <input
              value={form.google_analytics_id}
              onChange={(e) => setForm({ ...form, google_analytics_id: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Search Console verification code</label>
            <input
              value={form.google_search_console_id}
              onChange={(e) => setForm({ ...form, google_search_console_id: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 pt-2 border-t border-slate-100">
        <h3 className="font-bold text-slate-800">Social Media (leave blank to hide)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              ["facebook_url", "Facebook page URL"],
              ["instagram_url", "Instagram profile URL"],
              ["linkedin_url", "LinkedIn page URL"],
              ["twitter_url", "X (Twitter) profile URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block font-semibold text-slate-700 mb-1">{label}</label>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder="https://…"
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || uploading !== null}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Images, SEO & Social"}
        </button>
      </div>
    </form>
  );
}
