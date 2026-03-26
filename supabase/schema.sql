-- Victory Tabernacle City Church - Supabase Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables (if you want fresh start)
-- DROP TABLE IF EXISTS messages CASCADE;
-- DROP TABLE IF EXISTS meeting_requests CASCADE;
-- DROP TABLE IF EXISTS user_achievements CASCADE;
-- DROP TABLE IF EXISTS highlights CASCADE;
-- DROP TABLE IF EXISTS bookmarks CASCADE;
-- DROP TABLE IF EXISTS user_reading_progress CASCADE;
-- DROP TABLE IF EXISTS reading_plans CASCADE;
-- DROP TABLE IF EXISTS media_likes CASCADE;
-- DROP TABLE IF EXISTS media_posts CASCADE;
-- DROP TABLE IF EXISTS care_responses CASCADE;
-- DROP TABLE IF EXISTS care_requests CASCADE;
-- DROP TABLE IF EXISTS donations CASCADE;
-- DROP TABLE IF EXISTS sermons CASCADE;
-- DROP TABLE IF EXISTS event_registrations CASCADE;
-- DROP TABLE IF EXISTS events CASCADE;
-- DROP TABLE IF EXISTS prayer_likes CASCADE;
-- DROP TABLE IF EXISTS prayer_requests CASCADE;
-- DROP TABLE IF EXISTS announcements CASCADE;
-- DROP TABLE IF EXISTS ministry_members CASCADE;
-- DROP TABLE IF EXISTS ministries CASCADE;
-- DROP TABLE IF EXISTS profiles CASCADE;

-- PROFILES (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  birthday TEXT,
  address TEXT,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'pastor', 'leader', 'member')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MINISTRIES / GROUPS
CREATE TABLE IF NOT EXISTS public.ministries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  leader_id UUID REFERENCES profiles(id),
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MINISTRY MEMBERS
CREATE TABLE IF NOT EXISTS public.ministry_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ministry_id UUID REFERENCES ministries(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(ministry_id, user_id)
);

-- ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT,
  type TEXT DEFAULT 'general' CHECK (type IN ('general', 'urgent', 'event')),
  is_pinned BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  author_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRAYER REQUESTS
CREATE TABLE IF NOT EXISTS public.prayer_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  content TEXT,
  is_private BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'archived')),
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRAYER LIKES
CREATE TABLE IF NOT EXISTS public.prayer_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prayer_id UUID REFERENCES prayer_requests(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(prayer_id, user_id)
);

-- EVENTS
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  start_time TEXT,
  end_time TEXT,
  location TEXT,
  category TEXT DEFAULT 'general' CHECK (category IN ('service', 'fellowship', 'youth', 'ministry', 'special', 'children')),
  is_recurring BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  author_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- EVENT REGISTRATIONS
CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled', 'attended')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- SERMONS
CREATE TABLE IF NOT EXISTS public.sermons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  series TEXT,
  preacher TEXT,
  description TEXT,
  sermon_date DATE NOT NULL,
  duration TEXT,
  video_url TEXT,
  audio_url TEXT,
  notes_url TEXT,
  thumbnail_url TEXT,
  views_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  author_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- DONATIONS
CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  amount DECIMAL(10,2) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('tithe', 'offering', 'seed', 'building', 'missions', 'other')),
  method TEXT CHECK (method IN ('cash', 'mobile_money', 'bank_transfer', 'card')),
  reference TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CARE REQUESTS
CREATE TABLE IF NOT EXISTS public.care_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  type TEXT NOT NULL CHECK (type IN ('need', 'offer')),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  is_urgent BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'fulfilled', 'closed')),
  responses_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CARE RESPONSES
CREATE TABLE IF NOT EXISTS public.care_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  care_id UUID REFERENCES care_requests(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- MEDIA POSTS
CREATE TABLE IF NOT EXISTS public.media_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL CHECK (type IN ('photo', 'video', 'lyrics', 'devotional')),
  title TEXT NOT NULL,
  description TEXT,
  media_url TEXT,
  author_id UUID REFERENCES profiles(id),
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- MEDIA LIKES
CREATE TABLE IF NOT EXISTS public.media_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES media_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- READING PLANS
CREATE TABLE IF NOT EXISTS public.reading_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  total_days INTEGER DEFAULT 30,
  image_emoji TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- USER READING PROGRESS
CREATE TABLE IF NOT EXISTS public.user_reading_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_id UUID REFERENCES reading_plans(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  current_day INTEGER DEFAULT 0,
  completed_days INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(plan_id, user_id)
);

-- BOOKMARKS
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  book_name TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- HIGHLIGHTS
CREATE TABLE IF NOT EXISTS public.highlights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  book_name TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse_start INTEGER NOT NULL,
  verse_end INTEGER NOT NULL,
  color TEXT DEFAULT '#FFD700',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- USER ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MEETING REQUESTS
CREATE TABLE IF NOT EXISTS public.meeting_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pastor_id UUID REFERENCES profiles(id),
  user_id UUID REFERENCES profiles(id),
  requested_date DATE NOT NULL,
  requested_time TEXT,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES profiles(id),
  receiver_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ministry_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sermons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles: Everyone can read, users can update own
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Ministries: Everyone can read, authenticated can create
CREATE POLICY "Ministries are viewable by everyone" ON public.ministries FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create ministries" ON public.ministries FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admins can update ministries" ON public.ministries FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Announcements: Everyone can read active ones
CREATE POLICY "Active announcements are viewable by everyone" ON public.announcements FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage announcements" ON public.announcements FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'pastor'))
);

