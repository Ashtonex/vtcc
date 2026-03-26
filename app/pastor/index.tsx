import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, MessageSquare, Video, Calendar, Users, ChevronRight, Play, BookOpen } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
import { CHURCH } from '@/constants/church';

const { width } = Dimensions.get('window');

const QUICK_ACTIONS = [
  { id: 'announcements', label: 'Post Announcement', icon: Bell, color: '#F39C12' },
  { id: 'sermons', label: 'Upload Sermon', icon: Video, color: '#9B59B6' },
  { id: 'prayers', label: 'Prayer Requests', icon: BookOpen, color: '#4D96FF' },
  { id: 'events', label: 'Manage Events', icon: Calendar, color: '#E74C3C' },
];

const RECENT_ACTIVITY = [
  { id: '1', type: 'prayer', text: 'New prayer request from John Doe', time: '5 min ago' },
  { id: '2', type: 'testimony', text: 'Sarah posted a testimony', time: '1 hour ago' },
  { id: '3', type: 'member', text: 'New member registration', time: '2 hours ago' },
];

export default function PastorDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View>
          <Text style={styles.greeting}>Welcome, Pastor</Text>
          <Text style={styles.churchName}>{CHURCH.name}</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn}>
          <Text style={styles.profileInitial}>
            {user?.user_metadata?.full_name?.charAt(0) || 'P'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity key={action.id} style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                  <action.icon size={24} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <View style={styles.activityList}>
              {RECENT_ACTIVITY.map((item) => (
                <View key={item.id} style={styles.activityItem}>
                  <View style={[styles.activityDot, { backgroundColor: item.type === 'prayer' ? '#4D96FF' : item.type === 'testimony' ? '#FFD700' : '#6BCB77' }]} />
                  <View style={styles.activityContent}>
                    <Text style={styles.activityText}>{item.text}</Text>
                    <Text style={styles.activityTime}>{item.time}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Stats</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>24</Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>5</Text>
                <Text style={styles.statLabel}>Groups</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>3</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Live Stream</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>Manage</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.liveCard}>
              <View style={styles.liveThumbnail}>
                <View style={styles.playOverlay}>
                  <Play size={32} color="#FFD700" fill="#FFD700" />
                </View>
                <View style={styles.liveBadge}>
                  <Text style={styles.liveText}>START LIVE</Text>
                </View>
              </View>
              <View style={styles.liveInfo}>
                <Text style={styles.liveTitle}>Start Live Stream</Text>
                <Text style={styles.liveSubtitle}>Go live to all members</Text>
              </View>
              <ChevronRight size={20} color="#CCC" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footerSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#1B1B1B',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  churchName: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: '600',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: (width - 52) / 2,
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 13,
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
  activityText: {
    fontSize: 14,
    color: '#333',
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  liveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  liveThumbnail: {
    width: 80,
    height: 80,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playOverlay: {
    position: 'absolute',
  },
  liveBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'red',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  liveText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFF',
  },
  liveInfo: {
    flex: 1,
    paddingHorizontal: 16,
  },
  liveTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  liveSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  footerSpacer: {
    height: 100,
  },
});
