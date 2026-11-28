import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Download,
  FileText,
  Headphones,
  Home,
  Lock,
  MessageCircle,
  MessageSquare,
  Package,
  Send,
} from "lucide-react";
import {
  INITIAL_CHECKLIST,
  INITIAL_REFLECTIONS,
  PRACTICE_INFO,
  PRACTICE_LINKS,
  TIMEZONE_SLOTS,
} from "../data/serenityData";
import { ChecklistItem, PortalTab, ReflectionNote } from "../types";
import { CalmAudioPlayer } from "./CalmAudioPlayer";

interface PortalDemoProps {
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
}

const TIMEZONE_OPTIONS = [
  { id: "HT", label: "Hawaii-Aleutian Time (HT)", offsetFromCDT: -5 },
  { id: "AKT", label: "Alaska Time (AKT)", offsetFromCDT: -3 },
  { id: "PT", label: "Pacific Time (PT)", offsetFromCDT: -2 },
  { id: "MT", label: "Mountain Time (MT)", offsetFromCDT: -1 },
  { id: "CT", label: "Central Time (CT)", offsetFromCDT: 0 },
  { id: "ET", label: "Eastern Time (ET)", offsetFromCDT: 1 },
  { id: "AT", label: "Atlantic Time (AT)", offsetFromCDT: 2 },
  { id: "UK", label: "London / UK (BST)", offsetFromCDT: 6 },
  { id: "CET", label: "Central European Time (CET)", offsetFromCDT: 7 },
  { id: "AET", label: "Australian Eastern Time (AET)", offsetFromCDT: 15 },
];

