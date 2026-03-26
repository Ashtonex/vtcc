import { supabase } from './supabase';
import type {
  Profile,
  Ministry,
  MinistryMember,
  Announcement,
  PrayerRequest,
  Event,
  Sermon,
  Donation,
  CareRequest,
  MediaPost,
  ReadingPlan,
  UserReadingProgress,
  Bookmark,
  Highlight,
  UserAchievements,
  MeetingRequest,
  Message,
} from '../types/database';

const PROFILES_TABLE = 'profiles';
const MINISTRIES_TABLE = 'ministries';
const MINISTRY_MEMBERS_TABLE = 'ministry_members';
const ANNOUNCEMENTS_TABLE = 'announcements';
const PRAYER_REQUESTS_TABLE = 'prayer_requests';
const PRAYER_LIKES_TABLE = 'prayer_likes';
const EVENTS_TABLE = 'events';
const EVENT_REGISTRATIONS_TABLE = 'event_registrations';
const SERMONS_TABLE = 'sermons';
const DONATIONS_TABLE = 'donations';
const CARE_REQUESTS_TABLE = 'care_requests';
const MEDIA_POSTS_TABLE = 'media_posts';
const MEDIA_LIKES_TABLE = 'media_likes';
const READING_PLANS_TABLE = 'reading_plans';
const USER_READING_PROGRESS_TABLE = 'user_reading_progress';
const BOOKMARKS_TABLE = 'bookmarks';
const HIGHLIGHTS_TABLE = 'highlights';
const USER_ACHIEVEMENTS_TABLE = 'user_achievements';
const MEETING_REQUESTS_TABLE = 'meeting_requests';
const MESSAGES_TABLE = 'messages';

async function getCurrentUserId(): Promise<string | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

// ==================== PROFILES / MEMBERS ====================

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from(PROFILES_TABLE)
    .select('*')
    .eq('id', userId)
    .single();
  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return data;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  return getProfile(userId);
}

export async function getMembers(options?: {
  role?: string;
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ data: Profile[]; count: number }> {
  let query = supabase.from(PROFILES_TABLE).select('*', { count: 'exact' });

  if (options?.role) {
    query = query.eq('role', options.role);
  }
  if (options?.status) {
    query = query.eq('status', options.status);
  }
  if (options?.search) {
    query = query.or(`full_name.ilike.%${options.search}%,email.ilike.%${options.search}%`);
  }

  query = query.order('created_at', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1);
  }

  const { data, error, count } = await query;
  if (error) {
    console.error('Error fetching members:', error);
    return { data: [], count: 0 };
  }
  return { data: data || [], count: count || 0 };
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
  const { data, error } = await supabase
    .from(PROFILES_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) {
    console.error('Error updating profile:', error);
    return null;
  }
  return data;
}

export async function updateMemberRole(userId: string, role: string): Promise<boolean> {
  const { error } = await supabase
    .from(PROFILES_TABLE)
    .update({ role, updated_at: new Date().toISOString() })
    .eq('id', userId);
  return !error;
}

export async function deleteMember(userId: string): Promise<boolean> {
  const { error } = await supabase
    .from(PROFILES_TABLE)
    .update({ status: 'suspended', updated_at: new Date().toISOString() })
    .eq('id', userId);
  return !error;
}

// ==================== MINISTRIES / GROUPS ====================

export async function getMinistries(options?: {
  category?: string;
  active?: boolean;
}): Promise<Ministry[]> {
  let query = supabase
    .from(MINISTRIES_TABLE)
    .select(`
      *,
      leader:profiles!ministries_leader_id_fkey(id, full_name, avatar_url),
      members:ministry_members(count)
    `);

  if (options?.category) {
    query = query.eq('category', options.category);
  }
  if (options?.active !== undefined) {
    query = query.eq('is_active', options.active);
  }

  const { data, error } = await query.order('name');
  if (error) {
    console.error('Error fetching ministries:', error);
    return [];
  }

  return (data || []).map(m => ({
    ...m,
    leader: m.leader?.[0] || null,
    members_count: m.members?.[0]?.count || 0,
  }));
}

