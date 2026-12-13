export type ComplaintStatus =
  | "Baru"
  | "Diverifikasi"
  | "Diteruskan ke Petugas"
  | "Dalam Penanganan"
  | "Menunggu Validasi"
  | "Selesai"
  | "Ditolak"
  | "Draf"
  | "Menunggu"
  | "Verifikasi"
  | "Koordinasi"
  | "Disposisi"
  | "Proses"
  | "Tindak Lanjut"
  | "Validasi"
  | "Perlu Dilengkapi"
  | "Duplikat";

export type PrivacyLevel = "public" | "private";
export type LocationSource = "sherlok_gps" | "manual_pin";

export interface CitizenUser {
  id: string;
  nama: string;
  no_hp: string;
  email?: string;
  password_hash?: string;
  avatar_url?: string;
  kecamatan: string;
  kelurahan?: string;
  alamat: string;
  jenis_kelamin?: "Laki-laki" | "Perempuan" | "";
  tanggal_lahir?: string;
  pekerjaan?: string;
  identity_provider: "password" | "google";
  status_verifikasi: "verified" | "pending" | "suspended";
  profile_completed: boolean;
  privacy_accepted: boolean;
  created_at: string;
}

export type PublicCitizenUser = Omit<CitizenUser, "password_hash">;

export interface AdminUser {
  id: string;
  nama: string;
  email: string;
  role_label: string;
}

export interface AdminAccount extends AdminUser {
  password_hash: string;
  totp_code: string;
  active: boolean;
  created_at: string;
}

export interface ComplaintMedia {
  id: string;
  complaint_id: string;
  file_name: string;
  data_url: string;
  mime_type: string;
  file_size: number;
  kind: "evidence" | "followup";
  uploaded_at: string;
}

export interface ComplaintTimelineItem {
  id: string;
  complaint_id: string;
  status: ComplaintStatus;
  note_public: string;
  note_internal?: string;
  actor_name: string;
  actor_role: "Masyarakat" | "Super Admin Dishub" | "Petugas Lapangan" | "Sistem";
  created_at: string;
}

export interface AssignmentInfo {
  id: string;
  complaint_id: string;
  field_team_id: string;
  field_team_name: string;
  assigned_at: string;
  target_at: string;
  note: string;
  instruction?: string;
}

export interface ComplaintFeedback {
  id: string;
  complaint_id: string;
  rating: number;
  review: string;
  allow_public_testimonial: boolean;
  created_at: string;
}

export interface Complaint {
  id: string;
  ticket_number: string;
  user_id: string;
  category_id: string;
  category_name: string;
  description: string;
  incident_time: string;
  kecamatan: string;
  address: string;
  road_corridor: string;
  latitude: number;
  longitude: number;
  location_source?: LocationSource;
  location_accuracy_m?: number;
  location_shared_at?: string;
  privacy_level: PrivacyLevel;
  status: ComplaintStatus;
  duplicate_of?: string;
  rejection_reason?: string;
  clarification_request?: string;
  sla_deadline: string;
  is_overdue?: boolean;
  media: ComplaintMedia[];
  timeline: ComplaintTimelineItem[];
  assignment?: AssignmentInfo;
  feedback?: ComplaintFeedback;
  created_at: string;
  updated_at: string;
}

export interface PublicComplaintSummary {
  ticket_number: string;
  category_id: string;
  category_name: string;
  status: ComplaintStatus;
  kecamatan: string;
  road_corridor: string;
  summary: string;
  created_at: string;
  updated_at: string;
  latest_public_note: string;
  followup_media: Array<{
    id: string;
    file_name: string;
    data_url: string;
    uploaded_at: string;
  }>;
  timeline: Array<{
    id: string;
    status: ComplaintStatus;
    note_public: string;
    actor_role: string;
    created_at: string;
  }>;
  feedback?: {
    rating: number;
    review: string;
    created_at: string;
  };
}

export interface FieldTeam {
  id: string;
  name: string;
  area: string;
  contact: string;
  specialty: string;
  active: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  sla_hours: number;
  active: boolean;
}

export interface Region {
  id: string;
  kecamatan: string;
  kelurahan_count: number;
  latitude: number;
  longitude: number;
  sample_corridors: string;
  active: boolean;
}

export interface PublicContent {
  id: string;
  type: "pengumuman" | "faq" | "kanal";
  title: string;
  body: string;
  meta?: string;
  status: "published" | "draft";
  published_at: string;
}

export interface ParkingRevenue {
  id: string;
  location: string;
  kecamatan: string;
  date: string;
  amount: number;
  deposited_amount: number;
  field_team_id: string;
  field_team_name: string;
  evidence_file: string;
  reconciliation_status: "Cocok" | "Belum Cocok" | "Selisih";
  note?: string;
  created_at: string;
}

export interface ReconciliationRecord {
  id: string;
  period: string;
  recorded_total: number;
  deposit_total: number;
  difference: number;
  status: "Cocok" | "Belum Cocok" | "Selisih";
  note: string;
  reconciled_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_email: string;
  action: string;
  entity: string;
  before_value: string;
  after_value: string;
  ip_address: string;
  created_at: string;
}

export interface HelpTicket {
  id: string;
  reference_code: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  status: "Diterima" | "Ditanggapi";
  created_at: string;
}

export interface DatabaseState {
  users: CitizenUser[];
  admins: AdminAccount[];
  complaints: Complaint[];
  field_teams: FieldTeam[];
  categories: Category[];
  regions: Region[];
  contents: PublicContent[];
  parking_revenues: ParkingRevenue[];
  reconciliations: ReconciliationRecord[];
  audit_logs: AdminAuditLog[];
  help_tickets: HelpTicket[];
}

