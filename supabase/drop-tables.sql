-- Quick Fix: Drop all tables and recreate
-- Run this in Supabase SQL Editor to fix "relation already exists" error

DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS meeting_requests CASCADE;
DROP TABLE IF EXISTS user_achievements CASCADE;
DROP TABLE IF EXISTS highlights CASCADE;
DROP TABLE IF EXISTS bookmarks CASCADE;
DROP TABLE IF EXISTS user_reading_progress CASCADE;
DROP TABLE IF EXISTS reading_plans CASCADE;
DROP TABLE IF EXISTS media_likes CASCADE;
DROP TABLE IF EXISTS media_posts CASCADE;
DROP TABLE IF EXISTS care_responses CASCADE;
DROP TABLE IF EXISTS care_requests CASCADE;
DROP TABLE IF EXISTS donations CASCADE;
DROP TABLE IF EXISTS sermons CASCADE;
DROP TABLE IF EXISTS event_registrations CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS prayer_likes CASCADE;
DROP TABLE IF EXISTS prayer_requests CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS ministry_members CASCADE;
DROP TABLE IF EXISTS ministries CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Now run the full schema from schema.sql
