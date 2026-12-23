import { z } from "zod";

// Friendly message for missing required fields instead of Zod's default wording.
z.config({
  customError: (issue) =>
    issue.input === undefined ? "This field is required" : undefined,
});

/** Empty string or an https:// URL. Used for social links and map embeds. */
const optionalHttpsUrl = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => v === "" || /^https:\/\/[^\s"'<>]+$/i.test(v), "Must be an https:// link");

/** GA4 (G-XXXXXXX) or legacy Universal Analytics (UA-123-4). Empty disables analytics. */
const gaIdPattern = /^(G-[A-Z0-9]{4,20}|UA-\d{4,12}(-\d{1,4})?)$/;

/** Accepts only real calendar dates in YYYY-MM-DD form (rejects 2026-13-45). */
function isRealCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export const appointmentCreateSchema = z.object({
  patient_name: z
    .string()
    .trim()
    .min(2, "Patient name must be at least 2 characters")
    .max(100, "Patient name is too long"),
  age: z.coerce
    .number({ error: "Please enter a valid age" })
    .int("Age must be a whole number")
    .min(0, "Age cannot be negative")
    .max(120, "Please enter a valid age (0–120)"),
  gender: z.enum(["Male", "Female", "Other", "Prefer not to say"], {
    error: "Please select a gender",
  }),
  mobile_number: z
    .string()
    .trim()
    .min(7, "Enter a valid mobile number")
    .max(20, "Mobile number is too long")
    .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone or mobile number"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(120, "Email address is too long"),
  department_id: z.coerce
    .number({ error: "Please select a department" })
    .int()
    .positive("Please select a department"),
  doctor_id: z.preprocess(
    (val) => (val === "" || val === null || val === undefined || val === "0" ? null : Number(val)),
    z.number().int().positive().nullable()
  ),
  preferred_date: z
    .string()
    .trim()
    .refine(isRealCalendarDate, "Please choose a valid appointment date"),
  preferred_time: z
    .string()
    .trim()
    .min(2, "Please select a preferred time slot")
    .max(40, "Invalid time slot"),
  reason: z
    .string()
    .trim()
    .min(5, "Please briefly describe your reason for visit (at least 5 characters)")
    .max(1500, "Reason for visit must be under 1500 characters"),
});

export const appointmentStatusSchema = z.object({
  status: z.enum(["Pending", "Approved", "Rejected", "Completed"]),
  admin_notes: z.string().trim().max(1000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const departmentSchema = z.object({
  name: z.string().trim().min(2, "Department name is required").max(80),
  short_description: z.string().trim().min(5, "Short description is required").max(220),
  description: z.string().trim().min(10, "Detailed description is required").max(2000),
  icon: z.string().trim().min(1).max(40).default("Stethoscope"),
  features: z.array(z.string().trim().min(1).max(100)).default([]),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export const doctorSchema = z.object({
  name: z.string().trim().min(2, "Doctor name is required").max(100),
  specialty: z.string().trim().min(2, "Specialty is required").max(100),
  department_id: z.coerce.number().int().positive("Select a department"),
  qualification: z.string().trim().min(2, "Qualification is required").max(150),
  experience_years: z.coerce.number().int().min(0).max(70),
  bio: z.string().trim().min(10, "Doctor bio is required").max(1500),
  photo_url: z.string().trim().max(500).default(""),
  consultation_days: z.string().trim().min(2).max(100).default("Mon - Sat"),
  consultation_hours: z.string().trim().min(2).max(100).default("09:00 AM - 05:00 PM"),
  is_active: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  patient_name: z.string().trim().min(2, "Patient name is required").max(80),
  treatment: z.string().trim().min(2, "Treatment/department is required").max(80),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z.string().trim().min(10, "Testimonial quote is required").max(600),
  is_active: z.boolean().default(true),
});

export const siteSettingsUpdateSchema = z.object({
  clinic_name: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(200).optional(),
  logo_text: z.string().trim().min(1).max(40).optional(),
  hero_badge: z.string().trim().max(120).optional(),
  hero_title: z.string().trim().min(5).max(200).optional(),
  hero_subtitle: z.string().trim().min(10).max(500).optional(),
  hero_cta_text: z.string().trim().min(2).max(60).optional(),
  hero_image: z.string().trim().max(500).optional(),
  stat_patients: z.string().trim().max(40).optional(),
  stat_doctors: z.string().trim().max(40).optional(),
  stat_experience: z.string().trim().max(40).optional(),
  stat_rating: z.string().trim().max(40).optional(),
  about_title: z.string().trim().min(2).max(150).optional(),
  about_subtitle: z.string().trim().max(200).optional(),
  about_description: z.string().trim().min(10).max(2000).optional(),
  about_mission: z.string().trim().max(1000).optional(),
  about_image: z.string().trim().max(500).optional(),
  why_choose_us: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        title: z.string().trim().min(2).max(100),
        description: z.string().trim().min(5).max(300),
        icon: z.string().trim().min(1).max(40),
      })
    )
    .optional(),
  address_line: z.string().trim().min(3).max(200).optional(),
  city_state_zip: z.string().trim().min(2).max(150).optional(),
  phone: z.string().trim().min(5).max(40).optional(),
  emergency_phone: z.string().trim().min(5).max(40).optional(),
  email: z.string().trim().email().max(120).optional(),
  whatsapp_number: z.string().trim().min(5).max(30).optional(),
  working_hours_weekdays: z.string().trim().max(120).optional(),
  working_hours_saturday: z.string().trim().max(120).optional(),
  working_hours_sunday: z.string().trim().max(120).optional(),
  maps_query: z.string().trim().max(250).optional(),
  maps_embed_url: optionalHttpsUrl(1000).optional(),
  seo_title: z.string().trim().max(160).optional(),
  seo_description: z.string().trim().max(320).optional(),
  seo_keywords: z.string().trim().max(500).optional(),
  google_analytics_id: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === "" || gaIdPattern.test(v), "Enter a valid Google Analytics ID (G-XXXXXXX)")
    .optional(),
  google_search_console_id: z
    .string()
    .trim()
    .max(120)
    .regex(/^[A-Za-z0-9_-]*$/, "Enter only the verification code")
    .optional(),
  facebook_url: optionalHttpsUrl(300).optional(),
  instagram_url: optionalHttpsUrl(300).optional(),
  linkedin_url: optionalHttpsUrl(300).optional(),
  twitter_url: optionalHttpsUrl(300).optional(),
});

export const adminPasswordChangeSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password"),
    new_password: z
      .string()
      .min(10, "New password must be at least 10 characters")
      .max(200, "New password is too long"),
    confirm_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: "New passwords do not match",
    path: ["confirm_password"],
  });
