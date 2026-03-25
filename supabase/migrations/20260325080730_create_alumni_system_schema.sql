-- Alumni Information System Schema
-- 
-- Creates complete database structure for SMKS BINONG PERMAI Alumni System
-- 
-- Tables:
-- 1. users - Core user authentication and profile
-- 2. alumni_profiles - Extended alumni information
-- 3. teacher_profiles - Extended teacher information
-- 4. site_settings - Customizable website settings
-- 5. news - News posts
-- 6. activities - Activity/event posts
-- 7. gallery_albums - Photo albums
-- 8. gallery_photos - Photos within albums
-- 9. comments - Comments on posts

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('alumni', 'teacher', 'superadmin')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  full_name text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('Laki-laki', 'Perempuan')),
  phone text,
  instagram text,
  profile_photo_url text,
  created_at timestamptz DEFAULT now(),
  approved_at timestamptz
);

-- Alumni profiles
CREATE TABLE IF NOT EXISTS alumni_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  major text NOT NULL,
  graduation_year integer NOT NULL,
  class_x text NOT NULL,
  class_xi text NOT NULL,
  class_xii text NOT NULL
);

-- Teacher profiles
CREATE TABLE IF NOT EXISTS teacher_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  major text NOT NULL,
  start_year integer NOT NULL,
  end_year integer,
  is_active boolean DEFAULT true
);

-- Site settings
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title text DEFAULT 'Sistem Informasi Alumni SMKS BINONG PERMAI',
  site_slogan text DEFAULT 'Menghubungkan Alumni, Membangun Masa Depan',
  hero_background_url text,
  logo_url text,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES users(id)
);

-- News posts
CREATE TABLE IF NOT EXISTS news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  image_url text,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Activities posts
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  image_url text,
  event_date date,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Gallery albums
CREATE TABLE IF NOT EXISTS gallery_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  cover_image_url text,
  created_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

-- Gallery photos
CREATE TABLE IF NOT EXISTS gallery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid REFERENCES gallery_albums(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  caption text,
  created_at timestamptz DEFAULT now()
);

-- Comments
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  content_type text NOT NULL CHECK (content_type IN ('news', 'activity', 'gallery')),
  content_id uuid NOT NULL,
  comment_text text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumni_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Public can view approved alumni and teachers"
  ON users FOR SELECT
  TO public
  USING (status = 'approved' AND role IN ('alumni', 'teacher'));

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = auth_user_id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = auth_user_id);

-- RLS Policies for alumni_profiles
CREATE POLICY "Public can view approved alumni profiles"
  ON alumni_profiles FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = alumni_profiles.user_id
      AND users.status = 'approved'
    )
  );

CREATE POLICY "Alumni can view own profile"
  ON alumni_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = alumni_profiles.user_id
      AND users.auth_user_id = auth.uid()
    )
  );

-- RLS Policies for teacher_profiles
CREATE POLICY "Public can view approved teacher profiles"
  ON teacher_profiles FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = teacher_profiles.user_id
      AND users.status = 'approved'
    )
  );

CREATE POLICY "Teachers can view own profile"
  ON teacher_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = teacher_profiles.user_id
      AND users.auth_user_id = auth.uid()
    )
  );

-- RLS Policies for site_settings
CREATE POLICY "Public can view site settings"
  ON site_settings FOR SELECT
  TO public
  USING (true);

-- RLS Policies for news
CREATE POLICY "Public can view news"
  ON news FOR SELECT
  TO public
  USING (true);

-- RLS Policies for activities
CREATE POLICY "Public can view activities"
  ON activities FOR SELECT
  TO public
  USING (true);

-- RLS Policies for gallery_albums
CREATE POLICY "Public can view gallery albums"
  ON gallery_albums FOR SELECT
  TO public
  USING (true);

-- RLS Policies for gallery_photos
CREATE POLICY "Public can view gallery photos"
  ON gallery_photos FOR SELECT
  TO public
  USING (true);

-- RLS Policies for comments
CREATE POLICY "Public can view comments"
  ON comments FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated approved users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id)
    AND EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id
      AND users.status = 'approved'
    )
  );

CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (
    auth.uid() = (SELECT auth_user_id FROM users WHERE id = user_id)
  );

-- Insert default site settings
INSERT INTO site_settings (site_title, site_slogan)
VALUES (
  'Sistem Informasi Alumni SMKS BINONG PERMAI',
  'Menghubungkan Alumni, Membangun Masa Depan'
)
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status_role ON users(status, role);
CREATE INDEX IF NOT EXISTS idx_alumni_graduation_year ON alumni_profiles(graduation_year);
CREATE INDEX IF NOT EXISTS idx_comments_content ON comments(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_gallery_photos_album ON gallery_photos(album_id);