export async function getMinistry(ministryId: string): Promise<Ministry | null> {
  const { data, error } = await supabase
    .from(MINISTRIES_TABLE)
    .select(`
      *,
      leader:profiles!ministries_leader_id_fkey(id, full_name, avatar_url),
      members:ministry_members(count)
    `)
    .eq('id', ministryId)
    .single();
  if (error) return null;
  return {
    ...data,
    leader: data.leader?.[0] || null,
    members_count: data.members?.[0]?.count || 0,
  };
}

export async function createMinistry(ministry: Partial<Ministry>): Promise<Ministry | null> {
  const { data, error } = await supabase
    .from(MINISTRIES_TABLE)
    .insert(ministry)
    .select()
    .single();
  if (error) {
    console.error('Error creating ministry:', error);
    return null;
  }
  return data;
}

export async function updateMinistry(ministryId: string, updates: Partial<Ministry>): Promise<Ministry | null> {
  const { data, error } = await supabase
    .from(MINISTRIES_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', ministryId)
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteMinistry(ministryId: string): Promise<boolean> {
  const { error } = await supabase
    .from(MINISTRIES_TABLE)
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', ministryId);
  return !error;
}

export async function joinMinistry(ministryId: string, userId?: string): Promise<boolean> {
  const uid = userId || await getCurrentUserId();
  if (!uid) return false;
  
  const { error } = await supabase
    .from(MINISTRY_MEMBERS_TABLE)
    .insert({ ministry_id: ministryId, user_id: uid });
  return !error;
}

export async function leaveMinistry(ministryId: string, userId?: string): Promise<boolean> {
  const uid = userId || await getCurrentUserId();
  if (!uid) return false;
  
  const { error } = await supabase
    .from(MINISTRY_MEMBERS_TABLE)
    .delete()
    .eq('ministry_id', ministryId)
    .eq('user_id', uid);
  return !error;
}

export async function getMinistryMembers(ministryId: string): Promise<MinistryMember[]> {
  const { data, error } = await supabase
    .from(MINISTRY_MEMBERS_TABLE)
    .select(`
      *,
      user:profiles(id, full_name, email, avatar_url, role)
    `)
    .eq('ministry_id', ministryId);
  if (error) return [];
  return (data || []).map(m => ({
    ...m,
    user: m.user?.[0] || null,
  }));
}

// ==================== ANNOUNCEMENTS ====================

export async function getAnnouncements(options?: {
  type?: string;
  active?: boolean;
  limit?: number;
}): Promise<Announcement[]> {
  let query = supabase
    .from(ANNOUNCEMENTS_TABLE)
    .select(`
      *,
      author:profiles(id, full_name, avatar_url)
    `);

  if (options?.type) {
    query = query.eq('type', options.type);
  }
  if (options?.active !== undefined) {
    query = query.eq('is_active', options.active);
  }

  query = query.order('is_pinned', { ascending: false }).order('created_at', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) return [];
  return (data || []).map(a => ({
    ...a,
    author: a.author?.[0] || null,
  }));
}

export async function createAnnouncement(announcement: Partial<Announcement>): Promise<Announcement | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(ANNOUNCEMENTS_TABLE)
    .insert({ ...announcement, author_id: userId })
    .select()
    .single();
  if (error) {
    console.error('Error creating announcement:', error);
    return null;
  }
  return data;
}

export async function updateAnnouncement(id: string, updates: Partial<Announcement>): Promise<Announcement | null> {
  const { data, error } = await supabase
    .from(ANNOUNCEMENTS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteAnnouncement(id: string): Promise<boolean> {
  const { error } = await supabase
    .from(ANNOUNCEMENTS_TABLE)
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

// ==================== PRAYER REQUESTS ====================

export async function getPrayerRequests(options?: {
  status?: string;
  private?: boolean;
  limit?: number;
}): Promise<PrayerRequest[]> {
  const userId = await getCurrentUserId();
  
  let query = supabase
    .from(PRAYER_REQUESTS_TABLE)
    .select(`
      *,
      user:profiles(id, full_name, avatar_url)
    `);

  if (options?.status) {
    query = query.eq('status', options.status);
  }
  if (options?.private === false) {
    query = query.eq('is_private', false);
  }

  query = query.order('created_at', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) return [];

  const requests = (data || []).map(p => ({
    ...p,
    user: p.user?.[0] || null,
  }));

  if (userId) {
    const { data: likes } = await supabase
      .from(PRAYER_LIKES_TABLE)
      .select('prayer_id')
      .eq('user_id', userId);
    
    const likedIds = new Set(likes?.map(l => l.prayer_id));
    return requests.map(r => ({
      ...r,
      is_liked: likedIds.has(r.id),
    }));
  }

  return requests;
}

export async function createPrayerRequest(request: Partial<PrayerRequest>): Promise<PrayerRequest | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(PRAYER_REQUESTS_TABLE)
    .insert({ ...request, user_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function updatePrayerRequest(id: string, updates: Partial<PrayerRequest>): Promise<boolean> {
  const { error } = await supabase
    .from(PRAYER_REQUESTS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

export async function deletePrayerRequest(id: string): Promise<boolean> {
  const { error } = await supabase
    .from(PRAYER_REQUESTS_TABLE)
    .delete()
    .eq('id', id);
  return !error;
}

export async function togglePrayerLike(prayerId: string): Promise<boolean> {
  const userId = await getCurrentUserId();
  if (!userId) return false;

  const { data: existing } = await supabase
    .from(PRAYER_LIKES_TABLE)
    .select('*')
    .eq('prayer_id', prayerId)
    .eq('user_id', userId)
    .single();

  if (existing) {
    await supabase.from(PRAYER_LIKES_TABLE).delete().eq('id', existing.id);
    await supabase.rpc('decrement_prayer_likes', { prayer_id: prayerId });
  } else {
    await supabase.from(PRAYER_LIKES_TABLE).insert({ prayer_id: prayerId, user_id: userId });
    await supabase.rpc('increment_prayer_likes', { prayer_id: prayerId });
  }
  return true;
}

// ==================== EVENTS ====================

export async function getEvents(options?: {
  category?: string;
  date?: string;
  upcoming?: boolean;
  limit?: number;
}): Promise<Event[]> {
  const userId = await getCurrentUserId();
  
  let query = supabase
    .from(EVENTS_TABLE)
    .select(`
      *,
      registrations:event_registrations(count)
    `);

  if (options?.category) {
    query = query.eq('category', options.category);
  }
  if (options?.date) {
    query = query.eq('date', options.date);
  }
  if (options?.upcoming) {
    query = query.gte('date', new Date().toISOString().split('T')[0]);
  }

  query = query.order('date', { ascending: true });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) return [];

  const events = (data || []).map(e => ({
    ...e,
    registrations_count: e.registrations?.[0]?.count || 0,
  }));

  if (userId) {
    const { data: regs } = await supabase
      .from(EVENT_REGISTRATIONS_TABLE)
      .select('event_id')
      .eq('user_id', userId);
    
    const registeredIds = new Set(regs?.map(r => r.event_id));
    return events.map(e => ({
      ...e,
      is_registered: registeredIds.has(e.id),
    }));
  }

  return events;
}

export async function getEvent(eventId: string): Promise<Event | null> {
  const userId = await getCurrentUserId();
  
  const { data, error } = await supabase
    .from(EVENTS_TABLE)
    .select(`
      *,
      registrations:event_registrations(count)
    `)
    .eq('id', eventId)
    .single();
  if (error) return null;

  let event = {
    ...data,
    registrations_count: data.registrations?.[0]?.count || 0,
  };

  if (userId) {
    const { data: reg } = await supabase
      .from(EVENT_REGISTRATIONS_TABLE)
      .select('*')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .single();
    event.is_registered = !!reg;
  }

  return event;
}

export async function createEvent(event: Partial<Event>): Promise<Event | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(EVENTS_TABLE)
    .insert({ ...event, author_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function updateEvent(eventId: string, updates: Partial<Event>): Promise<Event | null> {
  const { data, error } = await supabase
    .from(EVENTS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', eventId)
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteEvent(eventId: string): Promise<boolean> {
  const { error } = await supabase
    .from(EVENTS_TABLE)
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', eventId);
  return !error;
}

export async function registerForEvent(eventId: string): Promise<boolean> {
  const userId = await getCurrentUserId();
  if (!userId) return false;
  
  const { error } = await supabase
    .from(EVENT_REGISTRATIONS_TABLE)
    .insert({ event_id: eventId, user_id: userId });
  return !error;
}

export async function unregisterFromEvent(eventId: string): Promise<boolean> {
  const userId = await getCurrentUserId();
  if (!userId) return false;
  
  const { error } = await supabase
    .from(EVENT_REGISTRATIONS_TABLE)
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', userId);
  return !error;
}

// ==================== SERMONS ====================

export async function getSermons(options?: {
  series?: string;
  published?: boolean;
  limit?: number;
}): Promise<Sermon[]> {
  let query = supabase
    .from(SERMONS_TABLE)
    .select(`
      *,
      author:profiles(id, full_name, avatar_url)
    `);

  if (options?.series) {
    query = query.eq('series', options.series);
  }
  if (options?.published !== undefined) {
    query = query.eq('is_published', options.published);
  }

  query = query.order('sermon_date', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) return [];
  return (data || []).map(s => ({
    ...s,
    author: s.author?.[0] || null,
  }));
}

export async function getSermon(sermonId: string): Promise<Sermon | null> {
  const { data, error } = await supabase
    .from(SERMONS_TABLE)
    .select('*')
    .eq('id', sermonId)
    .single();
  if (error) return null;
  return data;
}

export async function createSermon(sermon: Partial<Sermon>): Promise<Sermon | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(SERMONS_TABLE)
    .insert({ ...sermon, author_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function updateSermon(sermonId: string, updates: Partial<Sermon>): Promise<Sermon | null> {
  const { data, error } = await supabase
    .from(SERMONS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', sermonId)
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteSermon(sermonId: string): Promise<boolean> {
  const { error } = await supabase
    .from(SERMONS_TABLE)
    .update({ is_published: false, updated_at: new Date().toISOString() })
    .eq('id', sermonId);
  return !error;
}

// ==================== DONATIONS ====================

export async function getDonations(userId?: string): Promise<Donation[]> {
  const currentUserId = userId || await getCurrentUserId();
  
  let query = supabase
    .from(DONATIONS_TABLE)
    .select(`
      *,
      user:profiles(id, full_name, avatar_url)
    `);

  if (currentUserId) {
    query = query.eq('user_id', currentUserId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) return [];
  return (data || []).map(d => ({
    ...d,
    user: d.user?.[0] || null,
  }));
}

export async function createDonation(donation: Partial<Donation>): Promise<Donation | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(DONATIONS_TABLE)
    .insert({ ...donation, user_id: userId, status: 'pending' })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function getDonationStats(): Promise<{ total: number; byType: Record<string, number> }> {
  const { data, error } = await supabase
    .from(DONATIONS_TABLE)
    .select('amount, type')
    .eq('status', 'confirmed');
  
  if (error || !data) return { total: 0, byType: {} };

  const total = data.reduce((sum, d) => sum + Number(d.amount), 0);
  const byType: Record<string, number> = {};
  data.forEach(d => {
    byType[d.type] = (byType[d.type] || 0) + Number(d.amount);
  });

  return { total, byType };
}

// ==================== CARE REQUESTS ====================

export async function getCareRequests(options?: {
  type?: string;
  status?: string;
  limit?: number;
}): Promise<CareRequest[]> {
  let query = supabase
    .from(CARE_REQUESTS_TABLE)
    .select(`
      *,
      user:profiles(id, full_name, avatar_url)
    `);

  if (options?.type) {
    query = query.eq('type', options.type);
  }
  if (options?.status) {
    query = query.eq('status', options.status);
  }

  query = query.order('created_at', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) return [];
  return (data || []).map(c => ({
    ...c,
    user: c.user?.[0] || null,
  }));
}

export async function createCareRequest(request: Partial<CareRequest>): Promise<CareRequest | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(CARE_REQUESTS_TABLE)
    .insert({ ...request, user_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function updateCareRequest(id: string, updates: Partial<CareRequest>): Promise<boolean> {
  const { error } = await supabase
    .from(CARE_REQUESTS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

// ==================== MEDIA POSTS ====================

export async function getMediaPosts(options?: {
  type?: string;
  published?: boolean;
  limit?: number;
}): Promise<MediaPost[]> {
  const userId = await getCurrentUserId();
  
  let query = supabase
    .from(MEDIA_POSTS_TABLE)
    .select(`
      *,
      author:profiles(id, full_name, avatar_url)
    `);

  if (options?.type) {
    query = query.eq('type', options.type);
  }
  if (options?.published !== undefined) {
    query = query.eq('is_published', options.published);
  }

  query = query.order('created_at', { ascending: false });

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) return [];

  const posts = (data || []).map(p => ({
    ...p,
    author: p.author?.[0] || null,
  }));

  if (userId) {
    const { data: likes } = await supabase
      .from(MEDIA_LIKES_TABLE)
      .select('post_id')
      .eq('user_id', userId);
    
    const likedIds = new Set(likes?.map(l => l.post_id));
    return posts.map(p => ({
      ...p,
      is_liked: likedIds.has(p.id),
    }));
  }

  return posts;
}

export async function createMediaPost(post: Partial<MediaPost>): Promise<MediaPost | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(MEDIA_POSTS_TABLE)
    .insert({ ...post, author_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function updateMediaPost(postId: string, updates: Partial<MediaPost>): Promise<MediaPost | null> {
  const { data, error } = await supabase
    .from(MEDIA_POSTS_TABLE)
    .update(updates)
    .eq('id', postId)
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteMediaPost(postId: string): Promise<boolean> {
  const { error } = await supabase
    .from(MEDIA_POSTS_TABLE)
    .delete()
    .eq('id', postId);
  return !error;
}

export async function toggleMediaLike(postId: string): Promise<boolean> {
  const userId = await getCurrentUserId();
  if (!userId) return false;

  const { data: existing } = await supabase
    .from(MEDIA_LIKES_TABLE)
    .select('*')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .single();

  if (existing) {
    await supabase.from(MEDIA_LIKES_TABLE).delete().eq('id', existing.id);
  } else {
    await supabase.from(MEDIA_LIKES_TABLE).insert({ post_id: postId, user_id: userId });
  }
  return true;
}

// ==================== BIBLE - READING PLANS ====================

export async function getReadingPlans(): Promise<ReadingPlan[]> {
  const { data, error } = await supabase
    .from(READING_PLANS_TABLE)
    .select('*')
    .eq('is_active', true)
    .order('name');
  if (error) return [];
  return data || [];
}

export async function getUserReadingProgress(userId?: string): Promise<UserReadingProgress[]> {
  const uid = userId || await getCurrentUserId();
  if (!uid) return [];

  const { data, error } = await supabase
    .from(USER_READING_PROGRESS_TABLE)
    .select(`
      *,
      plan:reading_plans(*)
    `)
    .eq('user_id', uid);
  if (error) return [];
  return (data || []).map(p => ({
    ...p,
    plan: p.plan?.[0] || null,
  }));
}

export async function startReadingPlan(planId: string): Promise<boolean> {
  const userId = await getCurrentUserId();
  if (!userId) return false;

  const { error } = await supabase
    .from(USER_READING_PROGRESS_TABLE)
    .insert({
      plan_id: planId,
      user_id: userId,
      current_day: 1,
      completed_days: 0,
    });
  return !error;
}

export async function updateReadingProgress(progressId: string, currentDay: number, completedDays: number): Promise<boolean> {
  const { error } = await supabase
    .from(USER_READING_PROGRESS_TABLE)
    .update({
      current_day: currentDay,
      completed_days: completedDays,
      updated_at: new Date().toISOString(),
    })
    .eq('id', progressId);
  return !error;
}

// ==================== BIBLE - BOOKMARKS & HIGHLIGHTS ====================

export async function getBookmarks(userId?: string): Promise<Bookmark[]> {
  const uid = userId || await getCurrentUserId();
  if (!uid) return [];

  const { data, error } = await supabase
    .from(BOOKMARKS_TABLE)
    .select('*')
    .eq('user_id', uid)
    .order('created_at', { ascending: false });
  if (error) return [];
  return data || [];
}

export async function createBookmark(bookmark: Partial<Bookmark>): Promise<Bookmark | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from(BOOKMARKS_TABLE)
    .insert({ ...bookmark, user_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteBookmark(bookmarkId: string): Promise<boolean> {
  const { error } = await supabase
    .from(BOOKMARKS_TABLE)
    .delete()
    .eq('id', bookmarkId);
  return !error;
}

export async function getHighlights(userId?: string): Promise<Highlight[]> {
  const uid = userId || await getCurrentUserId();
  if (!uid) return [];

  const { data, error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .select('*')
    .eq('user_id', uid)
    .order('created_at', { ascending: false });
  if (error) return [];
  return data || [];
}

export async function createHighlight(highlight: Partial<Highlight>): Promise<Highlight | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .insert({ ...highlight, user_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function deleteHighlight(highlightId: string): Promise<boolean> {
  const { error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .delete()
    .eq('id', highlightId);
  return !error;
}

// ==================== ACHIEVEMENTS ====================

export async function getUserAchievements(userId?: string): Promise<UserAchievements | null> {
  const uid = userId || await getCurrentUserId();
  if (!uid) return null;

  const { data, error } = await supabase
    .from(USER_ACHIEVEMENTS_TABLE)
    .select('*')
    .eq('user_id', uid)
    .single();
  if (error) return null;
  return data;
}

export async function updateUserAchievements(userId: string, updates: Partial<UserAchievements>): Promise<boolean> {
  const { error } = await supabase
    .from(USER_ACHIEVEMENTS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('user_id', userId);
  return !error;
}

export async function addPoints(userId: string, points: number): Promise<boolean> {
  const achievements = await getUserAchievements(userId);
  if (!achievements) {
    const { error } = await supabase
      .from(USER_ACHIEVEMENTS_TABLE)
      .insert({
        user_id: userId,
        achievement_type: 'general',
        points: points,
        level: 1,
      });
    return !error;
  }
  return updateUserAchievements(userId, {
    points: achievements.points + points,
    level: Math.floor((achievements.points + points) / 100) + 1,
  });
}

// ==================== MEETING REQUESTS ====================

export async function getMeetingRequests(userId?: string, asPastor?: boolean): Promise<MeetingRequest[]> {
  const currentUserId = userId || await getCurrentUserId();
  if (!currentUserId) return [];

  let query = supabase
    .from(MEETING_REQUESTS_TABLE)
    .select(`
      *,
      pastor:profiles!meeting_requests_pastor_id_fkey(id, full_name, avatar_url),
      user:profiles!meeting_requests_user_id_fkey(id, full_name, avatar_url)
    `);

  if (asPastor) {
    query = query.eq('pastor_id', currentUserId);
  } else {
    query = query.eq('user_id', currentUserId);
  }

  const { data, error } = await query.order('requested_date', { ascending: true });
  if (error) return [];
  return (data || []).map(m => ({
    ...m,
    pastor: m.pastor?.[0] || null,
    user: m.user?.[0] || null,
  }));
}

export async function createMeetingRequest(request: Partial<MeetingRequest>): Promise<MeetingRequest | null> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(MEETING_REQUESTS_TABLE)
    .insert({ ...request, user_id: userId })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function updateMeetingRequest(id: string, updates: Partial<MeetingRequest>): Promise<boolean> {
  const { error } = await supabase
    .from(MEETING_REQUESTS_TABLE)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

// ==================== MESSAGES ====================

export async function getMessages(userId?: string): Promise<Message[]> {
  const currentUserId = userId || await getCurrentUserId();
  if (!currentUserId) return [];

  const { data, error } = await supabase
    .from(MESSAGES_TABLE)
    .select(`
      *,
      sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url),
      receiver:profiles!messages_receiver_id_fkey(id, full_name, avatar_url)
    `)
    .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data || []).map(m => ({
    ...m,
    sender: m.sender?.[0] || null,
    receiver: m.receiver?.[0] || null,
  }));
}

export async function getConversation(otherUserId: string): Promise<Message[]> {
  const currentUserId = await getCurrentUserId();
  if (!currentUserId) return [];

  const { data, error } = await supabase
    .from(MESSAGES_TABLE)
    .select(`
      *,
      sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url),
      receiver:profiles!messages_receiver_id_fkey(id, full_name, avatar_url)
    `)
    .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId})`)
    .order('created_at', { ascending: true });
  if (error) return [];
  return (data || []).map(m => ({
    ...m,
    sender: m.sender?.[0] || null,
    receiver: m.receiver?.[0] || null,
  }));
}

export async function sendMessage(receiverId: string, content: string): Promise<Message | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from(MESSAGES_TABLE)
    .insert({
      sender_id: userId,
      receiver_id: receiverId,
      content,
    })
    .select()
    .single();
  if (error) return null;
  return data;
}

export async function markMessageAsRead(messageId: string): Promise<boolean> {
  const { error } = await supabase
    .from(MESSAGES_TABLE)
    .update({ is_read: true })
    .eq('id', messageId);
  return !error;
}

export async function getUnreadCount(): Promise<number> {
  const userId = await getCurrentUserId();
  if (!userId) return 0;

  const { count, error } = await supabase
    .from(MESSAGES_TABLE)
    .select('*', { count: 'exact', head: true })
    .eq('receiver_id', userId)
    .eq('is_read', false);
  
  return error ? 0 : (count || 0);
}

// ==================== DASHBOARD STATS ====================

export async function getDashboardStats(): Promise<{
  members: number;
  ministries: number;
  events: number;
  announcements: number;
  donations: { total: number; thisMonth: number };
}> {
  const [membersRes, ministriesRes, eventsRes, announcementsRes, donationsRes] = await Promise.all([
    supabase.from(PROFILES_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from(MINISTRIES_TABLE).select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from(EVENTS_TABLE).select('*', { count: 'exact', head: true }).gte('date', new Date().toISOString().split('T')[0]),
    supabase.from(ANNOUNCEMENTS_TABLE).select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from(DONATIONS_TABLE).select('amount, created_at').eq('status', 'confirmed'),
  ]);

  const donations = donationsRes.data || [];
  const thisMonth = new Date().toISOString().slice(0, 7);
  const thisMonthDonations = donations.filter(d => d.created_at.startsWith(thisMonth));

  return {
    members: membersRes.count || 0,
    ministries: ministriesRes.count || 0,
    events: eventsRes.count || 0,
    announcements: announcementsRes.count || 0,
    donations: {
      total: donations.reduce((sum, d) => sum + Number(d.amount), 0),
      thisMonth: thisMonthDonations.reduce((sum, d) => sum + Number(d.amount), 0),
    },
  };
}
