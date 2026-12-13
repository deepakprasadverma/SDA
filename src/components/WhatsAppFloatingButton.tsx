import React from "react";
import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/config/brand";

export function WhatsAppFloatingButton() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp 24/7 Student Helpline"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#10B981] p-3.5 sm:px-4 sm:py-3 text-sm font-semibold text-white shadow-lg hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Support</span>
    </a>
  );
}
