"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "yb_gdpr_consent_v1";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      // Ignore
    }
  }, []);

  const accept = (choice: "all" | "essential") => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, at: new Date().toISOString() }));
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Privacy and cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 rounded-2xl border border-[#242936] bg-[#12151C] p-4 shadow-card"
    >
      <p className="text-xs text-slate-300 leading-relaxed">
        We use essential cookies for authentication and your cart, plus optional analytics if you
        consent. Read our{" "}
        <Link href="/privacy" className="font-semibold text-brand-600 underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => accept("essential")}
          className="rounded-xl border border-[#242936] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-[#0B0D11]"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => accept("all")}
          className="rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
