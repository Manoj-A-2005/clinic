"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
} from "lucide-react";
import type { Department, SiteSettings } from "@/lib/types";
import { getWhatsAppUrl } from "@/lib/seo";

export function Footer({
  settings,
  departments,
}: {
  settings: SiteSettings;
  departments: Department[];
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const socialLinks = [
    { name: "Facebook", url: settings.facebook_url },
    { name: "Instagram", url: settings.instagram_url },
    { name: "LinkedIn", url: settings.linkedin_url },
    { name: "X / Twitter", url: settings.twitter_url },
  ].filter((item) => item.url && item.url.startsWith("http"));

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-mint-500 flex items-center justify-center text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-white text-lg">
                  {settings.logo_text || settings.clinic_name}
                </p>
                <p className="text-xs text-mint-400">{settings.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {settings.clinic_name} delivers compassionate, evidence-based medical care,
              preventive diagnostics, and specialist consultations for individuals and families.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-brand-600 text-slate-200 hover:text-white transition-colors"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-mint-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-mint-400 transition-colors">
                  About Our Hospital
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-mint-400 transition-colors">
                  Medical Services
                </Link>
              </li>
              <li>
                <Link href="/doctors" className="hover:text-mint-400 transition-colors">
                  Doctors & Specialists
                </Link>
              </li>
              <li>
                <Link href="/appointment" className="hover:text-mint-400 transition-colors">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-mint-400 transition-colors">
                  Contact & Directions
                </Link>
              </li>
            </ul>
          </div>

          {/* Medical Departments */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Medical Departments
            </h3>
            <ul className="space-y-2.5 text-sm">
              {departments.slice(0, 6).map((dept) => (
                <li key={dept.id}>
                  <Link
                    href={`/appointment?departmentId=${dept.id}`}
                    className="hover:text-mint-400 transition-colors"
                  >
                    {dept.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3 text-sm">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Contact & Working Hours
            </h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-mint-400 shrink-0 mt-0.5" />
              <span>
                {settings.address_line}, {settings.city_state_zip}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-mint-400 shrink-0" />
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                className="hover:text-white transition-colors"
              >
                {settings.phone}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <PhoneCall className="h-4 w-4 text-rose-400 shrink-0" />
              <a
                href={`tel:${settings.emergency_phone.replace(/[^\d+]/g, "")}`}
                className="text-mint-300 hover:text-white font-medium transition-colors"
              >
                Home Pickup: {settings.emergency_phone}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-mint-400 shrink-0" />
              <a
                href={`mailto:${settings.email}`}
                className="hover:text-white transition-colors"
              >
                {settings.email}
              </a>
            </div>
            <div className="flex items-start gap-2.5 pt-1 text-xs text-slate-400">
              <Clock className="h-4 w-4 text-brand-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p>{settings.working_hours_weekdays}</p>
                <p>{settings.working_hours_saturday}</p>
                <p>{settings.working_hours_sunday}</p>
              </div>
            </div>
            <div className="pt-2">
              <a
                href={getWhatsAppUrl(
                  settings.whatsapp_number,
                  `Hello ${settings.clinic_name}, I have a question.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-mint-600 hover:bg-mint-500 text-white text-xs font-semibold px-3.5 py-2 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Message on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.clinic_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
            <Link href="/admin/login" className="hover:text-white transition-colors">
              Staff & Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

