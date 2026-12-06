import type { RsvpStatus } from "../types/guest";
import type { Opinion, VendorStatus, VendorType } from "../types/vendor";

export const OPINION_LABELS: Record<Opinion, string> = {
  like: "Mag ich",
  neutral: "Egal",
  dislike: "Mag ich nicht",
};

export const OPINION_ICONS: Record<Opinion, string> = { like: "👍", neutral: "😐", dislike: "👎" };
import type { InboxType } from "../types/inbox";

export const INBOX_TYPE_LABELS: Record<InboxType, string> = {
  idea: "Idee",
  task: "Aufgabe",
  location: "Location",
  vendor: "Dienstleister",
  note: "Notiz",
  link: "Link",
};

export const VENDOR_TYPE_LABELS: Record<VendorType, string> = {
  venue: "Location",
  photographer: "Fotografie",
  dj: "DJ",
  band: "Band",
  florist: "Floristik",
  catering: "Catering",
  cake: "Torte",
  hair_makeup: "Haare & Make-up",
  videographer: "Video",
  shuttle: "Shuttle",
  hotel: "Hotel",
  planner: "Hochzeitsplanung",
  other: "Sonstiges",
};

export const VENDOR_STATUS_LABELS: Record<VendorStatus, string> = {
  discovered: "Entdeckt",
  researching: "Recherche",
  contact: "Kontakt aufgenommen",
  waiting: "Wartet auf Antwort",
  visit_planned: "Besichtigung geplant",
  offer_received: "Angebot erhalten",
  shortlisted: "Engere Auswahl",
  booked: "Gebucht",
  rejected: "Abgelehnt",
};
import type { TaskCategory, TaskPriority, TaskStatus } from "../types/task";

export const RSVP_LABELS: Record<RsvpStatus, string> = {
  not_invited_yet: "Noch nicht eingeladen",
  invited: "Eingeladen",
  accepted: "Zugesagt",
  declined: "Abgesagt",
  pending: "Offen",
};

// German UI labels. Keys stay English, see AGENTS.md section 20.

export const STATUS_LABELS: Record<TaskStatus, string> = {
  open: "Offen",
  next: "Als Nächstes",
  in_progress: "In Arbeit",
  waiting: "Wartet",
  done: "Erledigt",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Niedrig",
  normal: "Normal",
  high: "Hoch",
};

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  venue: "Location",
  ceremony: "Trauung",
  catering: "Catering",
  music: "Musik",
  photo: "Fotos",
  outfit: "Outfit",
  decoration: "Dekoration",
  invitations: "Einladungen",
  travel: "Anreise & Unterkunft",
  admin: "Behörden & Papiere",
  other: "Sonstiges",
};
