// Editable page text. Each entry's `value` is the default wording, used whenever the
// admin has not overridden it (an empty override also falls back to the default).
// Tokens {clinic} and {logo} are replaced with the clinic name and logo text at render time.
//
// This file is shared by the server (database + pages) and the admin screen, so keep it free of
// server-only imports.

export type PageTextField = {
  key: string;
  label: string;
  value: string;
  multiline?: boolean;
};

export type PageTextGroup = {
  title: string;
  fields: PageTextField[];
};

export const PAGE_TEXT_GROUPS: PageTextGroup[] = [
  {
    title: "Home page",
    fields: [
      { key: "home.patient_promise_label", label: "Hero card label", value: "Patient Promise" },
      { key: "home.patient_promise_text", label: "Hero card text", value: "Minimal Wait Times & Personal Attention" },
      { key: "home.services_eyebrow", label: "Services section label", value: "Our Medical Services" },
      { key: "home.services_heading", label: "Services section heading", value: "Comprehensive Specialties Under One Roof" },
      { key: "home.services_intro", label: "Services section intro", value: "Personalized outpatient consultations, diagnostic imaging, and preventive health programs tailored to every age group.", multiline: true },
      { key: "home.why_eyebrow", label: "Why Choose Us label", value: "Why Choose Us" },
      { key: "home.why_heading", label: "Why Choose Us heading", value: "Healthcare Designed Around Your Comfort & Recovery" },
      { key: "home.why_intro", label: "Why Choose Us intro", value: "We combine clinical rigor with warm hospitality so patients feel heard, safe, and supported at every step.", multiline: true },
      { key: "home.doctors_eyebrow", label: "Doctors section label", value: "Doctors & Medical Team" },
      { key: "home.doctors_heading", label: "Doctors section heading", value: "Meet Our Dedicated Specialists" },
      { key: "home.doctors_intro", label: "Doctors section intro", value: "Consult directly with experienced physicians who take the time to listen and tailor treatments for you.", multiline: true },
      { key: "home.testimonials_eyebrow", label: "Patient stories label", value: "Patient Stories" },
      { key: "home.testimonials_heading", label: "Patient stories heading", value: "Trusted by Families Across Our Community" },
      { key: "home.cta_heading", label: "Booking banner heading", value: "Need a Consultation Today? Book Your Visit in Minutes." },
      { key: "home.cta_text", label: "Booking banner text", value: "Choose your preferred department, specialist doctor, and convenient time slot online — no long phone queues.", multiline: true },
      { key: "home.stat_label_patients", label: "Stat label: consultations", value: "Consultations & Lab Tests" },
      { key: "home.stat_label_reports", label: "Stat label: reports", value: "Express Lab Reports" },
      { key: "home.stat_label_hours", label: "Stat label: hours", value: "Open Daily (Home Pickup 6 AM)" },
      { key: "home.stat_label_rating", label: "Stat label: rating", value: "Verified Patient Rating" },
    ],
  },
  {
    title: "About page",
    fields: [
      { key: "about.title", label: "Page title (search results)", value: "About Our Clinic & Hospital" },
      { key: "about.philosophy_eyebrow", label: "Section label", value: "Our Clinical Philosophy" },
      { key: "about.philosophy_heading", label: "Section heading", value: "Patient Safety, Transparency & Modern Diagnostics" },
      { key: "about.point_1", label: "Bullet point 1", value: "Strict clinical hygiene, infection control, and sterile procedure suites" },
      { key: "about.point_2", label: "Bullet point 2", value: "Digital patient records and streamlined online appointment scheduling" },
      { key: "about.point_3", label: "Bullet point 3", value: "Coordinated referrals between family physicians, specialists, and diagnostics" },
      { key: "about.why_heading", label: "Why-choose-us heading ({logo} = logo text)", value: "Why Families Trust {logo}" },
    ],
  },
  {
    title: "Services page",
    fields: [
      { key: "services.title", label: "Page title (search results)", value: "Medical Services & Departments" },
      { key: "services.eyebrow", label: "Page label", value: "Clinical Departments" },
      { key: "services.heading", label: "Page heading", value: "Our Medical Services & Specialties" },
      { key: "services.intro", label: "Page intro", value: "Comprehensive primary care, specialty clinics, and on-site diagnostic services tailored for accurate diagnosis and faster recovery.", multiline: true },
      { key: "services.card_label", label: "Department card label", value: "Specialized Care Unit" },
      { key: "services.features_label", label: "Department features label", value: "Key Procedures & Care Highlights" },
    ],
  },
  {
    title: "Doctors page",
    fields: [
      { key: "doctors.title", label: "Page title (search results)", value: "Doctors & Medical Team" },
      { key: "doctors.heading", label: "Page heading", value: "Our Doctors & Clinical Specialists" },
      { key: "doctors.intro", label: "Page intro", value: "Board-certified doctors dedicated to clear communication, accurate diagnosis, and compassionate care.", multiline: true },
      { key: "doctors.empty", label: "Message when no doctors match", value: "No doctors listed in this department yet." },
    ],
  },
  {
    title: "Contact page",
    fields: [
      { key: "contact.title", label: "Page title (search results)", value: "Contact & Location Map" },
      { key: "contact.eyebrow", label: "Page label", value: "Location & Contact" },
      { key: "contact.heading", label: "Page heading", value: "Get in Touch or Visit Our Hospital" },
      { key: "contact.intro", label: "Page intro", value: "Reach our reception desk, message us on WhatsApp, or get step-by-step Google Maps directions to our clinic.", multiline: true },
    ],
  },
  {
    title: "Appointment page",
    fields: [
      { key: "appointment.title", label: "Page title (search results)", value: "Book Doctor Appointment Online" },
      { key: "appointment.eyebrow", label: "Page label", value: "Online Scheduling" },
      { key: "appointment.heading", label: "Page heading", value: "Book Your Medical Appointment" },
      { key: "appointment.intro", label: "Page intro", value: "Select your department, preferred doctor, and date. Our care coordinator will confirm your visit promptly.", multiline: true },
      { key: "appointment.emergency_heading", label: "Emergency notice heading", value: "Emergency Medical Attention?" },
      { key: "appointment.emergency_text", label: "Emergency notice text", value: "For chest pain, severe trauma, or urgent symptoms, please call our 24/7 emergency desk directly instead of waiting for an online slot.", multiline: true },
      { key: "appointment.privacy_heading", label: "Privacy notice heading", value: "Patient Privacy Protected" },
      { key: "appointment.privacy_text", label: "Privacy notice text", value: "Your medical details are never shared publicly and are accessible only to authorized clinic staff.", multiline: true },
    ],
  },
  {
    title: "Footer",
    fields: [
      { key: "footer.description", label: "Footer description ({clinic} = clinic name)", value: "{clinic} delivers compassionate, evidence-based medical care, preventive diagnostics, and specialist consultations for individuals and families.", multiline: true },
    ],
  },
];

export const PAGE_TEXT_FIELDS: PageTextField[] = PAGE_TEXT_GROUPS.flatMap((g) => g.fields);

export const PAGE_TEXT_KEYS: ReadonlySet<string> = new Set(PAGE_TEXT_FIELDS.map((f) => f.key));

export const PAGE_TEXT_MAX_LENGTH = 1000;

/** Replaces {clinic} / {logo} tokens. */
export function fillTokens(text: string, vars: { clinic: string; logo: string }): string {
  return text.replace(/\{clinic\}/g, vars.clinic).replace(/\{logo\}/g, vars.logo);
}

/** Merges admin overrides over the defaults. Empty overrides fall back to the default. */
export function mergePageTexts(overrides: Record<string, string>): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const field of PAGE_TEXT_FIELDS) {
    const override = overrides[field.key];
    merged[field.key] = override && override.trim().length > 0 ? override : field.value;
  }
  return merged;
}
