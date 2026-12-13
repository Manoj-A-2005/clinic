import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  PhoneCall,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import {
  getGoogleMapsDirectionsUrl,
  getGoogleMapsEmbedUrl,
  getWhatsAppUrl,
} from "@/lib/seo";

export function GoogleMapSection({ settings }: { settings: SiteSettings }) {
  const embedUrl = getGoogleMapsEmbedUrl(settings);
  const directionsUrl = getGoogleMapsDirectionsUrl(settings);
  const whatsappUrl = getWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.clinic_name}, I would like directions / clinic details.`
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Contact Details Card */}
      <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col justify-between space-y-6">
        <div className="space-y-6">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700">
              Visit & Contact Us
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-3">
              {settings.clinic_name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Walk-in urgent care and scheduled specialist consultations available.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50">
              <MapPin className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Hospital Address</p>
                <p className="text-slate-600 mt-0.5">{settings.address_line}</p>
                <p className="text-slate-600">{settings.city_state_zip}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-brand-50/70 hover:bg-brand-50 transition-colors"
              >
                <Phone className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-brand-800 uppercase">
                    Reception
                  </p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {settings.phone}
                  </p>
                </div>
              </a>

              <a
                href={`tel:${settings.emergency_phone.replace(/[^\d+]/g, "")}`}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100/80 transition-colors"
              >
                <PhoneCall className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-mint-700 uppercase">
                    Home Sample Pickup
                  </p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {settings.emergency_phone}
                  </p>
                </div>
              </a>
            </div>

            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <Mail className="h-5 w-5 text-brand-600 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Email Desk</p>
                <p className="text-slate-600">{settings.email}</p>
              </div>
            </a>

            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-mint-50/70 border border-mint-100">
              <Clock className="h-5 w-5 text-mint-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-slate-900">Working Hours</p>
                <p className="text-slate-700 text-xs">{settings.working_hours_weekdays}</p>
                <p className="text-slate-700 text-xs">{settings.working_hours_saturday}</p>
                <p className="text-mint-800 font-medium text-xs">
                  {settings.working_hours_sunday}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-3 text-sm transition-colors"
          >
            <Navigation className="h-4 w-4" />
            Get Directions
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-mint-600 hover:bg-mint-700 text-white font-semibold px-4 py-3 text-sm transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Contact
          </a>
        </div>
      </div>

      {/* Google Maps Embed */}
      <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-slate-200 shadow-soft bg-slate-100 min-h-[380px] lg:min-h-[480px] relative">
        <iframe
          title={`Google Maps location for ${settings.clinic_name}`}
          src={embedUrl}
          className="w-full h-full min-h-[380px] lg:min-h-[480px] border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}

