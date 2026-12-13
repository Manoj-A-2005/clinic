import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import type {
  Appointment,
  AppointmentStatus,
  DashboardAnalytics,
  Department,
  Doctor,
  SiteSettings,
  Testimonial,
  WhyChooseUsItem,
} from "./types";

declare global {
  // eslint-disable-next-line no-var
  var __clinicDb: DatabaseSync | undefined;
}

function getDbPath(): string {
  const configured = process.env.DATABASE_PATH || "./data/clinic.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseJsonArray<T>(raw: unknown, fallback: T[]): T[] {
  if (typeof raw !== "string") return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function getDb(): DatabaseSync {
  if (globalThis.__clinicDb) {
    return globalThis.__clinicDb;
  }

  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initializeSchema(db);
  seedDatabase(db);

  globalThis.__clinicDb = db;
  return db;
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      clinic_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      logo_text TEXT NOT NULL,
      hero_badge TEXT NOT NULL,
      hero_title TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      hero_cta_text TEXT NOT NULL,
      hero_image TEXT NOT NULL,
      stat_patients TEXT NOT NULL,
      stat_doctors TEXT NOT NULL,
      stat_experience TEXT NOT NULL,
      stat_rating TEXT NOT NULL,
      about_title TEXT NOT NULL,
      about_subtitle TEXT NOT NULL,
      about_description TEXT NOT NULL,
      about_mission TEXT NOT NULL,
      about_image TEXT NOT NULL,
      why_choose_us TEXT NOT NULL,
      address_line TEXT NOT NULL,
      city_state_zip TEXT NOT NULL,
      phone TEXT NOT NULL,
      emergency_phone TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      working_hours_weekdays TEXT NOT NULL,
      working_hours_saturday TEXT NOT NULL,
      working_hours_sunday TEXT NOT NULL,
      maps_query TEXT NOT NULL,
      maps_embed_url TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      seo_keywords TEXT NOT NULL,
      google_analytics_id TEXT NOT NULL DEFAULT '',
      google_search_console_id TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      instagram_url TEXT NOT NULL DEFAULT '',
      linkedin_url TEXT NOT NULL DEFAULT '',
      twitter_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Stethoscope',
      features TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      specialty TEXT NOT NULL,
      department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
      qualification TEXT NOT NULL,
      experience_years INTEGER NOT NULL DEFAULT 5,
      bio TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      consultation_days TEXT NOT NULL DEFAULT 'Mon - Sat',
      consultation_hours TEXT NOT NULL DEFAULT '09:00 AM - 05:00 PM',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_name TEXT NOT NULL,
      treatment TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      quote TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      patient_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      mobile_number TEXT NOT NULL,
      email TEXT NOT NULL,
      department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
      department_name TEXT NOT NULL,
      doctor_id INTEGER REFERENCES doctors(id) ON DELETE SET NULL,
      doctor_name TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_time TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
    CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(preferred_date);
    CREATE INDEX IF NOT EXISTS idx_doctors_dept ON doctors(department_id);
  `);
}

function seedDatabase(db: DatabaseSync): void {
  const existingSettings = db
    .prepare("SELECT clinic_name FROM site_settings WHERE id = 1")
    .get() as { clinic_name?: string } | undefined;

  if (existingSettings?.clinic_name === "NovaCare Multispecialty Clinic & Hospital") {
    db.exec(`
      DELETE FROM appointments;
      DELETE FROM doctors;
      DELETE FROM departments;
      DELETE FROM testimonials;
      DELETE FROM site_settings;
      DELETE FROM admins WHERE email = 'admin@novacareclinic.com';
    `);
  }

  const adminCountRow = db.prepare("SELECT COUNT(*) as count FROM admins").get() as {
    count: number;
  };
  if (adminCountRow.count === 0) {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@ramdevclinic.in";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@12345";
    const passwordHash = bcrypt.hashSync(adminPassword, 10);
    db.prepare(
      "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
    ).run("Ramdev Clinic Admin", adminEmail.toLowerCase(), passwordHash, "admin");
  }

  const settingsRow = db.prepare("SELECT COUNT(*) as count FROM site_settings").get() as {
    count: number;
  };
  if (settingsRow.count === 0) {
    const defaultWhyChooseUs: WhyChooseUsItem[] = [
      {
        id: "why-1",
        title: "Free Home Blood Collection",
        description:
          "Trained phlebotomists collect blood samples at your doorstep in Neeladri Nagar & Electronic City starting as early as 6:00 AM.",
        icon: "Syringe",
      },
      {
        id: "why-2",
        title: "Express 4-Hour Reports",
        description:
          "Automated diagnostic testing with accurate, doctor-reviewed digital lab reports delivered within 4 hours.",
        icon: "Clock",
      },
      {
        id: "why-3",
        title: "WhatsApp Report Delivery",
        description:
          "Get verified blood test reports and follow-up guidance directly on WhatsApp without making a second clinic trip.",
        icon: "Activity",
      },
      {
        id: "why-4",
        title: "Open Daily 7:30 AM – 11:00 PM",
        description:
          "Extended consultation and lab hours 7 days a week—ideal for working professionals, families, and senior citizens.",
        icon: "ShieldCheck",
      },
    ];

    db.prepare(`
      INSERT INTO site_settings (
        id, clinic_name, tagline, logo_text,
        hero_badge, hero_title, hero_subtitle, hero_cta_text, hero_image,
        stat_patients, stat_doctors, stat_experience, stat_rating,
        about_title, about_subtitle, about_description, about_mission, about_image,
        why_choose_us,
        address_line, city_state_zip, phone, emergency_phone, email, whatsapp_number,
        working_hours_weekdays, working_hours_saturday, working_hours_sunday,
        maps_query, maps_embed_url,
        seo_title, seo_description, seo_keywords,
        google_analytics_id, google_search_console_id,
        facebook_url, instagram_url, linkedin_url, twitter_url
      ) VALUES (
        1, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?, ?
      )
    `).run(
      "Ramdev Clinic & Diagnostic Centre",
      "Clinic Consultations • Lab Testing • Express 4-Hour Reports",
      "Ramdev Clinic",
      "5.0 ★ Rated Clinic & Diagnostic Centre • Electronic City Phase I",
      "Trusted Clinic Care & Express Lab Diagnostics in Bengaluru",
      "Located in Neeladri Nagar, Electronic City Phase I. Open daily from 7:30 AM to 11:00 PM with sample collection from 6:00 AM, free home blood collection, and express 4-hour reports on WhatsApp.",
      "Book Appointment / Home Collection",
      "/images/hero-clinic.jpg",
      "10,000+",
      "4 Hours",
      "6 AM – 11 PM",
      "5.0 ★ (11 Reviews)",
      "Fast, Accurate Diagnostics & Compassionate Care in Electronic City",
      "About Ramdev Clinic & Diagnostic Centre",
      "Situated at Shop No. 2, 39 & 40, 16th Cross Road, Neeladri Nagar, Electronic City Phase I, Doddathoguru, Bengaluru, Ramdev Clinic & Diagnostic Centre brings together experienced doctor consultations and reliable laboratory blood testing under one roof. Enjoy early-morning home sample collection from 6:00 AM and express WhatsApp report delivery within 4 hours.",
      "Our mission is to provide accurate, affordable, and timely clinic consultations and diagnostic lab services to families across Electronic City and Doddathoguru every single day.",
      "/images/about-facility.jpg",
      JSON.stringify(defaultWhyChooseUs),
      "Shop No. 2, 39 & 40, 16th Cross Road, Neeladri Nagar",
      "Electronic City Phase I, Doddathoguru, Bengaluru, Karnataka 560100",
      "097316 59799",
      "+91 97316 59799",
      "care@ramdevclinic.in",
      "+919731659799",
      "Mon – Fri: 7:30 AM – 11:00 PM (Sample Pickup from 6:00 AM)",
      "Saturday: 7:30 AM – 11:00 PM (Sample Pickup from 6:00 AM)",
      "Sunday: 7:30 AM – 11:00 PM (Open Daily)",
      "Ramdev Clinic & Diagnostic Centre, 16th Cross Road, Neeladri Nagar, Electronic City Phase I, Doddathoguru, Bengaluru, Karnataka 560100",
      "",
      "Ramdev Clinic & Diagnostic Centre | Electronic City Phase I, Bengaluru",
      "Ramdev Clinic & Diagnostic Centre in Neeladri Nagar, Electronic City Phase I, Bengaluru 560100. Open daily 7:30 AM–11:00 PM. Doctor consultations, blood tests, free home collection from 6:00 AM & 4-hour WhatsApp reports.",
      "Ramdev Clinic and Diagnostic Centre, clinic in Neeladri Nagar, diagnostic centre Electronic City Phase 1, blood test Doddathoguru Bengaluru 560100, free home blood collection Electronic City, express lab reports WhatsApp, 097316 59799",
      "",
      "",
      "https://facebook.com",
      "https://instagram.com",
      "https://linkedin.com",
      "https://x.com"
    );
  }

  const deptCount = db.prepare("SELECT COUNT(*) as count FROM departments").get() as {
    count: number;
  };
  if (deptCount.count === 0) {
    const seedDepartments = [
      {
        name: "General Physician & Consultations",
        short_description:
          "Daily outpatient doctor consultations for fever, infections, blood pressure, diabetes, and family healthcare.",
        description:
          "Comprehensive primary care and outpatient consultations open daily from 7:30 AM to 11:00 PM. Ideal for acute fever evaluation, respiratory care, hypertension, thyroid, and ongoing family wellness.",
        icon: "Stethoscope",
        features: [
          "Open Daily 7:30 AM – 11:00 PM",
          "Fever, Cold & Infection Care",
          "BP & Diabetes Management",
        ],
        sort_order: 1,
      },
      {
        name: "Pathology & Blood Testing Lab",
        short_description:
          "Automated blood tests, CBC, lipid, liver, kidney, and thyroid panels with express 4-hour reports.",
        description:
          "Accurate in-house diagnostic laboratory supporting routine and specialized blood panels, HbA1c, vitamin profiles, and infection panels with express turnaround within 4 hours and WhatsApp report delivery.",
        icon: "Microscope",
        features: [
          "Express Reports Within 4 Hours",
          "WhatsApp Digital Report Delivery",
          "CBC, Thyroid, Lipid & HbA1c",
        ],
        sort_order: 2,
      },
      {
        name: "Free Home Blood Collection",
        short_description:
          "Early-morning doorstep blood sample pickup starting at 6:00 AM across Electronic City & Neeladri Nagar.",
        description:
          "Skip morning traffic with our free home sample collection service starting as early as 6:00 AM for fasting blood sugar, lipid profiles, full-body checkups, and senior citizen diagnostics.",
        icon: "Syringe",
        features: [
          "Free Home Sample Pickup",
          "Collection Starts at 6:00 AM",
          "Sterile Single-Use Kits",
        ],
        sort_order: 3,
      },
      {
        name: "Preventive Health Checkups",
        short_description:
          "Comprehensive full-body wellness packages tailored for working professionals and senior citizens.",
        description:
          "Curated annual and corporate preventive screening packages covering cardiac risk markers, liver & kidney function, blood sugar, vitamin D/B12, and physician consultation review.",
        icon: "HeartPulse",
        features: [
          "Full-Body Master Checkups",
          "Vitamin D, B12 & Iron Panels",
          "Doctor Consultation Review",
        ],
        sort_order: 4,
      },
      {
        name: "Diabetes, Thyroid & Cardiac Care",
        short_description:
          "Long-term metabolic monitoring, ECG screening, HbA1c tracking, and personalized diet guidance.",
        description:
          "Dedicated chronic condition monitoring for diabetes, thyroid disorders, cholesterol, and blood pressure with regular lab tracking and rapid report updates on WhatsApp.",
        icon: "Activity",
        features: [
          "HbA1c & Fasting Glucose Tracking",
          "Thyroid Profile (T3, T4, TSH)",
          "ECG & Cardiac Risk Screening",
        ],
        sort_order: 5,
      },
      {
        name: "Women, Child & Senior Wellness",
        short_description:
          "Caring clinical consultations, anemia & nutrition panels, and preventive care for all ages.",
        description:
          "Family-friendly consultations and diagnostic checkups covering pediatric wellness, women's hormonal & nutritional screenings, and senior mobility and chronic care support.",
        icon: "Baby",
        features: [
          "Pediatric & Family Checkups",
          "Women's Wellness & Anemia Panels",
          "Senior Citizen Care Plans",
        ],
        sort_order: 6,
      },
    ];

    const insertDept = db.prepare(`
      INSERT INTO departments (name, slug, short_description, description, icon, features, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);

    for (const d of seedDepartments) {
      insertDept.run(
        d.name,
        slugify(d.name),
        d.short_description,
        d.description,
        d.icon,
        JSON.stringify(d.features),
        d.sort_order
      );
    }
  }

  const docCount = db.prepare("SELECT COUNT(*) as count FROM doctors").get() as {
    count: number;
  };
  if (docCount.count === 0) {
    const deptRows = db.prepare("SELECT id, name FROM departments").all() as Array<{
      id: number;
      name: string;
    }>;
    const deptMap = new Map(deptRows.map((d) => [d.name, d.id]));

    const seedDoctors = [
      {
        name: "Dr. Ananya Sharma, MD",
        specialty: "Consultant Physician & Diabetologist",
        department_id: deptMap.get("Diabetes, Thyroid & Cardiac Care") ?? null,
        qualification: "MBBS, MD (General Medicine)",
        experience_years: 12,
        bio: "Specializes in diabetes, thyroid disorders, hypertension, and preventive cardiac risk care with clear, practical lifestyle guidance.",
        photo_url: "/images/doctor-1.jpg",
        consultation_days: "Mon – Sun",
        consultation_hours: "09:00 AM – 02:00 PM & 05:30 PM – 09:30 PM",
      },
      {
        name: "Dr. Rajesh Kulkarni, MBBS",
        specialty: "Senior General Physician",
        department_id: deptMap.get("General Physician & Consultations") ?? null,
        qualification: "MBBS, Fellowship in Family Medicine",
        experience_years: 15,
        bio: "Trusted neighborhood family physician in Electronic City treating acute fevers, infections, allergies, and chronic conditions with attentive care.",
        photo_url: "/images/doctor-2.jpg",
        consultation_days: "Daily (Mon – Sun)",
        consultation_hours: "07:30 AM – 01:30 PM & 05:00 PM – 11:00 PM",
      },
      {
        name: "Dr. Priya Nair, MD",
        specialty: "Lead Pathologist & Lab Director",
        department_id: deptMap.get("Pathology & Blood Testing Lab") ?? null,
        qualification: "MBBS, MD (Pathology)",
        experience_years: 10,
        bio: "Oversees clinical pathology quality control, automated hematology, biochemistry panels, and rapid 4-hour express lab reporting.",
        photo_url: "/images/doctor-3.jpg",
        consultation_days: "Mon – Sat",
        consultation_hours: "07:30 AM – 06:00 PM",
      },
      {
        name: "Dr. Karthik Reddy, MD",
        specialty: "Preventive Care & Family Specialist",
        department_id: deptMap.get("Preventive Health Checkups") ?? null,
        qualification: "MBBS, MD (Community & Family Care)",
        experience_years: 9,
        bio: "Guides executive health checkups, senior wellness evaluations, nutritional deficiency care, and post-lab diagnostic counseling.",
        photo_url: "/images/doctor-4.jpg",
        consultation_days: "Mon – Sun",
        consultation_hours: "10:00 AM – 08:00 PM",
      },
    ];

    const insertDoc = db.prepare(`
      INSERT INTO doctors (
        name, slug, specialty, department_id, qualification,
        experience_years, bio, photo_url, consultation_days, consultation_hours, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    for (const doc of seedDoctors) {
      insertDoc.run(
        doc.name,
        slugify(doc.name),
        doc.specialty,
        doc.department_id,
        doc.qualification,
        doc.experience_years,
        doc.bio,
        doc.photo_url,
        doc.consultation_days,
        doc.consultation_hours
      );
    }
  }

  const testCount = db.prepare("SELECT COUNT(*) as count FROM testimonials").get() as {
    count: number;
  };
  if (testCount.count === 0) {
    const seedTestimonials = [
      {
        patient_name: "Suresh Babu",
        treatment: "Free Home Blood Collection",
        rating: 5,
        quote:
          "Booked a 6:30 AM fasting blood test in Neeladri Nagar. The technician arrived right on time, and we received the complete report on WhatsApp within 4 hours!",
      },
      {
        patient_name: "Meenakshi Iyer",
        treatment: "General Physician Consultation",
        rating: 5,
        quote:
          "So convenient that Ramdev Clinic stays open until 11:00 PM even on weekends. The doctor listened patiently and explained every lab test clearly.",
      },
      {
        patient_name: "Vikram Deshmukh",
        treatment: "Full-Body Health Checkup",
        rating: 5,
        quote:
          "Super clean diagnostic centre in Electronic City Phase I. Affordable health packages, zero waiting time, and very polite staff.",
      },
      {
        patient_name: "Divya Krishnan",
        treatment: "Thyroid & Diabetes Panel",
        rating: 5,
        quote:
          "Express 4-hour report delivery on WhatsApp saved me an extra trip before work. Easily a 5-star clinic and diagnostic lab in Doddathoguru.",
      },
    ];

    const insertTest = db.prepare(`
      INSERT INTO testimonials (patient_name, treatment, rating, quote, is_active)
      VALUES (?, ?, ?, ?, 1)
    `);
    for (const t of seedTestimonials) {
      insertTest.run(t.patient_name, t.treatment, t.rating, t.quote);
    }
  }

  const apptCount = db.prepare("SELECT COUNT(*) as count FROM appointments").get() as {
    count: number;
  };
  if (apptCount.count === 0) {
    const depts = db.prepare("SELECT id, name FROM departments").all() as Array<{
      id: number;
      name: string;
    }>;
    const docs = db.prepare("SELECT id, name, department_id FROM doctors").all() as Array<{
      id: number;
      name: string;
      department_id: number | null;
    }>;

    const findDept = (name: string) => depts.find((d) => d.name.includes(name)) || depts[0];
    const findDoc = (name: string) => docs.find((d) => d.name.includes(name)) || docs[0];

    const today = new Date();
    const offsetDate = (days: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + days);
      return d.toISOString().slice(0, 10);
    };

    const seedAppts = [
      {
        ref: "APT-2026-1001",
        patient_name: "Anitha Rao",
        age: 34,
        gender: "Female",
        mobile_number: "+91 98450 11234",
        email: "anitha.rao@example.com",
        dept: findDept("Home Blood"),
        doc: findDoc("Priya"),
        preferred_date: offsetDate(1),
        preferred_time: "06:30 AM (Home Collection)",
        reason: "Fasting blood sugar, lipid profile, and thyroid home sample collection in Neeladri Nagar.",
        status: "Pending",
        admin_notes: "",
        created_offset: "-0 days",
      },
      {
        ref: "APT-2026-1002",
        patient_name: "Rohan Verma",
        age: 29,
        gender: "Male",
        mobile_number: "+91 99001 44556",
        email: "rohan.v@example.com",
        dept: findDept("General Physician"),
        doc: findDoc("Rajesh"),
        preferred_date: offsetDate(0),
        preferred_time: "08:00 PM",
        reason: "Evening clinic consultation for fever and throat pain after office hours.",
        status: "Approved",
        admin_notes: "Evening 8:00 PM slot confirmed with Dr. Rajesh.",
        created_offset: "-1 days",
      },
      {
        ref: "APT-2026-1003",
        patient_name: "Venkatesh Murthy",
        age: 58,
        gender: "Male",
        mobile_number: "+91 97400 77889",
        email: "v.murthy@example.com",
        dept: findDept("Diabetes"),
        doc: findDoc("Ananya"),
        preferred_date: offsetDate(-1),
        preferred_time: "09:30 AM",
        reason: "Quarterly HbA1c, kidney panel, and blood pressure follow-up.",
        status: "Completed",
        admin_notes: "Express report delivered on WhatsApp within 4 hours.",
        created_offset: "-2 days",
      },
      {
        ref: "APT-2026-1004",
        patient_name: "Sneha Hegde",
        age: 31,
        gender: "Female",
        mobile_number: "+91 96112 33445",
        email: "sneha.hegde@example.com",
        dept: findDept("Preventive"),
        doc: findDoc("Karthik"),
        preferred_date: offsetDate(1),
        preferred_time: "07:30 AM",
        reason: "Complete master health checkup with Vitamin D and B12 panel.",
        status: "Approved",
        admin_notes: "Fasting instructions shared via WhatsApp.",
        created_offset: "-3 days",
      },
      {
        ref: "APT-2026-1005",
        patient_name: "Prashanth Gowda",
        age: 42,
        gender: "Male",
        mobile_number: "+91 98862 55441",
        email: "p.gowda@example.com",
        dept: findDept("Pathology"),
        doc: findDoc("Priya"),
        preferred_date: offsetDate(2),
        preferred_time: "07:00 AM (Home Collection)",
        reason: "CBC, liver function test, and dengue screening blood test.",
        status: "Pending",
        admin_notes: "",
        created_offset: "-1 days",
      },
      {
        ref: "APT-2026-1006",
        patient_name: "Kavitha Menon",
        age: 64,
        gender: "Female",
        mobile_number: "+91 97316 00112",
        email: "kavitha.m@example.com",
        dept: findDept("Women, Child"),
        doc: findDoc("Rajesh"),
        preferred_date: offsetDate(-2),
        preferred_time: "11:00 AM",
        reason: "Senior wellness checkup and anemia blood test.",
        status: "Rejected",
        admin_notes: "Patient requested rescheduling to next Monday.",
        created_offset: "-4 days",
      },
    ];

    const insertAppt = db.prepare(`
      INSERT INTO appointments (
        reference_code, patient_name, age, gender, mobile_number, email,
        department_id, department_name, doctor_id, doctor_name,
        preferred_date, preferred_time, reason, status, admin_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))
    `);

    for (const a of seedAppts) {
      insertAppt.run(
        a.ref,
        a.patient_name,
        a.age,
        a.gender,
        a.mobile_number,
        a.email,
        a.dept?.id ?? null,
        a.dept?.name ?? "General Medicine",
        a.doc?.id ?? null,
        a.doc?.name ?? "Any Available Specialist",
        a.preferred_date,
        a.preferred_time,
        a.reason,
        a.status,
        a.admin_notes,
        a.created_offset,
        a.created_offset
      );
    }
  }
}

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const row = db.prepare("SELECT * FROM site_settings WHERE id = 1").get() as Record<
    string,
    unknown
  >;
  return {
    id: Number(row.id),
    clinic_name: String(row.clinic_name),
    tagline: String(row.tagline),
    logo_text: String(row.logo_text),
    hero_badge: String(row.hero_badge),
    hero_title: String(row.hero_title),
    hero_subtitle: String(row.hero_subtitle),
    hero_cta_text: String(row.hero_cta_text),
    hero_image: String(row.hero_image),
    stat_patients: String(row.stat_patients),
    stat_doctors: String(row.stat_doctors),
    stat_experience: String(row.stat_experience),
    stat_rating: String(row.stat_rating),
    about_title: String(row.about_title),
    about_subtitle: String(row.about_subtitle),
    about_description: String(row.about_description),
    about_mission: String(row.about_mission),
    about_image: String(row.about_image),
    why_choose_us: parseJsonArray<WhyChooseUsItem>(row.why_choose_us, []),
    address_line: String(row.address_line),
    city_state_zip: String(row.city_state_zip),
    phone: String(row.phone),
    emergency_phone: String(row.emergency_phone),
    email: String(row.email),
    whatsapp_number: String(row.whatsapp_number),
    working_hours_weekdays: String(row.working_hours_weekdays),
    working_hours_saturday: String(row.working_hours_saturday),
    working_hours_sunday: String(row.working_hours_sunday),
    maps_query: String(row.maps_query),
    maps_embed_url: String(row.maps_embed_url),
    seo_title: String(row.seo_title),
    seo_description: String(row.seo_description),
    seo_keywords: String(row.seo_keywords),
    google_analytics_id: String(row.google_analytics_id || ""),
    google_search_console_id: String(row.google_search_console_id || ""),
    facebook_url: String(row.facebook_url || ""),
    instagram_url: String(row.instagram_url || ""),
    linkedin_url: String(row.linkedin_url || ""),
    twitter_url: String(row.twitter_url || ""),
    updated_at: String(row.updated_at),
  };
}

export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const db = getDb();
  const allowedKeys = [
    "clinic_name",
    "tagline",
    "logo_text",
    "hero_badge",
    "hero_title",
    "hero_subtitle",
    "hero_cta_text",
    "hero_image",
    "stat_patients",
    "stat_doctors",
    "stat_experience",
    "stat_rating",
    "about_title",
    "about_subtitle",
    "about_description",
    "about_mission",
    "about_image",
    "why_choose_us",
    "address_line",
    "city_state_zip",
    "phone",
    "emergency_phone",
    "email",
    "whatsapp_number",
    "working_hours_weekdays",
    "working_hours_saturday",
    "working_hours_sunday",
    "maps_query",
    "maps_embed_url",
    "seo_title",
    "seo_description",
    "seo_keywords",
    "google_analytics_id",
    "google_search_console_id",
    "facebook_url",
    "instagram_url",
    "linkedin_url",
    "twitter_url",
  ] as const;

  const assignments: string[] = [];
  const values: unknown[] = [];

  for (const key of allowedKeys) {
    if (patch[key] !== undefined) {
      assignments.push(`${key} = ?`);
      if (key === "why_choose_us") {
        values.push(JSON.stringify(patch[key]));
      } else {
        values.push(patch[key]);
      }
    }
  }

  if (assignments.length > 0) {
    assignments.push("updated_at = datetime('now')");
    const sql = `UPDATE site_settings SET ${assignments.join(", ")} WHERE id = 1`;
    db.prepare(sql).run(...values);
  }

  return getSiteSettings();
}

export function getDepartments(activeOnly = false): Department[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM departments WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM departments ORDER BY sort_order ASC, id ASC";
  const rows = db.prepare(sql).all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    short_description: String(r.short_description),
    description: String(r.description),
    icon: String(r.icon),
    features: parseJsonArray<string>(r.features, []),
    is_active: Number(r.is_active),
    sort_order: Number(r.sort_order),
    created_at: String(r.created_at),
  }));
}

export function createDepartment(data: {
  name: string;
  short_description: string;
  description: string;
  icon: string;
  features: string[];
  is_active: boolean;
  sort_order: number;
}): Department {
  const db = getDb();
  const baseSlug = slugify(data.name) || "department";
  const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  const existing = db
    .prepare("SELECT id FROM departments WHERE slug = ?")
    .get(baseSlug);
  const finalSlug = existing ? uniqueSlug : baseSlug;

  const result = db
    .prepare(`
      INSERT INTO departments (name, slug, short_description, description, icon, features, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.name,
      finalSlug,
      data.short_description,
      data.description,
      data.icon,
      JSON.stringify(data.features),
      data.is_active ? 1 : 0,
      data.sort_order
    );

  return getDepartments(false).find((d) => d.id === Number(result.lastInsertRowid))!;
}

export function updateDepartment(
  id: number,
  data: {
    name: string;
    short_description: string;
    description: string;
    icon: string;
    features: string[];
    is_active: boolean;
    sort_order: number;
  }
): Department | null {
  const db = getDb();
  const res = db
    .prepare(`
      UPDATE departments
      SET name = ?, short_description = ?, description = ?, icon = ?, features = ?, is_active = ?, sort_order = ?
      WHERE id = ?
    `)
    .run(
      data.name,
      data.short_description,
      data.description,
      data.icon,
      JSON.stringify(data.features),
      data.is_active ? 1 : 0,
      data.sort_order,
      id
    );
  if (res.changes === 0) return null;
  return getDepartments(false).find((d) => d.id === id) || null;
}

export function deleteDepartment(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM departments WHERE id = ?").run(id);
  return res.changes > 0;
}

export function getDoctors(activeOnly = false, departmentId?: number): Doctor[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (activeOnly) {
    conditions.push("doc.is_active = 1");
  }
  if (departmentId) {
    conditions.push("doc.department_id = ?");
    params.push(departmentId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(`
      SELECT doc.*, dep.name AS department_name
      FROM doctors doc
      LEFT JOIN departments dep ON doc.department_id = dep.id
      ${where}
      ORDER BY doc.id ASC
    `)
    .all(...params) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    specialty: String(r.specialty),
    department_id: r.department_id !== null ? Number(r.department_id) : null,
    department_name: r.department_name ? String(r.department_name) : "General Care",
    qualification: String(r.qualification),
    experience_years: Number(r.experience_years),
    bio: String(r.bio),
    photo_url: String(r.photo_url),
    consultation_days: String(r.consultation_days),
    consultation_hours: String(r.consultation_hours),
    is_active: Number(r.is_active),
    created_at: String(r.created_at),
  }));
}

