"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { PAGE_TEXT_GROUPS, type PageTextField } from "@/lib/page-text";

type Loaded = Record<string, { value: string; override: string }>;

const fieldClass =
  "w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500";

export function PageTextTab({
  onNotify,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  // Keep the latest notify callback without re-running the load (which would wipe unsaved edits).
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/page-text")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setLoaded(data.texts);
        setDrafts(
          Object.fromEntries(
            Object.entries(data.texts as Loaded).map(([key, t]) => [key, t.override])
          )
        );
      })
      .catch(() => notifyRef.current("Could not load page text.", true));
    return () => {
      cancelled = true;
    };
  }, []);

  function setDraft(key: string, value: string) {
    setDrafts((d) => ({ ...d, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/page-text", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(drafts),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save page text.", true);
        return;
      }
      // Reload so the "current" values shown match what the public site now displays.
      const fresh = await fetch("/api/admin/page-text").then((r) => r.json());
      setLoaded(fresh.texts);
      setDrafts(
        Object.fromEntries(
          Object.entries(fresh.texts as Loaded).map(([key, t]) => [key, t.override])
        )
      );
      onNotify("Page text saved and published.");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return <p className="text-sm text-slate-500">Loading page text...</p>;
  }

  function renderField(field: PageTextField) {
    const draft = drafts[field.key] ?? "";
    const defaultValue = field.value;
    const changed = draft.trim() !== (loaded?.[field.key]?.override ?? "").trim();
    return (
      <div key={field.key} className="space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <label className="block font-semibold text-slate-700">{field.label}</label>
          <button
            type="button"
            onClick={() => setDraft(field.key, "")}
            disabled={draft.trim() === ""}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-700 disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to default
          </button>
        </div>
        {field.multiline ? (
          <textarea
            rows={3}
            value={draft}
            placeholder={defaultValue}
            maxLength={1000}
            onChange={(e) => setDraft(field.key, e.target.value)}
            className={fieldClass}
          />
        ) : (
          <input
            value={draft}
            placeholder={defaultValue}
            maxLength={1000}
            onChange={(e) => setDraft(field.key, e.target.value)}
            className={fieldClass}
          />
        )}
        <p className="text-xs text-slate-500">
          {draft.trim() === ""
            ? "Showing the default wording."
            : changed
              ? "Unsaved change."
              : "Custom wording, saved."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2 text-sm">
        <h2 className="text-lg font-bold text-slate-900">Page Text</h2>
        <p className="text-slate-500">
          Edit headings, intros, and notices on each page. Leave a box empty, or use Reset to
          default, to bring back the original wording. Use <code>{"{clinic}"}</code> or{" "}
          <code>{"{logo}"}</code> to insert the clinic name.
        </p>
      </div>

      {PAGE_TEXT_GROUPS.map((group) => (
        <section key={group.title} className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6">
          <h3 className="font-bold text-slate-900">{group.title}</h3>
          {group.fields.map(renderField)}
        </section>
      ))}

      <div className="sticky bottom-4 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 shadow-soft"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Page Text"}
        </button>
      </div>
    </form>
  );
}
