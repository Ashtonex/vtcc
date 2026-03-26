import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Users, MessageSquare, Calendar, ChevronRight, UserCheck, Bell } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
import { CHURCH } from '@/constants/church';

const { width } = Dimensions.get('window');

const MY_GROUP = {
  id: '1',
  name: 'Youth Group',
  members: 40,
  meetings: 'Friday 7:00 PM',
};

const PENDING_REQUESTS = [
  { id: '1', type: 'join', name: 'John Doe', time: '2 hours ago' },
  { id: '2', type: 'prayer', name: 'Jane Smith', time: '5 hours ago' },
];

export default function LeaderDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View>
          <Text style={styles.greeting}>Welcome, Leader</Text>
          <Text style={styles.churchName}>{CHURCH.name}</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn}>
          <Text style={styles.profileInitial}>
            {user?.user_metadata?.full_name?.charAt(0) || 'L'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>My Group</Text>
          <View style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <View style={styles.groupIcon}>
                <Users size={24} color="#FFD700" />
              </View>
              <View style={styles.groupInfo}>
                <Text style={styles.groupName}>{MY_GROUP.name}</Text>
                <Text style={styles.groupMeta}>{MY_GROUP.meetings}</Text>
              </View>
            </View>
            <View style={styles.groupStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{MY_GROUP.members}</Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
              <TouchableOpacity style={styles.viewMembersBtn}>
                <Text style={styles.viewMembersText}>View All</Text>
                <ChevronRight size={16} color="#FFD700" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pending Requests</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{PENDING_REQUESTS.length}</Text>
              </View>
            </View>
            <View style={styles.requestsList}>
              {PENDING_REQUESTS.map((request) => (
                <View key={request.id} style={styles.requestItem}>
                  <View style={[styles.requestDot, { backgroundColor: request.type === 'join' ? '#4D96FF' : '#FFD700' }]} />
                  <View style={styles.requestInfo}>
                    <Text style={styles.requestName}>{request.name}</Text>
                    <Text style={styles.requestType}>
                      {request.type === 'join' ? 'Wants to join group' : 'Prayer request'}
                    </Text>
                  </View>
                  <Text style={styles.requestTime}>{request.time}</Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard}>
              <UserCheck size={24} color="#4D96FF" />
              <Text style={styles.actionLabel}>Approve Members</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard}>
              <Bell size={24} color="#F39C12" />
              <Text style={styles.actionLabel}>Post Update</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard}>
              <Calendar size={24} color="#9B59B6" />
              <Text style={styles.actionLabel}>Schedule Event</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard}>
              <MessageSquare size={24} color="#27AE60" />
              <Text style={styles.actionLabel}>Group Chat</Text>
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
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  badge: {
    backgroundColor: '#E74C3C',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  groupCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  groupIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFD70020',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  groupMeta: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  groupStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  statItem: {},
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  viewMembersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewMembersText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  requestsList: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  requestDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  requestInfo: {
    flex: 1,
  },
  requestName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  requestType: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  requestTime: {
    fontSize: 12,
    color: '#999',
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
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    textAlign: 'center',
  },
  footerSpacer: {
    height: 100,
  },
});
