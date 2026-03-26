// Database Types for Victory Tabernacle City Church App
// Run these in Supabase SQL Editor

/*
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS (extends Supabase auth.users)
CREATE TABLE public.profiles (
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
CREATE TABLE public.ministries (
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
CREATE TABLE public.ministry_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ministry_id UUID REFERENCES ministries(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(ministry_id, user_id)
);

-- ANNOUNCEMENTS
CREATE TABLE public.announcements (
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
CREATE TABLE public.prayer_requests (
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
CREATE TABLE public.prayer_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prayer_id UUID REFERENCES prayer_requests(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(prayer_id, user_id)
);

-- EVENTS
CREATE TABLE public.events (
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
CREATE TABLE public.event_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled', 'attended')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- SERMONS
CREATE TABLE public.sermons (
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

-- GIVING / DONATIONS
CREATE TABLE public.donations (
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

-- CARE REQUESTS (Community Help)
CREATE TABLE public.care_requests (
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
CREATE TABLE public.care_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  care_id UUID REFERENCES care_requests(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- MEDIA POSTS
CREATE TABLE public.media_posts (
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
CREATE TABLE public.media_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES media_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- READING PLANS
CREATE TABLE public.reading_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  total_days INTEGER DEFAULT 30,
  image_emoji TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- USER READING PROGRESS
CREATE TABLE public.user_reading_progress (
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
CREATE TABLE public.bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  book_name TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- HIGHLIGHTS
CREATE TABLE public.highlights (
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
CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MEETING REQUESTS
CREATE TABLE public.meeting_requests (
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
CREATE TABLE public.messages (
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
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sermons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies (simplified - can be made more granular)
-- Profiles: Users can read all, update own
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Admin full access (create a function)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create indexes for performance
CREATE INDEX idx_ministries_leader ON ministries(leader_id);
CREATE INDEX idx_announcements_created ON announcements(created_at DESC);
CREATE INDEX idx_prayer_requests_created ON prayer_requests(created_at DESC);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_sermons_date ON sermons(sermon_date DESC);
CREATE INDEX idx_donations_user ON donations(user_id);
CREATE INDEX idx_care_requests_type ON care_requests(type);
CREATE INDEX idx_media_posts_created ON media_posts(created_at DESC);
*/

export type UserRole = 'admin' | 'pastor' | 'leader' | 'member';
export type UserStatus = 'active' | 'inactive' | 'suspended';
export type RequestStatus = 'pending' | 'answered' | 'archived';
export type EventCategory = 'service' | 'fellowship' | 'youth' | 'ministry' | 'special' | 'children';
export type DonationType = 'tithe' | 'offering' | 'seed' | 'building' | 'missions' | 'other';
export type DonationMethod = 'cash' | 'mobile_money' | 'bank_transfer' | 'card';
export type MediaType = 'photo' | 'video' | 'lyrics' | 'devotional';
export type CareType = 'need' | 'offer';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  birthday?: string;
  address?: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface Ministry {
  id: string;
  name: string;
  description?: string;
  category?: string;
  leader_id?: string;
  leader?: Profile;
  image_url?: string;
  is_active: boolean;
  members_count?: number;
  created_at: string;
  updated_at: string;
}

export interface MinistryMember {
  id: string;
  ministry_id: string;
  user_id: string;
  role: string;
  user?: Profile;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'urgent' | 'event';
  is_pinned: boolean;
  is_active: boolean;
  author_id?: string;
  author?: Profile;
  views_count?: number;
  created_at: string;
  updated_at: string;
}

export interface PrayerRequest {
  id: string;
  user_id?: string;
  user?: Profile;
  title: string;
  content: string;
  is_private: boolean;
  status: RequestStatus;
  likes_count: number;
  is_liked?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  start_time?: string;
  end_time?: string;
  location?: string;
  category: EventCategory;
  is_recurring: boolean;
  is_active: boolean;
  author_id?: string;
  registrations_count?: number;
  is_registered?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Sermon {
  id: string;
  title: string;
  series?: string;
  preacher?: string;
  description?: string;
  sermon_date: string;
  duration?: string;
  video_url?: string;
  audio_url?: string;
  notes_url?: string;
  thumbnail_url?: string;
  views_count: number;
  is_published: boolean;
  author_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  user_id?: string;
  user?: Profile;
  amount: number;
  type: DonationType;
  method?: DonationMethod;
  reference?: string;
  is_anonymous: boolean;
  status: 'pending' | 'confirmed' | 'failed';
  created_at: string;
}

export interface CareRequest {
  id: string;
  user_id?: string;
  user?: Profile;
  type: CareType;
  title: string;
  description?: string;
  category?: string;
  is_urgent: boolean;
  status: 'open' | 'fulfilled' | 'closed';
  responses_count: number;
  created_at: string;
  updated_at: string;
}

export interface MediaPost {
  id: string;
  type: MediaType;
  title: string;
  description?: string;
  media_url?: string;
  author_id?: string;
  author?: Profile;
  likes_count: number;
  comments_count: number;
  is_published: boolean;
  is_liked?: boolean;
  created_at: string;
}

export interface ReadingPlan {
  id: string;
  name: string;
  description?: string;
  total_days: number;
  image_emoji?: string;
  is_active: boolean;
  created_at: string;
}

export interface UserReadingProgress {
  id: string;
  plan_id: string;
  plan?: ReadingPlan;
  user_id: string;
  current_day: number;
  completed_days: number;
  started_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  book_name: string;
  chapter: number;
  verse: number;
  note?: string;
  created_at: string;
}

export interface Highlight {
  id: string;
  user_id: string;
  book_name: string;
  chapter: number;
  verse_start: number;
  verse_end: number;
  color: string;
  created_at: string;
}

export interface UserAchievements {
  id: string;
  user_id: string;
  achievement_type: string;
  points: number;
  streak_days: number;
  level: number;
  badges?: string[];
  updated_at: string;
}

export interface MeetingRequest {
  id: string;
  pastor_id: string;
  pastor?: Profile;
  user_id: string;
  user?: Profile;
  requested_date: string;
  requested_time?: string;
  reason?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  sender?: Profile;
  receiver_id: string;
  receiver?: Profile;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  loading?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