export function createDoctor(data: {
  name: string;
  specialty: string;
  department_id: number;
  qualification: string;
  experience_years: number;
  bio: string;
  photo_url: string;
  consultation_days: string;
  consultation_hours: string;
  is_active: boolean;
}): Doctor {
  const db = getDb();
  const baseSlug = slugify(data.name) || "doctor";
  const existing = db.prepare("SELECT id FROM doctors WHERE slug = ?").get(baseSlug);
  const finalSlug = existing
    ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
    : baseSlug;

  const res = db
    .prepare(`
      INSERT INTO doctors (
        name, slug, specialty, department_id, qualification, experience_years,
        bio, photo_url, consultation_days, consultation_hours, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.name,
      finalSlug,
      data.specialty,
      data.department_id,
      data.qualification,
      data.experience_years,
      data.bio,
      data.photo_url,
      data.consultation_days,
      data.consultation_hours,
      data.is_active ? 1 : 0
    );

  return getDoctors(false).find((d) => d.id === Number(res.lastInsertRowid))!;
}

export function updateDoctor(
  id: number,
  data: {
    name: string;
    specialty: string;
    department_id: number;
    qualification: string;
    experience_years: number;
    bio: string;
    photo_url: string;
    consultation_days: string;
    consultation_hours: string;
    is_active: boolean;
  }
): Doctor | null {
  const db = getDb();
  const res = db
    .prepare(`
      UPDATE doctors
      SET name = ?, specialty = ?, department_id = ?, qualification = ?,
          experience_years = ?, bio = ?, photo_url = ?, consultation_days = ?,
          consultation_hours = ?, is_active = ?
      WHERE id = ?
    `)
    .run(
      data.name,
      data.specialty,
      data.department_id,
      data.qualification,
      data.experience_years,
      data.bio,
      data.photo_url,
      data.consultation_days,
      data.consultation_hours,
      data.is_active ? 1 : 0,
      id
    );
  if (res.changes === 0) return null;
  return getDoctors(false).find((d) => d.id === id) || null;
}

export function deleteDoctor(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM doctors WHERE id = ?").run(id);
  return res.changes > 0;
}

export function getTestimonials(activeOnly = false): Testimonial[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM testimonials WHERE is_active = 1 ORDER BY id DESC"
    : "SELECT * FROM testimonials ORDER BY id DESC";
  const rows = db.prepare(sql).all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    patient_name: String(r.patient_name),
    treatment: String(r.treatment),
    rating: Number(r.rating),
    quote: String(r.quote),
    is_active: Number(r.is_active),
    created_at: String(r.created_at),
  }));
}

export function createTestimonial(data: {
  patient_name: string;
  treatment: string;
  rating: number;
  quote: string;
  is_active: boolean;
}): Testimonial {
  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO testimonials (patient_name, treatment, rating, quote, is_active) VALUES (?, ?, ?, ?, ?)"
    )
    .run(data.patient_name, data.treatment, data.rating, data.quote, data.is_active ? 1 : 0);

  return getTestimonials(false).find((t) => t.id === Number(res.lastInsertRowid))!;
}

export function deleteTestimonial(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM testimonials WHERE id = ?").run(id);
  return res.changes > 0;
}

export function createAppointment(data: {
  patient_name: string;
  age: number;
  gender: string;
  mobile_number: string;
  email: string;
  department_id: number;
  doctor_id: number | null;
  preferred_date: string;
  preferred_time: string;
  reason: string;
}): Appointment {
  const db = getDb();

  const deptRow = db
    .prepare("SELECT id, name FROM departments WHERE id = ?")
    .get(data.department_id) as { id: number; name: string } | undefined;
  if (!deptRow) {
    throw new Error("Selected department does not exist");
  }

  let doctorName = "Any Available Specialist";
  let doctorId: number | null = null;
  if (data.doctor_id) {
    const docRow = db
      .prepare("SELECT id, name FROM doctors WHERE id = ?")
      .get(data.doctor_id) as { id: number; name: string } | undefined;
    if (docRow) {
      doctorId = docRow.id;
      doctorName = docRow.name;
    }
  }

  const year = new Date().getFullYear();
  const countRow = db.prepare("SELECT COALESCE(MAX(id), 0) as max_id FROM appointments").get() as {
    max_id: number;
  };
  const nextSeq = 1001 + Number(countRow.max_id);
  const referenceCode = `APT-${year}-${nextSeq}`;

  const res = db
    .prepare(`
      INSERT INTO appointments (
        reference_code, patient_name, age, gender, mobile_number, email,
        department_id, department_name, doctor_id, doctor_name,
        preferred_date, preferred_time, reason, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
    `)
    .run(
      referenceCode,
      data.patient_name,
      data.age,
      data.gender,
      data.mobile_number,
      data.email.toLowerCase(),
      deptRow.id,
      deptRow.name,
      doctorId,
      doctorName,
      data.preferred_date,
      data.preferred_time,
      data.reason
    );

  return getAppointmentById(Number(res.lastInsertRowid))!;
}

export function getAppointments(filters?: {
  status?: string;
  department_id?: number;
  search?: string;
}): Appointment[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.status && filters.status !== "All") {
    conditions.push("status = ?");
    params.push(filters.status);
  }
  if (filters?.department_id) {
    conditions.push("department_id = ?");
    params.push(filters.department_id);
  }
  if (filters?.search && filters.search.trim().length > 0) {
    const q = `%${filters.search.trim()}%`;
    conditions.push(
      "(patient_name LIKE ? OR email LIKE ? OR mobile_number LIKE ? OR reference_code LIKE ? OR doctor_name LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM appointments ${where} ORDER BY created_at DESC, id DESC`)
    .all(...params) as Record<string, unknown>[];

  return rows.map(mapAppointmentRow);
}

export function getAppointmentById(id: number): Appointment | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapAppointmentRow(row) : null;
}

