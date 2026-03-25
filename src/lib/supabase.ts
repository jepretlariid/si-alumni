import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type User = {
  id: string;
  auth_user_id: string | null;
  email: string;
  role: 'alumni' | 'teacher' | 'superadmin';
  status: 'pending' | 'approved' | 'rejected';
  full_name: string;
  gender: 'Laki-laki' | 'Perempuan';
  phone: string | null;
  instagram: string | null;
  profile_photo_url: string | null;
  created_at: string;
  approved_at: string | null;
};

export type AlumniProfile = {
  user_id: string;
  major: string;
  graduation_year: number;
  class_x: string;
  class_xi: string;
  class_xii: string;
};

export type TeacherProfile = {
  user_id: string;
  major: string;
  start_year: number;
  end_year: number | null;
  is_active: boolean;
};

export type SiteSettings = {
  id: string;
  site_title: string;
  site_slogan: string;
  hero_background_url: string | null;
  logo_url: string | null;
  updated_at: string;
  updated_by: string | null;
};

export type News = {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Activity = {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  event_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type GalleryAlbum = {
  id: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  created_by: string | null;
  created_at: string;
};

export type GalleryPhoto = {
  id: string;
  album_id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
};

export type Comment = {
  id: string;
  user_id: string;
  content_type: 'news' | 'activity' | 'gallery';
  content_id: string;
  comment_text: string;
  created_at: string;
  user?: User;
};