-- Prayer Requests: Everyone can read
CREATE POLICY "Prayer requests are viewable by everyone" ON public.prayer_requests FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create prayer requests" ON public.prayer_requests FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Events: Everyone can read active ones
CREATE POLICY "Active events are viewable by everyone" ON public.events FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage events" ON public.events FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'pastor'))
);

-- Sermons: Everyone can read published ones
CREATE POLICY "Published sermons are viewable by everyone" ON public.sermons FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage sermons" ON public.sermons FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'pastor'))
);

-- Donations: Users can see their own
CREATE POLICY "Users can view own donations" ON public.donations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create donations" ON public.donations FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Media Posts: Everyone can read published ones
CREATE POLICY "Published media posts are viewable by everyone" ON public.media_posts FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated users can create media posts" ON public.media_posts FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Messages: Users can only see their own messages
CREATE POLICY "Users can view own messages" ON public.messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Meeting Requests
CREATE POLICY "Meeting requests are viewable by everyone" ON public.meeting_requests FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create meeting requests" ON public.meeting_requests FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Create indexes for performance
CREATE INDEX idx_ministries_leader ON ministries(leader_id);
CREATE INDEX idx_announcements_created ON announcements(created_at DESC);
CREATE INDEX idx_prayer_requests_created ON prayer_requests(created_at DESC);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_sermons_date ON sermons(sermon_date DESC);
CREATE INDEX idx_donations_user ON donations(user_id);
CREATE INDEX idx_care_requests_type ON care_requests(type);
CREATE INDEX idx_media_posts_created ON media_posts(created_at DESC);

-- Create trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample data
INSERT INTO public.profiles (id, email, full_name, role, status) VALUES
  (uuid_generate_v4(), 'bishop@vtcc.org', 'Bishop T.E.C Manhanga', 'admin', 'active'),
  (uuid_generate_v4(), 'pastor@vtcc.org', 'Pastor John Doe', 'pastor', 'active'),
  (uuid_generate_v4(), 'leader@vtcc.org', 'Jane Smith', 'leader', 'active');

INSERT INTO public.ministries (name, description, category) VALUES
  ('Choir', 'Church choir ministry', 'Music'),
  ('Youth Group', 'Young adults fellowship', 'Youth'),
  ('Womens Ministry', 'Women of faith', 'Women'),
  ('Media Team', 'Audio/visual ministry', 'Media'),
  ('Ushering', 'Welcome and seating ministry', 'Service'),
  ('Security', 'Church security team', 'Service');

INSERT INTO public.announcements (title, content, type, is_pinned) VALUES
  ('Sunday Service Reminder', 'Join us this Sunday for worship at 10 AM', 'general', true),
  ('Youth Camp Registration', 'Registration is now open for the annual youth camp', 'event', false),
  ('Building Fund Update', 'Thank you for your generous contributions', 'general', false);

INSERT INTO public.events (title, description, date, start_time, end_time, location, category) VALUES
  ('Sunday Service', 'Join us for worship and the word', '2026-03-29', '10:00 AM', '12:30 PM', 'Main Sanctuary', 'service'),
  ('Midweek Service', 'Bible study and prayer', '2026-04-02', '7:00 PM', '8:30 PM', 'Main Sanctuary', 'service'),
  ('Youth Fellowship', 'Youth gathering and games', '2026-04-04', '7:00 PM', '9:00 PM', 'Youth Center', 'youth');

INSERT INTO public.sermons (title, series, preacher, sermon_date, duration, is_published) VALUES
  ('Walking in Divine Purpose', 'Purpose Series', 'Bishop T.E.C Manhanga', '2026-03-23', '45 min', true),
  ('The Power of Faith', 'Faith Series', 'Bishop T.E.C Manhanga', '2026-03-16', '52 min', true),
  ('Kingdom Principles', 'Kingdom Living', 'Pastor John Doe', '2026-03-09', '48 min', true);

INSERT INTO public.reading_plans (name, description, total_days, image_emoji) VALUES
  ('30-Day Starter', 'Perfect for beginners', 30, '🌅'),
  ('Through the Bible', 'Read the entire Bible in a year', 365, '📖'),
  ('Wisdom Seekers', 'Proverbs and wisdom literature', 90, '💡');
