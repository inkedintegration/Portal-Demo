export type PortalTab = "home" | "sessions" | "audio" | "messages" | "packages";

export interface ChecklistItem {
  id: string;
  label: string;
  helperText: string;
  targetTab: PortalTab;
  completed: boolean;
}

export interface ReflectionNote {
  id: string;
  dateLabel: string;
  sender: "Ashley Romero, CHt, CAHA" | "Jordan (Sample Client)";
  title: string;
  body: string;
  isPrivateToClient?: boolean;
}

export interface TimezoneSlot {
  id: string;
  dayLabel: string;
  dateLabel: string;
  ashleyTimeCDT: string;
  sessionTitle: string;
}

export interface PortalBenefitPillar {
  number: string;
  title: string;
  subtitle: string;
  description: string;
}
