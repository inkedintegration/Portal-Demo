import { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { PORTAL_BENEFIT_PILLARS, PRACTICE_INFO, PRACTICE_LINKS } from "../data/serenityData";

// Target: 11:59:59 PM Central Standard Time (UTC-6) on December 31, 2026
const FOUNDING_DEADLINE_MS = new Date("2026-12-31T23:59:59-06:00").getTime();

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function getTimeRemaining(): TimeRemaining {
  const diff = FOUNDING_DEADLINE_MS - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, expired: false };
}

export function SanctuaryMembershipSection() {
  const [countdown, setCountdown] = useState<TimeRemaining>(() => getTimeRemaining());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className="space-y-16 pb-8">
      {/* 4 Relatable Pillars: Having a Place to Come Back To */}
      <section
        id="place-to-come-back"
        className="mx-auto max-w-[1360px] px-4 pt-6 sm:px-6 lg:px-10"
      >
        <div className="border-t border-[#E5E0D8] pt-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#6D4C82]">
              Private Access Benefits
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#0D162C] md:text-4xl">
              A steady place to come back to, without joining a club or buying another course.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5C606B]">
              Real shifts happen in ordinary moments, like Tuesday morning before a meeting or Thursday night when your mind won&rsquo;t slow down. Your portal keeps everyday habits and positive reinforcement at your fingertips.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {PORTAL_BENEFIT_PILLARS.map((pillar) => (
              <article
                key={pillar.number}
                className="rounded-2xl border border-[#E5E0D8] bg-white p-6 md:p-7"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-editorial text-2xl font-semibold text-[#0D162C]">
                    {pillar.title}
                  </h3>
                  <span className="font-mono text-xs text-[#6D4C82] tabular-nums">
                    {pillar.number}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#6D4C82]">{pillar.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#5C606B]">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Serenity Sanctuary Membership Intro, Welcome Letter & Founding Member Countdown */}
      <section
        id="sanctuary-membership"
        className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10"
      >
        <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] bg-white">
          <div className="grid lg:grid-cols-12">
            {/* Left: Welcome Letter & CTAs */}
            <div className="p-8 md:p-12 lg:col-span-7">
              <p className="text-xs font-medium text-[#6D4C82]">
                The Serenity Sanctuary Membership
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold leading-[1.15] text-[#0D162C] md:text-5xl">
                You don&rsquo;t need more information. You need a place to keep coming back to.
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#5C606B] md:text-base">
                <p className="font-medium text-[#0D162C]">Friend,</p>
                <p>
                  Most people who find their way here aren&rsquo;t short on podcasts, saved posts, or good advice. What&rsquo;s usually missing is a calm, familiar corner you can return to when life gets loud, without having to start over from scratch every Monday.
                </p>
                <p>
                  That&rsquo;s why I built this space the way I did. There is no noisy group feed to keep up with and no rigid checklist hanging over your head, just your personalized recordings, the check-ins we&rsquo;ve shared, and simple ways to reinforce your steadiness between our visits.
                </p>
                <p>
                  Whether we&rsquo;re working one-on-one or you&rsquo;re stepping inside the Sanctuary Membership to stay anchored all year long, everything stays right here, waiting whenever you need a reset.
                </p>
                <p className="pt-2 font-editorial text-xl italic text-[#0D162C]">
                  Warmly, Ashley Romero, CHt, CAHA
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E5E0D8] pt-6">
                <a
                  href={PRACTICE_LINKS.squareBooking}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6D4C82] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#583B6B] whitespace-nowrap"
                >
                  <span>Join / View Offerings</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PRACTICE_LINKS.discoveryCall}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-5 py-3 text-xs font-semibold text-[#0D162C] transition-colors hover:border-[#6D4C82] hover:text-[#6D4C82] whitespace-nowrap"
                >
                  <span>Book a Discovery Call</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PRACTICE_LINKS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-white px-4 py-3 text-xs font-medium text-[#5C606B] transition-colors hover:text-[#0D162C] whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#6D4C82]" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right: Midnight Sanctuary Founding Member Countdown */}
            <div className="flex flex-col justify-between bg-[#0D162C] p-8 text-white md:p-10 lg:col-span-5">
              <div>
                <img
                  src="/assets/aistudio/IMG_4181_9b041370.png"
                  alt="Hometown Serenity floral emblem"
                  referrerPolicy="no-referrer"
                  className="h-28 w-auto object-contain"
                />
                <p className="mt-6 text-sm leading-relaxed text-[#E7DCF0]">
                  ✦ Founding Member pricing closes December 31 at 11:59 PM Central. Lock in your rate before it goes to standard.
                </p>

                <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-5">
                  <p className="text-xs font-medium text-[#B49ACA]">
                    Founding Member Window Closes · Dec 31, 2026 at 11:59 PM Central
                  </p>

                  {countdown.expired ? (
                    <p className="mt-4 font-mono text-lg font-semibold text-white">
                      Founding Member window has closed.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-4 gap-3 text-center">
                      <div className="rounded-lg border border-white/10 bg-[#0D162C]/60 py-3">
                        <span className="block font-mono text-2xl font-semibold text-white tabular-nums md:text-3xl">
                          {pad(countdown.days)}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-300">Days</span>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-[#0D162C]/60 py-3">
                        <span className="block font-mono text-2xl font-semibold text-white tabular-nums md:text-3xl">
                          {pad(countdown.hours)}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-300">Hours</span>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-[#0D162C]/60 py-3">
                        <span className="block font-mono text-2xl font-semibold text-white tabular-nums md:text-3xl">
                          {pad(countdown.minutes)}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-300">Min</span>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-[#0D162C]/60 py-3">
                        <span className="block font-mono text-2xl font-semibold text-white tabular-nums md:text-3xl">
                          {pad(countdown.seconds)}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-300">Sec</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 border-t border-white/15 pt-5">
                <p className="text-xs text-slate-300">
                  {PRACTICE_INFO.location}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={PRACTICE_LINKS.squareBooking}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#B49ACA] px-4 py-2 text-xs font-semibold text-[#0D162C] transition-colors hover:bg-white whitespace-nowrap"
                  >
                    <span>Lock Founding Rate</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing Section */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="rounded-2xl border border-[#E5E0D8] bg-[#EFF1EC] p-8 md:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#6D4C82]">
                Tools for life
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#0D162C] md:text-4xl">
                The work doesn&rsquo;t stop when the session ends.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C606B] md:text-base">
                The work doesn&rsquo;t stop because the program ends. Your recordings stay yours, your daily habits stick around, and we build internal alignment over external dependency. Book a complimentary discovery call whenever you&rsquo;re ready.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <a
                href={PRACTICE_LINKS.discoveryCall}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#6D4C82] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#583B6B] whitespace-nowrap"
              >
                <span>Book Discovery Call</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={PRACTICE_LINKS.squareBooking}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4D8CD] bg-white px-5 py-3 text-xs font-semibold text-[#0D162C] transition-colors hover:border-[#6D4C82] hover:text-[#6D4C82] whitespace-nowrap"
              >
                <span>1:1 Sessions &amp; Pricing</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={PRACTICE_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4D8CD] bg-white px-4 py-3 text-xs font-medium text-[#0D162C] transition-colors hover:border-[#6D4C82] whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#6D4C82]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