function shiftCdtString(cdtTime: string, offsetHours: number, tzId: string): string {
  const match = cdtTime.match(/^(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return `${cdtTime}`;
  let hour = Number(match[1]);
  const minutes = match[2];
  const period = match[3].toUpperCase();
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;

  const rawHour = hour + offsetHours;
  const dayNote = rawHour >= 24 ? " (+1 day)" : rawHour < 0 ? " (-1 day)" : "";
  let shifted = ((rawHour % 24) + 24) % 24;
  const nextPeriod = shifted >= 12 ? "PM" : "AM";
  shifted = shifted % 12 || 12;
  return `${shifted}:${minutes} ${nextPeriod} ${tzId}${dayNote}`;
}

export function PortalDemo({ activeTab, onSelectTab }: PortalDemoProps) {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [reflections, setReflections] = useState<ReflectionNote[]>(INITIAL_REFLECTIONS);
  const [noteInput, setNoteInput] = useState("");
  const [noteSubmittedToast, setNoteSubmittedToast] = useState(false);
  const [selectedHandout, setSelectedHandout] = useState<"prep" | "prompts" | null>(null);
  const [clientTz, setClientTz] = useState(TIMEZONE_OPTIONS[2]);
  const [reservedPreviewSlotId, setReservedPreviewSlotId] = useState<string | null>(null);
  const [showJoinDetails, setShowJoinDetails] = useState(false);
  const [calendarSavedId, setCalendarSavedId] = useState<string | null>(null);

  const noteToastTimerRef = useRef<number | null>(null);
  const calendarTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noteToastTimerRef.current !== null) window.clearTimeout(noteToastTimerRef.current);
      if (calendarTimerRef.current !== null) window.clearTimeout(calendarTimerRef.current);
    };
  }, []);

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const handleReflectionSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const newNote: ReflectionNote = {
      id: `note-${Date.now()}`,
      dateLabel: "Just now · Your private note",
      sender: "Jordan (Sample Client)",
      title: "Note for Ashley",
      body: trimmed,
      isPrivateToClient: true,
    };
    setReflections((prev) => [newNote, ...prev]);
    setNoteInput("");
    setNoteSubmittedToast(true);
    if (noteToastTimerRef.current !== null) window.clearTimeout(noteToastTimerRef.current);
    noteToastTimerRef.current = window.setTimeout(() => setNoteSubmittedToast(false), 3200);
  };

  const downloadIcsInvite = (title: string, id: string) => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Hometown Serenity//Client Portal Demo//EN",
      "BEGIN:VEVENT",
      `SUMMARY:Hometown Serenity - ${title}`,
      "DTSTART:20261023T153000Z",
      "DTEND:20261023T163000Z",
      "DESCRIPTION:Private session with Ashley Romero, CHt, CAHA.",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hometown-serenity-session.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCalendarSavedId(id);
    if (calendarTimerRef.current !== null) window.clearTimeout(calendarTimerRef.current);
    calendarTimerRef.current = window.setTimeout(() => setCalendarSavedId(null), 2600);
  };

  const navTabs: Array<{ id: PortalTab; label: string; icon: typeof Home }> = [
    { id: "home", label: "Home", icon: Home },
    { id: "sessions", label: "My Sessions", icon: Calendar },
    { id: "audio", label: "Audio Library", icon: Headphones },
    { id: "messages", label: "Forms & Resources", icon: MessageSquare },
    { id: "packages", label: "Offerings & Pricing", icon: Package },
  ];

  const completedCount = checklist.filter((c) => c.completed).length;

  return (
    <section
      id="portal-preview"
      className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
    >
      {/* Conversational intro strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E0D8] bg-white px-5 py-3 text-xs text-[#5C606B]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[#0D162C]">
            Sometimes the starting point is noticing how much you&rsquo;ve been carrying.
          </span>
          <span aria-hidden="true">·</span>
          <span>Private space with no passwords to remember</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href={PRACTICE_LINKS.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#6D4C82] hover:underline whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Message Ashley on WhatsApp</span>
          </a>
        </div>
      </div>

      <div className="grid overflow-hidden rounded-2xl border border-[#E5E0D8] bg-white lg:grid-cols-12">
        {/* Left Sidebar */}
        <aside className="flex flex-col justify-between border-b border-[#E5E0D8] bg-[#FAF8F5] p-6 lg:col-span-3 lg:border-r lg:border-b-0">
          <div>
            <div className="flex items-center gap-3 border-b border-[#E5E0D8] pb-6">
              <img
                src="/assets/aistudio/IMG_4180_818a30b5.png"
                alt="Hometown Serenity"
                referrerPolicy="no-referrer"
                className="h-12 w-auto object-contain"
              />
            </div>

            <p className="mt-5 px-2 text-xs font-medium text-[#5C606B] lg:mt-6">Your Space</p>
            <nav
              aria-label="Client portal navigation"
              className="mt-2 flex flex-wrap gap-1.5 lg:block lg:space-y-1"
            >
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => onSelectTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer lg:w-full lg:gap-3 lg:py-2.5 ${
                      active
                        ? "bg-[#EFF1EC] text-[#0D162C]"
                        : "text-[#5C606B] hover:bg-[#F2EFE9] hover:text-[#0D162C]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#6D4C82]" : "text-[#5C606B]"}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 border-t border-[#E5E0D8] pt-5 text-xs text-[#5C606B]">
            <p className="font-medium text-[#0D162C]">Jordan · Sample Client</p>
            <p className="mt-1">Private space shared only between you and Ashley Romero.</p>
          </div>
        </aside>

        {/* Main Portal Workspace */}
        <div className="p-6 md:p-10 lg:col-span-9">
          {activeTab === "home" && (
            <div className="space-y-8">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-medium text-[#6D4C82]">Good to see you</p>
                  <h1 className="mt-1 font-editorial text-4xl font-semibold text-[#0D162C]">
                    Welcome back, Jordan
                  </h1>
                  <p className="mt-1.5 text-sm text-[#5C606B]">
                    Your sessions, your custom recordings, and our notes, all in one place you can actually find.
                  </p>
                </div>
                <a
                  href={PRACTICE_LINKS.discoveryCall}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D162C] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#192647] whitespace-nowrap shrink-0"
                >
                  <span>Book a Free Discovery Call</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Next Session Highlight */}
              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-6">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div>
                    <p className="text-xs font-medium text-[#6D4C82]">Next Session</p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#0D162C]">
                      One-to-one online session
                    </h2>
                    <div className="mt-3 space-y-1 text-sm text-[#1A1D26] tabular-nums">
                      <p>
                        <span className="font-medium">Your time:</span> Oct 23, 2026 ·{" "}
                        {shiftCdtString("10:30 AM", clientTz.offsetFromCDT, clientTz.id)}
                      </p>
                      <p className="text-[#5C606B]">
                        <span className="font-medium">Ashley&rsquo;s time:</span> 10:30 AM CDT
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowJoinDetails((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0D162C] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#192647] whitespace-nowrap cursor-pointer"
                    >
                      <span>{showJoinDetails ? "Hide join details" : "Join session"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadIcsInvite("One-to-One Session", "home-next")}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-white px-4 py-2.5 text-xs font-medium text-[#0D162C] transition-colors hover:bg-[#F2EFE9] whitespace-nowrap cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        {calendarSavedId === "home-next" ? "Calendar invite saved" : "Add to calendar"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab("sessions")}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#6D4C82] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#583B6B] whitespace-nowrap cursor-pointer"
                    >
                      <span>View all sessions</span>
                    </button>
                  </div>
                </div>
                {showJoinDetails && (
                  <p className="mt-4 border-t border-[#E5E0D8] pt-3 text-xs text-[#5C606B]">
                    Ashley shares your private video link right here before your call, and your calendar invite keeps the time locked in your local time zone.
                  </p>
                )}
              </div>

              {/* Two-column care tools */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-[#E5E0D8] bg-white p-6 lg:col-span-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#6D4C82]">Little wins add up</p>
                      <h3 className="mt-0.5 font-editorial text-2xl font-semibold text-[#0D162C]">
                        Your Next Steps
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-[#5C606B] tabular-nums">
                      {completedCount} / {checklist.length} done
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C606B]">
                    Check things off between sessions and watch your progress build. Saved on this page only.
                  </p>

                  <ul className="mt-5 space-y-3">
                    {checklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-3 border-b border-[#F2EFE9] pb-3 last:border-b-0 last:pb-0"
                      >
                        <button
                          type="button"
                          onClick={() => toggleChecklistItem(item.id)}
                          className="flex items-start gap-3 text-left cursor-pointer"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                              item.completed
                                ? "border-[#6D4C82] bg-[#6D4C82] text-white"
                                : "border-[#D2CBC0] bg-white"
                            }`}
                          >
                            {item.completed && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span>
                            <span
                              className={`block text-sm font-medium ${
                                item.completed ? "text-[#5C606B] line-through" : "text-[#0D162C]"
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="mt-0.5 block text-xs text-[#5C606B]">
                              {item.helperText}
                            </span>
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectTab(item.targetTab)}
                          className="shrink-0 text-xs font-medium text-[#6D4C82] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Open
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-[#E5E0D8] bg-white p-6 lg:col-span-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-editorial text-2xl font-semibold text-[#0D162C]">
                        Latest Note from Ashley
                      </h3>
                      <span className="text-xs text-[#5C606B]">Replies · 1 business day</span>
                    </div>
                    <p className="mt-4 text-xs font-medium text-[#6D4C82]">
                      {reflections[0].dateLabel}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0D162C]">
                      {reflections[0].title}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C606B]">
                      {reflections[0].body}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E5E0D8] pt-4">
                    <button
                      type="button"
                      onClick={() => onSelectTab("messages")}
                      className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-4 py-2 text-xs font-medium text-[#0D162C] transition-colors hover:bg-[#F2EFE9] whitespace-nowrap cursor-pointer"
                    >
                      Open Forms &amp; Resources
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab("audio")}
                      className="rounded-lg border border-[#E5E0D8] bg-white px-4 py-2 text-xs font-medium text-[#6D4C82] transition-colors hover:bg-[#FAF8F5] whitespace-nowrap cursor-pointer"
                    >
                      Play Calm &amp; Centered
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "audio" && (
            <div className="space-y-6">
              <div className="border-b border-[#E5E0D8] pb-5">
                <p className="text-xs font-medium text-[#6D4C82]">Private Listening Space</p>
                <h2 className="mt-1 font-editorial text-4xl font-semibold text-[#0D162C]">
                  Audio Library
                </h2>
                <p className="mt-1.5 text-sm text-[#5C606B]">
                  Custom recordings created from our sessions, yours to replay at home all week long and keep whenever you need a reset.
                </p>
              </div>

              <CalmAudioPlayer />

              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-6">
                <p className="text-xs font-medium text-[#6D4C82]">
                  The Recording Collection · Coming Soon
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-semibold text-[#0D162C]">
                  A little space. A softer moment.
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C606B]">
                  Listen first, then choose what you want to keep. Check out as a guest with no shop account required and replay your recordings anytime you need a reset.
                </p>
              </div>
            </div>
          )}

          {activeTab === "messages" && (
            <div className="space-y-6">
              <div className="border-b border-[#E5E0D8] pb-5">
                <p className="text-xs font-medium text-[#6D4C82]">Shared Materials &amp; Notes</p>
                <h2 className="mt-1 font-editorial text-4xl font-semibold text-[#0D162C]">
                  Forms &amp; Resources
                </h2>
                <p className="mt-1.5 text-sm text-[#5C606B]">
                  That handout from week two? Still right here in week ten. No digging through your inbox.
                </p>
              </div>

              {/* Handouts row */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0D162C]">
                        Preparing for your session
                      </p>
                      <p className="mt-1 text-xs text-[#5C606B]">
                        A quick 2-minute read so you feel comfortable before we connect.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedHandout((prev) => (prev === "prep" ? null : "prep"))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-medium text-[#0D162C] hover:bg-[#F2EFE9] whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{selectedHandout === "prep" ? "Close" : "Read guide"}</span>
                    </button>
                  </div>
                  {selectedHandout === "prep" && (
                    <div className="mt-4 border-t border-[#E5E0D8] pt-4 text-xs leading-relaxed text-[#5C606B]">
                      Pick a comfortable chair where your head and shoulders can rest, silence notifications for an hour, and keep water nearby. You stay aware, comfortable, and completely in charge the whole time.
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0D162C]">
                        Everyday check-in prompts
                      </p>
                      <p className="mt-1 text-xs text-[#5C606B]">
                        Simple questions to notice what felt steadier between sessions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedHandout((prev) => (prev === "prompts" ? null : "prompts"))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-medium text-[#0D162C] hover:bg-[#F2EFE9] whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{selectedHandout === "prompts" ? "Close" : "Open prompts"}</span>
                    </button>
                  </div>
                  {selectedHandout === "prompts" && (
                    <div className="mt-4 border-t border-[#E5E0D8] pt-4 text-xs leading-relaxed text-[#5C606B]">
                      1. When did I feel most like myself this week? 2. What felt slightly easier than last month? 3. What is one thing I want to talk about next time?
                    </div>
                  )}
                </div>
              </div>

              {/* Reflection Composer */}
              <form
                onSubmit={handleReflectionSubmit}
                className="rounded-xl border border-[#E5E0D8] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="reflection-input" className="text-sm font-semibold text-[#0D162C]">
                    Leave a quick note or question for Ashley
                  </label>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#5C606B]">
                    <Lock className="h-3.5 w-3.5 text-[#6D4C82]" />
                    <span>Private · Not monitored for emergencies</span>
                  </span>
                </div>
                <textarea
                  id="reflection-input"
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Jot down something that worked well this week, or a question before we meet..."
                  className="mt-3 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1A1D26] focus:border-[#6D4C82] focus:bg-white focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#5C606B]">
                    {noteSubmittedToast
                      ? "Saved right here in Jordan's sample thread."
                      : "Ashley responds within 1 business day."}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#6D4C82] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#583B6B] whitespace-nowrap cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Save Note</span>
                  </button>
                </div>
              </form>

              {/* Thread */}
              <div className="space-y-3">
                {reflections.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-xl border border-[#E5E0D8] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C606B]">
                      <span className="font-medium text-[#6D4C82]">{note.sender}</span>
                      <span>{note.dateLabel}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-[#0D162C]">{note.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5C606B]">{note.body}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === "sessions" && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-medium text-[#6D4C82]">Book when it works for you</p>
                  <h2 className="mt-1 font-editorial text-4xl font-semibold text-[#0D162C]">
                    My Sessions
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5C606B]">
                    Your local time and Ashley&rsquo;s Central Time (CDT) side by side, so you never wonder when your next session is.
                  </p>
                </div>

                <div className="shrink-0">
                  <label htmlFor="timezone-select" className="block text-xs font-medium text-[#5C606B]">
                    Preview in your time zone
                  </label>
                  <select
                    id="timezone-select"
                    value={clientTz.id}
                    onChange={(e) => {
                      const next = TIMEZONE_OPTIONS.find((tz) => tz.id === e.target.value);
                      if (next) setClientTz(next);
                    }}
                    className="mt-1 rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#0D162C] focus:border-[#6D4C82] focus:outline-none"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz.id} value={tz.id}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {TIMEZONE_SLOTS.map((slot) => {
                  const isPreviewReserved = reservedPreviewSlotId === slot.id;
                  const localTime = shiftCdtString(
                    slot.ashleyTimeCDT,
                    clientTz.offsetFromCDT,
                    clientTz.id
                  );
                  const isDiscovery = slot.sessionTitle.toLowerCase().includes("discovery call");
                  return (
                    <div
                      key={slot.id}
                      className={`rounded-xl border p-5 transition-colors ${
                        isPreviewReserved
                          ? "border-[#6D4C82] bg-[#FAF8F5]"
                          : "border-[#E5E0D8] bg-white hover:bg-[#FAF8F5]"
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-xs font-medium text-[#6D4C82]">
                            {slot.dayLabel}, {slot.dateLabel} · {slot.sessionTitle}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm tabular-nums">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0D162C]">
                              <Clock className="h-4 w-4 text-[#6D4C82]" />
                              Your time: {localTime}
                            </span>
                            <span className="text-[#5C606B]">
                              Ashley&rsquo;s time: {slot.ashleyTimeCDT}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setReservedPreviewSlotId(isPreviewReserved ? null : slot.id)
                            }
                            className="rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2 text-xs font-medium text-[#0D162C] transition-colors hover:border-[#6D4C82] whitespace-nowrap cursor-pointer"
                          >
                            {isPreviewReserved ? "Reset preview" : "Preview reserve"}
                          </button>
                          <a
                            href={isDiscovery ? PRACTICE_LINKS.discoveryCall : PRACTICE_LINKS.squareBooking}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D4C82] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#583B6B] whitespace-nowrap"
                          >
                            <span>{isDiscovery ? "Book Discovery Call" : "Book on Square"}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>

                      {isPreviewReserved && (
                        <div className="mt-4 border-t border-[#E5E0D8] pt-3 text-xs text-[#0D162C]">
                          <p className="font-semibold text-[#6D4C82]">
                            Booked. Done. Your time is reserved (preview).
                          </p>
                          <p className="mt-1 text-[#5C606B] tabular-nums">
                            Your time: {slot.dateLabel} · {localTime} · Ashley&rsquo;s time: {slot.ashleyTimeCDT}. Click &ldquo;Book Discovery Call&rdquo; or &ldquo;Book on Square&rdquo; to schedule your real visit.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-5">
                <p className="text-xs font-medium text-[#5C606B]">Session History</p>
                <div className="mt-3 divide-y divide-[#E5E0D8] text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="font-medium text-[#0D162C]">Initial Discovery Session</p>
                      <p className="text-xs text-[#5C606B] tabular-nums">
                        Oct 15, 2026 · Completed
                      </p>
                    </div>
                    <span className="text-xs text-[#5C606B]">Recording &amp; notes saved</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="font-medium text-[#0D162C]">Rescheduled Consultation</p>
                      <p className="text-xs text-[#5C606B] tabular-nums">
                        Oct 12, 2026 · Canceled (24h+ notice)
                      </p>
                    </div>
                    <span className="text-xs text-[#5C606B]">No fee</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "packages" && (
            <div className="space-y-6">
              <div className="border-b border-[#E5E0D8] pb-5">
                <p className="text-xs font-medium text-[#6D4C82]">Offerings &amp; Pricing</p>
                <h2 className="mt-1 font-editorial text-4xl font-semibold text-[#0D162C]">
                  Simple always wins, no need to overthink.
                </h2>
                <p className="mt-1.5 text-sm text-[#5C606B]">
                  {PRACTICE_INFO.location}. Focused on {PRACTICE_INFO.focusPillars.join(", ")}.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {PRACTICE_INFO.offerings.map((offer) => (
                  <div
                    key={offer.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-6"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-editorial text-2xl font-semibold text-[#0D162C]">
                          {offer.title}
                        </h3>
                        <span className="font-mono text-lg font-semibold text-[#6D4C82] tabular-nums">
                          {offer.price}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5C606B]">{offer.duration}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#5C606B]">
                        {offer.description}
                      </p>
                    </div>
                    <div className="mt-5">
                      <a
                        href={offer.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] bg-white px-4 py-2 text-xs font-semibold text-[#0D162C] transition-colors hover:border-[#6D4C82] hover:text-[#6D4C82] whitespace-nowrap"
                      >
                        <span>{offer.ctaLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
