import { useState } from "react";
import { PortalDemo } from "./components/PortalDemo";
import { SanctuaryMembershipSection } from "./components/SanctuaryMembershipSection";
import { TopBar } from "./components/TopBar";
import { PRACTICE_INFO, PRACTICE_LINKS } from "./data/serenityData";
import { PortalTab } from "./types";

export default function App() {
  const [portalTab, setPortalTab] = useState<PortalTab>("home");

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1D26]">
      <TopBar />

      <main className="flex-1">
        <PortalDemo activeTab={portalTab} onSelectTab={setPortalTab} />
        <SanctuaryMembershipSection />
      </main>

      <footer className="mt-8 border-t border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-[1360px] space-y-5 px-6 py-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 text-xs text-[#5C606B] sm:flex-row sm:items-center">
            <div>
              <span className="font-semibold text-[#0D162C]">{PRACTICE_INFO.brand}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{PRACTICE_INFO.practitioner}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{PRACTICE_INFO.location}</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href={PRACTICE_LINKS.discoveryCall}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0D162C] hover:text-[#6D4C82] hover:underline"
              >
                Discovery Call
              </a>
              <a
                href={PRACTICE_LINKS.squareBooking}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0D162C] hover:text-[#6D4C82] hover:underline"
              >
                1:1 Sessions &amp; Pricing
              </a>
              <a
                href={PRACTICE_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0D162C] hover:text-[#6D4C82] hover:underline"
              >
                WhatsApp
              </a>
              <span>{PRACTICE_INFO.email}</span>
              <span className="font-mono tabular-nums">{PRACTICE_INFO.phone}</span>
            </div>
          </div>

          <p className="border-t border-[#F2EFE9] pt-4 text-[11px] leading-relaxed text-[#5C606B]">
            {PRACTICE_INFO.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
}
