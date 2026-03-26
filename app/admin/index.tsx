import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { 
  Users, DollarSign, Bell, MessageSquare, Calendar, 
  TrendingUp, Eye, Heart, Shield
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import AdminLayout from '@/components/AdminLayout';
import { getDashboardStats, getAnnouncements, getEvents } from '@/lib/services';

const { width } = Dimensions.get('window');

const QUICK_ACTIONS = [
  { id: 'announcement', label: 'Post Announcement', icon: Bell, color: '#F39C12', route: '/admin/announcements' },
  { id: 'sermon', label: 'Upload Sermon', icon: Calendar, color: '#9B59B6', route: '/admin/sermons' },
  { id: 'event', label: 'Create Event', icon: Calendar, color: '#4D96FF', route: '/admin/events' },
  { id: 'groups', label: 'Manage Groups', icon: Users, color: '#9B59B6', route: '/admin/groups' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<{
    members: number;
    ministries: number;
    events: number;
    announcements: number;
    donations: { total: number; thisMonth: number };
  } | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, announcements, events] = await Promise.all([
        getDashboardStats(),
        getAnnouncements({ limit: 3 }),
        getEvents({ upcoming: true, limit: 3 }),
      ]);
      setStats(statsData);

      const activities = [
        ...announcements.map(a => ({
          id: a.id,
          type: 'announcement',
          user: a.author?.full_name || 'Admin',
          action: `posted: "${a.title.substring(0, 30)}${a.title.length > 30 ? '...' : ''}"`,
          time: formatTimeAgo(a.created_at),
        })),
        ...events.map(e => ({
          id: e.id,
          type: 'event',
          user: 'Admin',
          action: `created event: "${e.title}"`,
          time: formatTimeAgo(e.created_at),
        })),
      ].sort((a, b) => a.time.localeCompare(b.time)).slice(0, 5);

      setRecentActivity(activities);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount.toFixed(0)}`;
  };

  if (loading) {
    return (
      <AdminLayout>
        <View style={[styles.container, styles.loadingContainer]}>
          <ActivityIndicator size="large" color="#4D96FF" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <View style={styles.container}>
        <Text style={styles.pageTitle}>Dashboard Overview</Text>
        <Text style={styles.pageSubtitle}>Welcome back! Here's what's happening today.</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#4D96FF20' }]}>
              <Users size={24} color="#4D96FF" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats?.members || 0}</Text>
              <Text style={styles.statLabel}>Total Members</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#27AE6020' }]}>
              <DollarSign size={24} color="#27AE60" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{formatCurrency(stats?.donations.total || 0)}</Text>
              <Text style={styles.statLabel}>Total Giving</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#F39C1220' }]}>
              <Bell size={24} color="#F39C12" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats?.announcements || 0}</Text>
              <Text style={styles.statLabel}>Announcements</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#9B59B620' }]}>
              <Calendar size={24} color="#9B59B6" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats?.ministries || 0}</Text>
              <Text style={styles.statLabel}>Active Groups</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity 
                key={action.id} 
                style={styles.actionCard}
                onPress={() => router.push(action.route as any)}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.color + '15' }]}>
                  <action.icon size={24} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityList}>
            {recentActivity.length > 0 ? recentActivity.map((item: any) => (
              <View key={item.id} style={styles.activityItem}>
                <View style={[
                  styles.activityDot, 
                  { backgroundColor: item.type === 'giving' ? '#27AE60' : item.type === 'announcement' ? '#F39C12' : '#4D96FF' }
                ]} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>
                    <Text style={styles.activityUser}>{item.user}</Text> {item.action}
                  </Text>
                  <Text style={styles.activityTime}>{item.time}</Text>
                </View>
              </View>
            )) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No recent activity</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Status</Text>
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <View style={styles.statusItem}>
                <Eye size={18} color="#4D96FF" />
                <Text style={styles.statusLabel}>Live Stream</Text>
              </View>
              <Text style={styles.statusValue}>Offline</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={styles.statusItem}>
                <Shield size={18} color="#27AE60" />
                <Text style={styles.statusLabel}>System Health</Text>
              </View>
              <Text style={[styles.statusValue, { color: '#27AE60' }]}>Healthy</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={styles.statusItem}>
                <Heart size={18} color="#E74C3C" />
                <Text style={styles.statusLabel}>Database</Text>
              </View>
              <Text style={[styles.statusValue, { color: '#27AE60' }]}>Connected</Text>
            </View>
          </View>
        </View>
      </View>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 52) / 2,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statChangeText: {
    fontSize: 12,
    color: '#27AE60',
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: (width - 60) / 2,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  activityList: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityUser: {
    fontWeight: '600',
    color: '#333',
  },
  activityText: {
    fontSize: 14,
    color: '#666',
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  statusCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusLabel: {
    fontSize: 14,
    color: '#333',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
});
