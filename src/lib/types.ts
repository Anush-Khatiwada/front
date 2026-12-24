// Types mirroring the DRF serializers of the internproject backend.

export type Role = "user" | "professional" | "admin";
export type Lang = "en" | "ne";

export interface User {
  id: string;
  email: string;
  phone: string;
  role: Role;
  preferred_language: Lang;
  is_onboarded: boolean;
  date_joined: string;
}

export type Localized = string;

export interface BilingualText {
  en: string;
  ne?: string;
}

export interface Speciality {
  id: number;
  slug: string;
  name: Localized;
}

export interface Availability {
  id: number;
  day_of_week: number; // 0=Mon ... 6=Sun
  start_time: string; // "10:00:00"
  end_time: string;
}

export interface Professional {
  id: number;
  display_name: string;
  photo: string | null;
  headline: Localized;
  specialities: Speciality[];
  languages: string[];
  years_experience: number;
  session_rate: string; // decimal as string (NPR)
  offers_free_intro: boolean;
  session_types: string[]; // ["video","audio","chat"]
}

export interface ProfessionalDetail extends Professional {
  bio: Localized;
  availability: Availability[];
  is_accepting_clients: boolean;
}

export interface SlotsResponse {
  date: string;
  slots: string[]; // ISO datetimes in Asia/Kathmandu
}

export type BookingStatus =
  | "pending_payment"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export interface ProfessionalBrief {
  id: number;
  display_name: string;
  session_rate: string;
}

export interface Booking {
  id: string;
  professional: ProfessionalBrief;
  start: string;
  end: string;
  session_type: "video" | "audio" | "chat";
  status: BookingStatus;
  amount: string;
  notes: string;
  created_at: string;
}

export interface CounsellingSession {
  role: "host" | "participant";
  url: string;
}

export type Mood = "great" | "good" | "okay" | "low" | "bad" | "awful";

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: Mood | "";
  created_at: string;
  updated_at: string;
}

export interface CrisisResource {
  id: number;
  name: string;
  phone: string;
  alt_phone: string;
  description: Localized;
  region: string;
  is_24_7: boolean;
  priority: number;
}

export type Section = "relationship" | "just_talk" | "self_help";

export interface SupportTopic {
  id: number;
  section: Section;
  title: Localized;
  body: Localized;
  order: number;
}

export type ExerciseCategory =
  | "communication"
  | "conflict_resolution"
  | "trust"
  | "intimacy"
  | "self_care";

export interface Exercise {
  id: number;
  category: ExerciseCategory;
  title: Localized;
  description: Localized;
  steps: string[];
  duration_minutes: number;
  order?: number;
  completions_count?: number;
}

export interface ExerciseCompletion {
  id: number;
  exercise: number;
  notes: string;
  created_at: string;
}

export interface TalkRequest {
  id: number;
  message: string;
  preferred_language: string;
  status: "pending" | "matched" | "completed" | "cancelled";
  created_at: string;
}

export interface OnboardingQuestion {
  id: string;
  type: "single_choice";
  question: BilingualText;
  options: { value: string; label: BilingualText }[];
}

export interface OnboardingResponse {
  primary_need: string;
  relationship_status: string;
  concerns: string[];
  preferred_professional_gender: string;
  budget: string;
  recommended_sections?: string[];
}

export interface Payment {
  id: string;
  booking: string;
  provider: "esewa" | "khalti";
  amount: string;
  status: "initiated" | "completed" | "failed";
  booking_status?: BookingStatus;
  created_at: string;
}

export interface PaymentInitiateResponse {
  payment_id: string;
  provider: "esewa" | "khalti";
  form_url?: string;
  fields?: Record<string, string>;
  payment_url?: string;
}

export const MOODS: { value: Mood; label: string; color: string }[] = [
  { value: "great", label: "Great", color: "bg-teal-500" },
  { value: "good", label: "Good", color: "bg-emerald-400" },
  { value: "okay", label: "Okay", color: "bg-amber-400" },
  { value: "low", label: "Low", color: "bg-orange-400" },
  { value: "bad", label: "Bad", color: "bg-rose-400" },
  { value: "awful", label: "Awful", color: "bg-rose-600" },
];

export const SESSION_TYPE_LABELS: Record<string, string> = {
  video: "Video call",
  audio: "Audio call",
  chat: "Chat",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: "Pending payment",
  confirmed: "Confirmed",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No show",
};

export const EXERCISE_CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  communication: "Communication",
  conflict_resolution: "Conflict resolution",
  trust: "Trust",
  intimacy: "Intimacy",
  self_care: "Self care",
};

export const SECTION_LABELS: Record<Section, string> = {
  relationship: "Relationship support",
  just_talk: "I just want to talk",
  self_help: "Self help",
};
