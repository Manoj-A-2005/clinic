"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/seo";

export function FloatingWhatsApp({
  whatsappNumber,
  clinicName,
}: {
  whatsappNumber: string;
  clinicName: string;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || !whatsappNumber) {
    return null;
  }

  return (
    <a
      href={getWhatsAppUrl(
        whatsappNumber,
        `Hello ${clinicName}, I would like to book an appointment or ask a medical inquiry.`
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with clinic on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-mint-600 hover:bg-mint-700 text-white px-4 py-3 shadow-lg shadow-mint-600/30 transition-all hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline text-sm font-semibold">WhatsApp Care</span>
    </a>
  );
}

