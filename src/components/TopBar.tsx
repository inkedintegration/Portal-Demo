import { PRACTICE_LINKS } from "../data/serenityData";

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E0D8] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#portal-preview"
          className="font-editorial text-2xl font-semibold tracking-tight text-[#0D162C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D4C82]"
        >
          Hometown Serenity
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          <a
            href="#portal-preview"
            className="text-sm font-medium text-[#5C606B] transition-colors hover:text-[#0D162C] whitespace-nowrap shrink-0"
          >
            Your Portal
          </a>
          <a
            href="#place-to-come-back"
            className="text-sm font-medium text-[#5C606B] transition-colors hover:text-[#0D162C] whitespace-nowrap shrink-0"
          >
            Why It Works
          </a>
          <a
            href="#sanctuary-membership"
            className="text-sm font-medium text-[#5C606B] transition-colors hover:text-[#0D162C] whitespace-nowrap shrink-0"
          >
            Sanctuary Membership
          </a>
          <a
            href={PRACTICE_LINKS.squareBooking}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#5C606B] transition-colors hover:text-[#0D162C] whitespace-nowrap shrink-0"
          >
            Offerings &amp; Pricing
          </a>
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="shrink-0">
          <a
            href={PRACTICE_LINKS.discoveryCall}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg bg-[#6D4C82] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#583B6B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4C82]"
          >
            Book Discovery Call
          </a>
        </div>
      </div>
    </header>
  );
}
