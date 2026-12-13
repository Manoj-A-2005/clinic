"use client";

import { useState } from "react";
import { Plus, Save, Star, Trash2 } from "lucide-react";
import type { SiteSettings, Testimonial } from "@/lib/types";
import { AVAILABLE_ICON_NAMES } from "@/components/MedicalIcon";

export function WebsiteContentTab({
  settings,
  testimonials,
  onSaveSettings,
  onRefresh,
  onNotify,
}: {
  settings: SiteSettings;
  testimonials: Testimonial[];
  onSaveSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState({
    clinic_name: settings.clinic_name,
    tagline: settings.tagline,
    logo_text: settings.logo_text,
    hero_badge: settings.hero_badge,
    hero_title: settings.hero_title,
    hero_subtitle: settings.hero_subtitle,
    hero_cta_text: settings.hero_cta_text,
    stat_patients: settings.stat_patients,
    stat_doctors: settings.stat_doctors,
    stat_experience: settings.stat_experience,
    stat_rating: settings.stat_rating,
    about_subtitle: settings.about_subtitle,
    about_title: settings.about_title,
    about_description: settings.about_description,
    about_mission: settings.about_mission,
  });

  const [whyItems, setWhyItems] = useState(settings.why_choose_us);
  const [saving, setSaving] = useState(false);

  // New testimonial state
  const [tName, setTName] = useState("");
  const [tTreatment, setTTreatment] = useState("");
  const [tRating, setTRating] = useState("5");
  const [tQuote, setTQuote] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({ ...form, why_choose_us: whyItems });
    } finally {
      setSaving(false);
    }
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patient_name: tName,
        treatment: tTreatment,
        rating: Number(tRating),
        quote: tQuote,
        is_active: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to add testimonial", true);
      return;
    }
    setTName("");
    setTTreatment("");
    setTQuote("");
    await onRefresh();
    onNotify("Patient testimonial added.");
  }

  async function deleteTestimonial(id: number) {
    const res = await fetch(`/api/admin/testimonials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Testimonial removed.");
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Hospital Identity & Hero Banner
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Clinic / Hospital Name
              </label>
              <input
                value={form.clinic_name}
                onChange={(e) =>
                  setForm({ ...form, clinic_name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Short Logo Text
              </label>
              <input
                value={form.logo_text}
                onChange={(e) => setForm({ ...form, logo_text: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tagline
              </label>
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Hero Trust Badge
              </label>
              <input
                value={form.hero_badge}
                onChange={(e) =>
                  setForm({ ...form, hero_badge: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Hero CTA Button Text
              </label>
              <input
                value={form.hero_cta_text}
                onChange={(e) =>
                  setForm({ ...form, hero_cta_text: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>

          <div className="text-sm">
            <label className="block font-semibold text-slate-700 mb-1">
              Hero Headline
            </label>
            <input
              value={form.hero_title}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>

          <div className="text-sm">
            <label className="block font-semibold text-slate-700 mb-1">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={form.hero_subtitle}
              onChange={(e) =>
                setForm({ ...form, hero_subtitle: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm pt-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Stat: Patients
              </label>
              <input
                value={form.stat_patients}
                onChange={(e) =>
                  setForm({ ...form, stat_patients: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Stat: Doctors
              </label>
              <input
                value={form.stat_doctors}
                onChange={(e) =>
                  setForm({ ...form, stat_doctors: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Stat: Experience
              </label>
              <input
                value={form.stat_experience}
                onChange={(e) =>
                  setForm({ ...form, stat_experience: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Stat: Rating
              </label>
              <input
                value={form.stat_rating}
                onChange={(e) =>
                  setForm({ ...form, stat_rating: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 text-sm">
          <h2 className="text-lg font-bold text-slate-900">About Us Section</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                About Eyebrow Label
              </label>
              <input
                value={form.about_subtitle}
                onChange={(e) =>
                  setForm({ ...form, about_subtitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                About Headline
              </label>
              <input
                value={form.about_title}
                onChange={(e) =>
                  setForm({ ...form, about_title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              About Description
            </label>
            <textarea
              rows={3}
              value={form.about_description}
              onChange={(e) =>
                setForm({ ...form, about_description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Mission Statement
            </label>
            <textarea
              rows={2}
              value={form.about_mission}
              onChange={(e) =>
                setForm({ ...form, about_mission: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
            />
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Why Choose Us Highlights
            </h2>
            <button
              type="button"
              onClick={() =>
                setWhyItems([
                  ...whyItems,
                  {
                    id: `why-${Date.now()}`,
                    title: "New Highlight",
                    description: "Describe this clinical strength.",
                    icon: "ShieldCheck",
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Card
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {whyItems.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-slate-50/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={item.icon}
                    onChange={(e) => {
                      const next = [...whyItems];
                      next[idx] = { ...item, icon: e.target.value };
                      setWhyItems(next);
                    }}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white"
                  >
                    {AVAILABLE_ICON_NAMES.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setWhyItems(whyItems.filter((_, i) => i !== idx))
                    }
                    className="text-rose-600 hover:text-rose-700 text-xs font-semibold"
                  >
                    Remove
                  </button>
                </div>
                <input
                  value={item.title}
                  onChange={(e) => {
                    const next = [...whyItems];
                    next[idx] = { ...item, title: e.target.value };
                    setWhyItems(next);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-semibold"
                />
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const next = [...whyItems];
                    next[idx] = { ...item, description: e.target.value };
                    setWhyItems(next);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 text-sm"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving Changes..." : "Save Website Content"}
          </button>
        </div>
      </form>

      {/* Testimonials Manager */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900">
          Patient Testimonials
        </h2>
        <form
          onSubmit={addTestimonial}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm"
        >
          <input
            required
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            placeholder="Patient Name"
            className="md:col-span-3 rounded-xl border border-slate-300 px-3 py-2 bg-white"
          />
          <input
            required
            value={tTreatment}
            onChange={(e) => setTTreatment(e.target.value)}
            placeholder="Treatment / Dept"
            className="md:col-span-3 rounded-xl border border-slate-300 px-3 py-2 bg-white"
          />
          <select
            value={tRating}
            onChange={(e) => setTRating(e.target.value)}
            className="md:col-span-2 rounded-xl border border-slate-300 px-3 py-2 bg-white"
          >
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
          </select>
          <input
            required
            value={tQuote}
            onChange={(e) => setTQuote(e.target.value)}
            placeholder="Patient feedback quote..."
            className="md:col-span-10 rounded-xl border border-slate-300 px-3 py-2 bg-white"
          />
          <button
            type="submit"
            className="md:col-span-2 rounded-xl bg-mint-600 hover:bg-mint-700 text-white font-semibold py-2 px-4"
          >
            Add Quote
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                <p className="text-xs font-bold text-slate-900">
                  {t.patient_name}{" "}
                  <span className="font-normal text-mint-700">
                    • {t.treatment}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteTestimonial(t.id)}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactMapsTab({
  settings,
  onSaveSettings,
}: {
  settings: SiteSettings;
  onSaveSettings: (patch: Partial<SiteSettings>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    address_line: settings.address_line,
    city_state_zip: settings.city_state_zip,
    phone: settings.phone,
    emergency_phone: settings.emergency_phone,
    email: settings.email,
    whatsapp_number: settings.whatsapp_number,
    working_hours_weekdays: settings.working_hours_weekdays,
    working_hours_saturday: settings.working_hours_saturday,
    working_hours_sunday: settings.working_hours_sunday,
    maps_query: settings.maps_query,
    maps_embed_url: settings.maps_embed_url,
  });
  const [saving, setSaving] = useState(false);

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
      className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6 text-sm"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Contact Information, Working Hours & Google Maps
        </h2>
        <p className="text-slate-500 mt-0.5">
          All numbers, addresses, WhatsApp links, and map directions update immediately across the site.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Street Address
          </label>
          <input
            required
            value={form.address_line}
            onChange={(e) => setForm({ ...form, address_line: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            City, State, Postal Code & Country
          </label>
          <input
            required
            value={form.city_state_zip}
            onChange={(e) =>
              setForm({ ...form, city_state_zip: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Primary Reception Phone
          </label>
          <input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            24/7 Emergency Helpline
          </label>
          <input
            required
            value={form.emergency_phone}
            onChange={(e) =>
              setForm({ ...form, emergency_phone: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Clinic Email Address
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            WhatsApp Number (with country code)
          </label>
          <input
            required
            value={form.whatsapp_number}
            onChange={(e) =>
              setForm({ ...form, whatsapp_number: e.target.value })
            }
            placeholder="+15125550194"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Weekdays Hours
          </label>
          <input
            value={form.working_hours_weekdays}
            onChange={(e) =>
              setForm({ ...form, working_hours_weekdays: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Saturday Hours
          </label>
          <input
            value={form.working_hours_saturday}
            onChange={(e) =>
              setForm({ ...form, working_hours_saturday: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Sunday / Emergency Hours
          </label>
          <input
            value={form.working_hours_sunday}
            onChange={(e) =>
              setForm({ ...form, working_hours_sunday: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-slate-100">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Google Maps Location Query (used for Map & Get Directions)
          </label>
          <input
            value={form.maps_query}
            onChange={(e) => setForm({ ...form, maps_query: e.target.value })}
            placeholder="420 Wellness Avenue Austin TX 78701"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Optional Custom Google Maps Embed URL (leave blank to auto-generate from query)
          </label>
          <input
            value={form.maps_embed_url}
            onChange={(e) =>
              setForm({ ...form, maps_embed_url: e.target.value })
            }
            placeholder="https://www.google.com/maps/embed?pb=..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Contact & Maps"}
        </button>
      </div>
    </form>
  );
}

export function SeoMarketingTab({
  settings,
  onSaveSettings,
}: {
  settings: SiteSettings;
  onSaveSettings: (patch: Partial<SiteSettings>) => Promise<void>;
}) {
  const [form, setForm] = useState({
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
      className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6 text-sm"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          SEO, Google Analytics, Search Console & Social Media
        </h2>
        <p className="text-slate-500 mt-0.5">
          Configure search metadata, local healthcare keywords, tracking IDs, and social channels.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-mint-50/70 border border-mint-200 rounded-xl p-4 text-xs">
        <div>
          <p className="font-bold text-mint-900">XML Sitemap Endpoint</p>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-700 underline"
          >
            /sitemap.xml
          </a>
        </div>
        <div>
          <p className="font-bold text-mint-900">Robots Crawler Directives</p>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-700 underline"
          >
            /robots.txt
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Default Meta Title
          </label>
          <input
            value={form.seo_title}
            onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Meta Description
          </label>
          <textarea
            rows={2}
            value={form.seo_description}
            onChange={(e) =>
              setForm({ ...form, seo_description: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Healthcare Keywords (comma separated)
          </label>
          <textarea
            rows={2}
            value={form.seo_keywords}
            onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Google Analytics 4 Measurement ID
          </label>
          <input
            value={form.google_analytics_id}
            onChange={(e) =>
              setForm({ ...form, google_analytics_id: e.target.value })
            }
            placeholder="G-XXXXXXXXXX"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Google Search Console Verification Token
          </label>
          <input
            value={form.google_search_console_id}
            onChange={(e) =>
              setForm({ ...form, google_search_console_id: e.target.value })
            }
            placeholder="google-site-verification content token"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Facebook Page URL
          </label>
          <input
            value={form.facebook_url}
            onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Instagram Profile URL
          </label>
          <input
            value={form.instagram_url}
            onChange={(e) =>
              setForm({ ...form, instagram_url: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            LinkedIn Page URL
          </label>
          <input
            value={form.linkedin_url}
            onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            X / Twitter URL
          </label>
          <input
            value={form.twitter_url}
            onChange={(e) => setForm({ ...form, twitter_url: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save SEO & Marketing"}
        </button>
      </div>
    </form>
  );
}