function mapAppointmentRow(r: Record<string, unknown>): Appointment {
  return {
    id: Number(r.id),
    reference_code: String(r.reference_code),
    patient_name: String(r.patient_name),
    age: Number(r.age),
    gender: String(r.gender) as Appointment["gender"],
    mobile_number: String(r.mobile_number),
    email: String(r.email),
    department_id: r.department_id !== null ? Number(r.department_id) : null,
    department_name: String(r.department_name),
    doctor_id: r.doctor_id !== null ? Number(r.doctor_id) : null,
    doctor_name: String(r.doctor_name),
    preferred_date: String(r.preferred_date),
    preferred_time: String(r.preferred_time),
    reason: String(r.reason),
    status: String(r.status) as AppointmentStatus,
    admin_notes: String(r.admin_notes || ""),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  };
}

export function updateAppointmentStatus(
  id: number,
  status: AppointmentStatus,
  adminNotes?: string
): Appointment | null {
  const db = getDb();
  const res =
    adminNotes !== undefined
      ? db
          .prepare(
            "UPDATE appointments SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?"
          )
          .run(status, adminNotes, id)
      : db
          .prepare(
            "UPDATE appointments SET status = ?, updated_at = datetime('now') WHERE id = ?"
          )
          .run(status, id);

  if (res.changes === 0) return null;
  return getAppointmentById(id);
}

