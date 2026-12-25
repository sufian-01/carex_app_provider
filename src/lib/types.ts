export interface Availability { serviceable: boolean; zone: string | null; services: Service[] }
export interface Service { id: number; slug: string; name: string; description: string; suggested_rate_paise: number; min_hours: number }
export interface Doc { id: string; doc_type: 'govt_id' | 'address_proof' | 'certificate'; status: 'pending' | 'accepted' | 'rejected'; note: string | null }
export interface Profile {
  name: string; photo_url: string | null; bio: string; years_exp: number; languages: string;
  review_status: 'draft' | 'submitted' | 'needs_info' | 'rejected' | 'approved'; review_note: string | null; is_online: boolean;
  rating_avg: number; rating_count: number; jobs_done: number; services: { service_slug: string; rate_paise: number }[]; documents: Doc[]; missing: string[];
}
export interface Offer { id: string; booking_id: string; service_name: string; hours: number; distance_km: number; area: string; scheduled_at: string | null; earn_paise: number; note: string; seconds_left: number }
export interface Party { id: string; name: string; photo_url: string | null; phone: string | null }
export interface Booking {
  id: string; status: 'requested' | 'accepted' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_provider';
  service_name: string; hours: number; scheduled_at: string | null; address_line: string; lat: number; lng: number; price_paise: number; total_paise: number;
  pay_mode: 'online' | 'cash' | null; cash_lock_paise: number; note: string; customer: Party | null; created_at: string;
}
export interface Earnings { balance_paise: number; jobs_done: number; entries: { kind: string; amount_paise: number; memo: string; booking_id: string | null; created_at: string }[] }
