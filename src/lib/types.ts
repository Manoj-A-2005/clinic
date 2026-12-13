export type AppointmentStatus = "Pending" | "Approved" | "Rejected" | "Completed";

export type GenderOption = "Male" | "Female" | "Other" | "Prefer not to say";

export interface WhyChooseUsItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface SiteSettings {
  id: number;
  clinic_name: string;
  tagline: string;
  logo_text: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_image: string;
  stat_patients: string;
  stat_doctors: string;
  stat_experience: string;
  stat_rating: string;
  about_title: string;
  about_subtitle: string;
  about_description: string;
  about_mission: string;
  about_image: string;
  why_choose_us: WhyChooseUsItem[];
  address_line: string;
  city_state_zip: string;
  phone: string;
  emergency_phone: string;
  email: string;
  whatsapp_number: string;
  working_hours_weekdays: string;
  working_hours_saturday: string;
  working_hours_sunday: string;
  maps_query: string;
  maps_embed_url: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  google_analytics_id: string;
  google_search_console_id: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  twitter_url: string;
  updated_at: string;
}

export interface Department {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  icon: string;
  features: string[];
  is_active: number;
  sort_order: number;
  created_at: string;
}

export interface Doctor {
  id: number;
  name: string;
  slug: string;
  specialty: string;
  department_id: number | null;
  department_name?: string;
  qualification: string;
  experience_years: number;
  bio: string;
  photo_url: string;
  consultation_days: string;
  consultation_hours: string;
  is_active: number;
  created_at: string;
}

export interface Testimonial {
  id: number;
  patient_name: string;
  treatment: string;
  rating: number;
  quote: string;
  is_active: number;
  created_at: string;
}

export interface Appointment {
  id: number;
  reference_code: string;
  patient_name: string;
  age: number;
  gender: GenderOption;
  mobile_number: string;
  email: string;
  department_id: number | null;
  department_name: string;
  doctor_id: number | null;
  doctor_name: string;
  preferred_date: string;
  preferred_time: string;
  reason: string;
  status: AppointmentStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface DashboardAnalytics {
  totalAppointments: number;
  totalUniquePatients: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  completedCount: number;
  activeDoctors: number;
  activeDepartments: number;
  byDepartment: Array<{ department_name: string; count: number }>;
  recentTrend: Array<{ date: string; count: number }>;
}

