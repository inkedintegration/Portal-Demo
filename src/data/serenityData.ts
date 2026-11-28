import {
  ChecklistItem,
  PortalBenefitPillar,
  ReflectionNote,
  TimezoneSlot,
} from "../types";

export const PRACTICE_LINKS = {
  whatsapp:
    "https://api.whatsapp.com/message/4YIROC2FEMSJH1?autoload=1&app_absent=0",
  discoveryCall: "https://calendar.app.google/cRjyQ2t3FXPMPLSC7",
  squareBooking: "https://hometown-serenity.square.site/",
  website: "https://hometownserenity.com",
};

export const PRACTICE_INFO = {
  brand: "Hometown Serenity",
  tagline: "Finding Extraordinary Within the Ordinary",
  practitioner: "Ashley Romero, CHt, CAHA",
  specialty: "Hypnotherapy & Integrative Wellness",
  location: "Online sessions worldwide & in person in Melbourne, Arkansas",
  email: "ashleyromero@hometownserenity.com",
  phone: "(870) 750-1275",
  focusPillars: [
    "Confidence & Public Speaking",
    "Stress & Relaxation",
    "Habits & Motivation",
  ],
  offerings: [
    {
      id: "discovery",
      title: "Complimentary Discovery Call",
      duration: "30 minutes · by phone",
      price: "Free",
      ctaLabel: "Book Discovery Call",
      href: PRACTICE_LINKS.discoveryCall,
      description:
        "Let's talk for 30 minutes with no pressure and no pitch. Helping you build internal alignment over external dependency starts with a real conversation.",
    },
    {
      id: "initial",
      title: "Initial Session",
      duration: "90 minutes · Online or Melbourne, AR",
      price: "$115",
      ctaLabel: "Book 1:1 Session on Square",
      href: PRACTICE_LINKS.squareBooking,
      description:
        "Plenty of room to talk through what you have been carrying, set your intentions, and experience your first personalized session.",
    },
    {
      id: "followup",
      title: "Follow-Up Sessions",
      duration: "60 minutes · Online or Melbourne, AR",
      price: "$85",
      ctaLabel: "Book Follow-Up on Square",
      href: PRACTICE_LINKS.squareBooking,
      description:
        "Keep building momentum with Ashley, reinforce daily habits, and get personalized audio sent straight to your library.",
    },
    {
      id: "package",
      title: "Four-Session Package",
      duration: "One first session + three follow-ups",
      price: "$325",
      ctaLabel: "View Package on Square",
      href: PRACTICE_LINKS.squareBooking,
      description:
        "Schedule each visit at your own pace with full access to your private audio library, handouts, and check-in notes.",
    },
  ],
  disclaimer:
    "This membership is a structured somatic education and nervous system regulation program. It is not psychotherapy, diagnosis, or medical treatment. Participants with active mental health conditions are encouraged to participate alongside, not instead of, professional care. Physician clearance is recommended for cardiovascular conditions.",
};

export const PORTAL_BENEFIT_PILLARS: PortalBenefitPillar[] = [
  {
    number: "01",
    title: "More than just sessions",
    subtitle: "Value beyond the hour",
    description:
      "Real change doesn't happen only during the hour we're on a call. Having me in your corner means your portal acts as a steady home base between visits, carrying what clicked in session right into your everyday week and accessible around the clock.",
  },
  {
    number: "02",
    title: "Nothing gets lost",
    subtitle: "Everything in one familiar place",
    description:
      "That reflection prompt or note from week two is still right where we left it in week ten. Instead of digging through buried inbox threads or hunting down old Drive links, you open your space and find everything readily available.",
  },
  {
    number: "03",
    title: "Your recording, yours to keep",
    subtitle: "Reinforce your progress all week",
    description:
      "After your session, your custom hypnosis audio lands right in your private library. Press play at home throughout the week whenever you want to reinforce what we worked on, with your recordings yours to keep and always online.",
  },
  {
    number: "04",
    title: "Private and secure",
    subtitle: "Move at your own pace",
    description:
      "Your notes, recordings, and upcoming times live in one calm, personal space built just for you. Check in when it fits your day, keep what resonates, and never feel rushed.",
  },
];

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: "chk-forms",
    label: "Look over your quick preparation guide",
    helperText: "A short 2-minute read so you know what to expect before we hop on",
    targetTab: "messages",
    completed: false,
  },
  {
    id: "chk-audio",
    label: "Press play on Calm and Centered",
    helperText: "Your custom audio track saved right in your library for daily resets",
    targetTab: "audio",
    completed: true,
  },
  {
    id: "chk-reflection",
    label: "Leave a quick note on what shifted this week",
    helperText: "Share a thought or question with Ashley whenever it crosses your mind",
    targetTab: "messages",
    completed: false,
  },
  {
    id: "chk-timezone",
    label: "Double-check your next session in your time zone",
    helperText: "Shown alongside Ashley's Central Time (CDT) so there's zero guesswork",
    targetTab: "sessions",
    completed: true,
  },
];

export const INITIAL_REFLECTIONS: ReflectionNote[] = [
  {
    id: "note-1",
    dateLabel: "Oct 30 · After our first session",
    sender: "Ashley Romero, CHt, CAHA",
    title: "Notice what already feels easier",
    body: "Over the next couple of days, just notice the small moments when your shoulders drop on their own or a breath comes a little deeper. You don't have to force anything, because simply noticing is how new habits take root.",
  },
  {
    id: "note-2",
    dateLabel: "Oct 24 · Between sessions",
    sender: "Jordan (Sample Client)",
    title: "Before Monday's big meeting",
    body: "I listened to Calm and Centered for ten minutes with my morning coffee before my presentation. I didn't rush through my slides once, and I felt like myself, just steadier.",
    isPrivateToClient: true,
  },
  {
    id: "note-3",
    dateLabel: "Oct 17 · Mid-week check-in",
    sender: "Ashley Romero, CHt, CAHA",
    title: "A simple reset between work and home",
    body: "Try taking thirty quiet seconds in the car or at your desk before switching gears into your evening. Notice one thing you can see, one sound around you, and let the rest of the day stay outside.",
  },
];

export const TIMEZONE_SLOTS: TimezoneSlot[] = [
  {
    id: "slot-1",
    dayLabel: "Tuesday",
    dateLabel: "May 14",
    ashleyTimeCDT: "10:00 AM CDT",
    sessionTitle: "Free 30-Minute Discovery Call",
  },
  {
    id: "slot-2",
    dayLabel: "Thursday",
    dateLabel: "May 16",
    ashleyTimeCDT: "1:30 PM CDT",
    sessionTitle: "Free 30-Minute Discovery Call",
  },
  {
    id: "slot-3",
    dayLabel: "Friday",
    dateLabel: "May 17",
    ashleyTimeCDT: "11:00 AM CDT",
    sessionTitle: "Initial Discovery Session (90 min)",
  },
];
