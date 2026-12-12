// ── Contact Form ──────────────────────────────────────────────────────────────

export type ContactStatus = "OPEN" | "READ" | "REPLIED" | "CLOSED";

export type ContactType =
  | "GENERAL"
  | "PROJECT_INQUIRY"
  | "COLLABORATION"
  | "OTHER";

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  type?: ContactType;
}

export interface Contact extends ContactFormData {
  id: string;
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
}

// ── Command Shortcuts (Interactive Contact) ───────────────────────────────────
// Sesuai DESIGN.md §5 — command interaktif sebelum form standar

export type ContactCommand =
  | "INQUIRE_AVAILABILITY"
  | "REQUEST_QUOTE"
  | "REPORT_BUG"
  | "GENERAL_INQUIRY";

export interface CommandOption {
  command: ContactCommand;
  label: string;
  description: string;
  prefillSubject: string;
  prefillType: ContactType;
}

export const CONTACT_COMMANDS: CommandOption[] = [
  {
    command: "INQUIRE_AVAILABILITY",
    label: "[ CHECK AVAILABILITY ]",
    description: "Ask about availability for new projects",
    prefillSubject: "Availability Check for New Project",
    prefillType: "PROJECT_INQUIRY",
  },
  {
    command: "REQUEST_QUOTE",
    label: "[ REQUEST A QUOTE ]",
    description: "Get a price estimate and timeline",
    prefillSubject: "Quote Request",
    prefillType: "PROJECT_INQUIRY",
  },
  {
    command: "REPORT_BUG",
    label: "[ REPORT A BUG ]",
    description: "Report a bug or issue you found",
    prefillSubject: "Bug Report",
    prefillType: "OTHER",
  },
  {
    command: "GENERAL_INQUIRY",
    label: "[ GENERAL INQUIRY ]",
    description: "Any other questions",
    prefillSubject: "General Inquiry",
    prefillType: "GENERAL",
  },
];
