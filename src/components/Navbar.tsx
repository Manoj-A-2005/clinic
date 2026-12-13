"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarCheck,
  Clock,
  Menu,
  MessageCircle,
  PhoneCall,
  Shield,
  X,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { getWhatsAppUrl } from "@/lib/seo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/doctors", label: "Doctors" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
      {/* Top Clinical Info Bar */}
      <div className="bg-brand-900 text-white text-xs py-2 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5 text-brand-100">
              <Clock className="h-3.5 w-3.5 text-mint-400" />
              {settings.working_hours_weekdays}
            </span>
            <a
              href={`tel:${settings.emergency_phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex items-center gap-1.5 font-medium text-mint-300 hover:text-white transition-colors"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Helpline & Home Collection: {settings.phone}
            </a>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={getWhatsAppUrl(
                settings.whatsapp_number,
                `Hello ${settings.clinic_name}, I would like to inquire about an appointment.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-mint-300 hover:text-white transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Desk
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-brand-200 hover:text-white transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav
        aria-label="Primary Navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4"
      >
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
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
          <div className="leading-tight">
            <span className="block font-bold text-lg text-slate-900 tracking-tight">
              {settings.logo_text || settings.clinic_name}
            </span>
            <span className="block text-[11px] font-medium text-mint-700 tracking-wide">
              {settings.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:text-brand-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-3">
          <a
            href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-brand-600 px-3 py-2 rounded-lg transition-colors"
          >
            <PhoneCall className="h-4 w-4 text-brand-600" />
            <span>{settings.phone}</span>
          </a>
          <Link
            href="/appointment"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 shadow-sm shadow-brand-600/20 transition-all"
          >
            <CalendarCheck className="h-4 w-4" />
            Book Appointment
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Admin Dashboard
          </Link>
          <div className="pt-2 flex flex-col gap-2 border-t border-slate-100">
            <Link
              href="/appointment"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 text-white text-sm font-semibold px-4 py-3"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Appointment
            </Link>
            <a
              href={getWhatsAppUrl(
                settings.whatsapp_number,
                `Hello ${settings.clinic_name}, I would like to book an appointment.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-mint-600 text-white text-sm font-semibold px-4 py-3"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