export function deleteAppointment(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM appointments WHERE id = ?").run(id);
  return res.changes > 0;
}

export function getDashboardAnalytics(): DashboardAnalytics {
  const db = getDb();

  const totals = db
    .prepare(`
      SELECT
        COUNT(*) AS totalAppointments,
        COUNT(DISTINCT LOWER(email) || '|' || REPLACE(REPLACE(mobile_number, ' ', ''), '-', '')) AS totalUniquePatients,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pendingCount,
        SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) AS approvedCount,
        SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejectedCount,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completedCount
      FROM appointments
    `)
    .get() as Record<string, unknown>;

  const activeDoctorsRow = db
    .prepare("SELECT COUNT(*) as c FROM doctors WHERE is_active = 1")
    .get() as { c: number };
  const activeDeptsRow = db
    .prepare("SELECT COUNT(*) as c FROM departments WHERE is_active = 1")
    .get() as { c: number };

  const byDepartment = db
    .prepare(`
      SELECT department_name, COUNT(*) as count
      FROM appointments
      GROUP BY department_name
      ORDER BY count DESC
    `)
    .all() as Array<{ department_name: string; count: number }>;

  const recentTrend = db
    .prepare(`
      SELECT substr(created_at, 1, 10) as date, COUNT(*) as count
      FROM appointments
      GROUP BY substr(created_at, 1, 10)
      ORDER BY date ASC
      LIMIT 7
    `)
    .all() as Array<{ date: string; count: number }>;

  return {
    totalAppointments: Number(totals.totalAppointments || 0),
    totalUniquePatients: Number(totals.totalUniquePatients || 0),
    pendingCount: Number(totals.pendingCount || 0),
    approvedCount: Number(totals.approvedCount || 0),
    rejectedCount: Number(totals.rejectedCount || 0),
    completedCount: Number(totals.completedCount || 0),
    activeDoctors: Number(activeDoctorsRow.c || 0),
    activeDepartments: Number(activeDeptsRow.c || 0),
    byDepartment: byDepartment.map((r) => ({
      department_name: String(r.department_name),
      count: Number(r.count),
    })),
    recentTrend: recentTrend.map((r) => ({
      date: String(r.date),
      count: Number(r.count),
    })),
  };
}

export function verifyAdminCredentials(
  email: string,
  password: string
): { id: number; name: string; email: string; role: string } | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, email, password_hash, role FROM admins WHERE LOWER(email) = LOWER(?)")
    .get(email.trim()) as
    | { id: number; name: string; email: string; password_hash: string; role: string }
    | undefined;

  if (!row) return null;
  const valid = bcrypt.compareSync(password, row.password_hash);
  if (!valid) return null;

  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role),
  };
}
