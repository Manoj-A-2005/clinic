import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MessageCircle,
  PhoneCall,
  Quote,
  ShieldCheck,
  Star,
} from "lucide-react";
import {
  getDepartments,
  getDoctors,
  getSiteSettings,
  getTestimonials,
} from "@/lib/db";
import { getWhatsAppUrl } from "@/lib/seo";
import { MedicalIcon } from "@/components/MedicalIcon";
import { GoogleMapSection } from "@/components/GoogleMapSection";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const departments = getDepartments(true);
  const doctors = getDoctors(true);
  const testimonials = getTestimonials(true);

  return (
    <div className="bg-white">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0">
          <img
            src={settings.hero_image || "/images/hero-clinic.jpg"}
            alt={`${settings.clinic_name} medical reception and care team`}
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-hero-overlay" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-6 text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 text-xs sm:text-sm font-medium text-mint-200">
              <ShieldCheck className="h-4 w-4 text-mint-300" />
              <span>{settings.hero_badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              {settings.hero_title}
            </h1>

            <p className="text-base sm:text-lg text-slate-100/95 leading-relaxed">
              {settings.hero_subtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Link
                href="/appointment"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold px-6 py-3.5 text-sm sm:text-base shadow-lg shadow-mint-500/25 transition-all"
              >
                <CalendarCheck className="h-5 w-5" />
                {settings.hero_cta_text || "Book an Appointment"}
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white font-semibold px-6 py-3.5 text-sm sm:text-base transition-all"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-brand-100">
              <a
                href={`tel:${settings.emergency_phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <PhoneCall className="h-4 w-4 text-mint-300" />
                <span>Call / Helpline: {settings.phone}</span>
              </a>
              <a
                href={getWhatsAppUrl(
                  settings.whatsapp_number,
                  `Hello ${settings.clinic_name}, I would like to book an appointment or home sample collection.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-mint-300" />
                <span>WhatsApp Reports & Booking</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="relative z-10 -mt-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl bg-white border border-slate-200/80 shadow-soft p-5 sm:p-7">
          <div className="text-center sm:text-left sm:px-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-700">
              {settings.stat_patients}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              Consultations & Lab Tests
            </p>
          </div>
          <div className="text-center sm:text-left sm:px-3 border-l border-slate-100">
            <p className="text-2xl sm:text-3xl font-extrabold text-mint-600">
              {settings.stat_doctors}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              Express Lab Reports
            </p>
          </div>
          <div className="text-center sm:text-left sm:px-3 lg:border-l border-slate-100">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-700">
              {settings.stat_experience}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              Open Daily (Home Pickup 6 AM)
            </p>
          </div>
          <div className="text-center sm:text-left sm:px-3 border-l border-slate-100">
            <p className="text-2xl sm:text-3xl font-extrabold text-mint-600">
              {settings.stat_rating}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
              Verified Patient Rating
            </p>
          </div>
        </div>
      </section>

      {/* 2. About Us Section */}
      <section id="about" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-soft border border-slate-100">
              <img
                src={settings.about_image || "/images/about-facility.jpg"}
                alt="Modern consultation and diagnostic suite"
                className="w-full h-[340px] sm:h-[440px] object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-md border border-slate-100 max-w-xs">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-mint-100 text-mint-700 flex items-center justify-center shrink-0">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Patient Promise
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      Minimal Wait Times & Personal Attention
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700">
              {settings.about_subtitle || "About Our Clinic"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {settings.about_title}
            </h2>
            <p className="text-slate-600 leading-relaxed text-base">
              {settings.about_description}
            </p>
            {settings.about_mission && (
              <div className="rounded-2xl bg-mint-50/70 border border-mint-200/80 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-mint-800 mb-1">
                  Our Mission
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {settings.about_mission}
                </p>
              </div>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-3 text-sm transition-colors"
              >
                Learn More About Us
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/appointment"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 hover:border-brand-300 bg-white text-slate-800 font-semibold px-5 py-3 text-sm transition-colors"
              >
                Schedule a Visit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Medical Services */}
      <section id="services" className="py-16 sm:py-24 bg-medical-gradient border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-mint-100 text-mint-800">
                Our Medical Services
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Comprehensive Specialties Under One Roof
              </h2>
              <p className="text-slate-600">
                Personalized outpatient consultations, diagnostic imaging, and preventive health programs tailored to every age group.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800 shrink-0"
            >
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => (
              <article
                key={dept.id}
                className="group rounded-3xl bg-white border border-slate-200/80 hover:border-brand-300 p-6 sm:p-7 shadow-card hover:shadow-soft transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-2xl bg-brand-50 group-hover:bg-brand-600 text-brand-600 group-hover:text-white flex items-center justify-center transition-colors">
                    <MedicalIcon name={dept.icon} className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{dept.name}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {dept.short_description}
                  </p>
                  {dept.features.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {dept.features.slice(0, 3).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 text-xs text-slate-600"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-mint-600 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/appointment?departmentId=${dept.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Book {dept.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Healthcare Designed Around Your Comfort & Recovery
          </h2>
          <p className="text-slate-600">
            We combine clinical rigor with warm hospitality so patients feel heard, safe, and supported at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {settings.why_choose_us.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-slate-50/70 border border-slate-200/70 hover:bg-white hover:shadow-soft p-6 transition-all space-y-3"
            >
              <div className="h-12 w-12 rounded-2xl bg-mint-100 text-mint-700 flex items-center justify-center">
                <MedicalIcon name={item.icon} className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Doctors & Medical Team */}
      <section id="doctors" className="py-16 sm:py-24 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800">
                Doctors & Medical Team
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Meet Our Dedicated Specialists
              </h2>
              <p className="text-slate-600">
                Consult directly with experienced physicians who take the time to listen and tailor treatments for you.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800 shrink-0"
            >
              View Full Medical Team
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.slice(0, 4).map((doc) => (
              <article
                key={doc.id}
                className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-card hover:shadow-soft transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/4] bg-brand-50 overflow-hidden relative">
                    <img
                      src={doc.photo_url}
                      alt={`${doc.name} - ${doc.specialty}`}
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute bottom-3 left-3 inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/95 text-brand-800 shadow-sm">
                      {doc.experience_years}+ Yrs Exp
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-semibold text-mint-700 uppercase tracking-wide">
                      {doc.department_name}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">{doc.name}</h3>
                    <p className="text-sm font-medium text-brand-700">
                      {doc.specialty}
                    </p>
                    <p className="text-xs text-slate-500">{doc.qualification}</p>
                    <p className="text-xs text-slate-600 line-clamp-3 pt-1">
                      {doc.bio}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-mint-600 shrink-0" />
                    <span>
                      {doc.consultation_days} • {doc.consultation_hours}
                    </span>
                  </div>
                  <Link
                    href={`/appointment?doctorId=${doc.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white font-semibold px-4 py-2.5 text-xs transition-colors"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Book Appointment
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Patient Testimonials */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-mint-100 text-mint-800">
            Patient Stories
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Trusted by Families Across Our Community
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.slice(0, 4).map((t) => (
            <div
              key={t.id}
              className="rounded-3xl bg-white border border-slate-200/80 shadow-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-brand-200" />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="text-sm font-bold text-slate-900">{t.patient_name}</p>
                <p className="text-xs text-mint-700 font-medium">{t.treatment}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Appointment Banner CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-gradient-to-r from-brand-800 via-brand-700 to-mint-700 text-white p-8 sm:p-12 shadow-soft flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Need a Consultation Today? Book Your Visit in Minutes.
            </h2>
            <p className="text-brand-100 text-sm sm:text-base">
              Choose your preferred department, specialist doctor, and convenient time slot online — no long phone queues.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <Link
              href="/appointment"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-brand-800 hover:bg-brand-50 font-bold px-6 py-3.5 text-sm shadow-sm transition-colors"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Appointment Now
            </Link>
            <a
              href={getWhatsAppUrl(
                settings.whatsapp_number,
                `Hello ${settings.clinic_name}, I would like to book an appointment.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-mint-500 hover:bg-mint-400 text-white font-bold px-6 py-3.5 text-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Desk
            </a>
          </div>
        </div>
      </section>

      {/* 8. Contact & Google Maps */}
      <section className="py-12 sm:py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <GoogleMapSection settings={settings} />
        </div>
      </section>
    </div>
  );
}

