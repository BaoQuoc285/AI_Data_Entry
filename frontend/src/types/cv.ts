export interface CV {
  id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: string | null;
  position: string | null;
  experience: string | null;
  school: string | null;
  birth_date: string | null;
  cv_file_path: string | null;
  cv_file_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface CVFormData {
  full_name: string;
  phone?: string;
  email?: string;
  role?: string;
  position?: string;
  experience?: string;
  school?: string;
  birth_date?: string;
}

export interface CVListResponse {
  items: CV[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface StatsResponse {
  total_cvs: number;
  today_cvs: number;
  cvs_by_position: Record<string, number>;
  cvs_by_role: Record<string, number>;
  recent_cvs: CV[];
}
