import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  ScrollView, Alert, Share, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Heart, HeartHandshake, Users, Star, Trophy, Flame, Target, Gift, Zap, Crown, Calendar, MessageCircle, Phone, BookOpen } from 'lucide-react-native';
import { getCareRequests, createCareRequest, getUserAchievements, getMembers } from '@/lib/services';
import type { CareRequest as CareRequestType, UserAchievements, Profile } from '@/types/database';

export default function CommunityScreen() {
  const [careRequests, setCareRequests] = useState<CareRequestType[]>([]);
  const [achievements, setAchievements] = useState<UserAchievements | null>(null);
  const [leaderboard, setLeaderboard] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRequest, setNewRequest] = useState({ title: '', description: '', type: 'need' as 'need' | 'offer', category: '' });

  const loadData = useCallback(async () => {
    try {
      const [careData, achievementsData, membersData] = await Promise.all([
        getCareRequests({ status: 'open' }),
        getUserAchievements(),
        getMembers({ status: 'active' }),
      ]);
      setCareRequests(careData);
      setAchievements(achievementsData);
      setLeaderboard(membersData.data.slice(0, 5));
    } catch (error) {
      console.error('Error loading community:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const userStats = achievements ? {
    level: achievements.level,
    title: 'Growing Disciple',
    points: achievements.points,
    streak: achievements.streak_days,
  } : { level: 1, title: 'New Member', points: 0, streak: 0 };

  const handleCreateRequest = async () => {
    if (!newRequest.title || !newRequest.description) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    await createCareRequest(newRequest);
    setShowCreateModal(false);
    setNewRequest({ title: '', description: '', type: 'need', category: '' });
    loadData();
  };
  const [activeTab, setActiveTab] = useState<'care' | 'rewards' | 'leaderboard'>('care');

  const renderCare = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.careActions}>
        <TouchableOpacity style={[styles.careActionBtn, styles.careNeedBtn]} onPress={() => Alert.alert('Request Help', 'This would open a form to request help from the community')}>
          <HeartHandshake size={24} color="#E74C3C" />
          <Text style={styles.careActionText}>I Need Help</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.careActionBtn, styles.careOfferBtn]} onPress={() => Alert.alert('Offer Help', 'This would open a form to offer help to the community')}>
          <Gift size={24} color="#27AE60" />
          <Text style={styles.careActionText}>I Can Help</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Urgent Needs</Text>
        {careRequests.filter((r: CareRequestType) => r.is_urgent).map((request) => (
          <View key={request.id} style={[styles.requestCard, { borderLeftColor: '#E74C3C' }]}>
            <View style={styles.requestHeader}>
              <View style={[styles.urgentBadge, { backgroundColor: '#FEE2E2' }]}>
                <Text style={styles.urgentBadgeText}>URGENT</Text>
              </View>
              <Text style={styles.requestCategory}>{request.category}</Text>
            </View>
            <Text style={styles.requestTitle}>{request.title}</Text>
            <Text style={styles.requestDesc}>{request.description}</Text>
            <View style={styles.requestFooter}>
              <Text style={styles.requestAuthor}>{request.user?.full_name || 'Anonymous'} • {new Date(request.created_at).toLocaleDateString()}</Text>
              <View style={styles.requestResponses}>
                <MessageCircle size={14} color="#666" />
                <Text style={styles.requestResponsesText}>{request.responses_count} helping</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.helpBtn}>
              <Text style={styles.helpBtnText}>Offer Help</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>All Requests</Text>
        {careRequests.map((request: CareRequestType) => (
          <View key={request.id} style={[styles.requestCard, request.is_urgent && { borderLeftColor: '#E74C3C' }]}>
            <View style={styles.requestHeader}>
              <View style={[styles.requestTypeBadge, { backgroundColor: request.type === 'need' ? '#FEE2E2' : '#D1FAE5' }]}>
                <Text style={[styles.requestTypeText, { color: request.type === 'need' ? '#E74C3C' : '#27AE60' }]}>
                  {request.type === 'need' ? 'NEED' : 'OFFER'}
                </Text>
              </View>
              <Text style={styles.requestCategory}>{request.category}</Text>
            </View>
            <Text style={styles.requestTitle}>{request.title}</Text>
            <Text style={styles.requestDesc} numberOfLines={2}>{request.description}</Text>
            <View style={styles.requestFooter}>
              <Text style={styles.requestAuthor}>{request.user?.full_name || 'Anonymous'} • {new Date(request.created_at).toLocaleDateString()}</Text>
              <TouchableOpacity>
                <Text style={styles.respondText}>Respond</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderRewards = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.userCard}>
        <View style={styles.userLevel}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelNumber}>{userStats.level}</Text>
          </View>
          <View>
            <Text style={styles.userTitle}>{userStats.title}</Text>
            <View style={styles.pointsRow}>
              <Zap size={16} color="#FFD700" />
              <Text style={styles.pointsText}>{userStats.points.toLocaleString()} points</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.streakCard}>
          <Flame size={24} color="#E74C3C" />
          <View>
            <Text style={styles.streakNumber}>{userStats.streak} days</Text>
            <Text style={styles.streakLabel}>Reading Streak</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderLeaderboard = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.leaderHeader}>
        <Crown size={32} color="#FFD700" />
        <Text style={styles.leaderTitle}>Top Contributors</Text>
        <Text style={styles.leaderSubtitle}>This month's most active members</Text>
      </View>

      {leaderboard.map((user: Profile, index: number) => (
        <View key={user.id} style={styles.leaderCard}>
          <View style={styles.leaderRank}>
            {index < 3 ? (
              <Text style={[styles.leaderRankText, { color: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32' }]}>
                {index + 1}
              </Text>
            ) : (
              <Text style={styles.leaderRankText}>{index + 1}</Text>
            )}
          </View>
          <View style={styles.leaderInfo}>
            <Text style={styles.leaderName}>{user.full_name}</Text>
            <Text style={styles.leaderPoints}>{user.role}</Text>
          </View>
          <Text style={styles.leaderBadge}>{user.role === 'admin' ? '👑' : user.role === 'pastor' ? '⭐' : '🌟'}</Text>
        </View>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Community</Text>
        <Text style={styles.pageSubtitle}>Connect & Grow Together</Text>
      </View>

      <View style={styles.tabBar}>
        {[
          { key: 'care', label: 'Care Network', icon: '❤️' },
          { key: 'rewards', label: 'Rewards', icon: '🏆' },
          { key: 'leaderboard', label: 'Leaderboard', icon: '👑' },
        ].map((tab) => (
          <TouchableOpacity 
            key={tab.key} 
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {activeTab === 'care' && renderCare()}
        {activeTab === 'rewards' && renderRewards()}
        {activeTab === 'leaderboard' && renderLeaderboard()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { padding: 20, backgroundColor: '#1B1B1B', paddingTop: 60 },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  pageSubtitle: { fontSize: 14, color: '#999', marginTop: 4 },
  tabBar: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 12, paddingHorizontal: 16 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FFD700' },
  tabText: { fontSize: 14, color: '#666', fontWeight: '500' },
  tabTextActive: { color: '#000', fontWeight: 'bold' },
  content: { flex: 1 },
  careActions: { flexDirection: 'row', padding: 16, gap: 12 },
  careActionBtn: { flex: 1, padding: 20, borderRadius: 16, alignItems: 'center' },
  careNeedBtn: { backgroundColor: '#FEE2E2' },
  careOfferBtn: { backgroundColor: '#D1FAE5' },
  careActionText: { fontSize: 14, fontWeight: 'bold', color: '#333', marginTop: 8 },
  section: { padding: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  requestCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 12, borderLeftWidth: 4 },
  requestHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  urgentBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  urgentBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#E74C3C' },
  requestTypeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  requestTypeText: { fontSize: 10, fontWeight: 'bold' },
  requestCategory: { fontSize: 12, color: '#666' },
  requestTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  requestDesc: { fontSize: 14, color: '#666', marginBottom: 8 },
  requestFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  requestAuthor: { fontSize: 12, color: '#999' },
  requestResponses: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  requestResponsesText: { fontSize: 12, color: '#666' },
  respondText: { fontSize: 12, color: '#FFD700', fontWeight: '600' },
  helpBtn: { backgroundColor: '#FFD700', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  helpBtnText: { fontSize: 14, fontWeight: 'bold', color: '#000' },
  userCard: { backgroundColor: '#1B1B1B', margin: 16, borderRadius: 16, padding: 20 },
  userLevel: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  levelBadge: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFD700', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  levelNumber: { fontSize: 24, fontWeight: 'bold', color: '#000' },
  userTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  pointsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  pointsText: { fontSize: 14, color: '#FFD700' },
  streakCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.1)', padding: 16, borderRadius: 12 },
  streakNumber: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  streakLabel: { fontSize: 12, color: '#999' },
  badgesSection: { padding: 16 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badgeItem: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, width: '47%', alignItems: 'center' },
  badgeEmoji: { fontSize: 32, marginBottom: 8 },
  badgeName: { fontSize: 14, fontWeight: '600', color: '#333' },
  achievementsSection: { padding: 16, paddingTop: 0 },
  achievementCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 12, marginBottom: 12 },
  achievementIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  achievementInfo: { flex: 1 },
  achievementName: { fontSize: 14, fontWeight: '600', color: '#333' },
  achievementProgress: { height: 6, backgroundColor: '#F3F4F6', borderRadius: 3, marginTop: 8, marginBottom: 4 },
  progressBar: { height: '100%', backgroundColor: '#FFD700', borderRadius: 3 },
  achievementProgressText: { fontSize: 12, color: '#999' },
  leaderHeader: { padding: 24, alignItems: 'center' },
  leaderTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginTop: 12 },
  leaderSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  leaderCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, marginHorizontal: 16, borderRadius: 12, marginBottom: 8 },
  leaderCardCurrent: { borderWidth: 2, borderColor: '#FFD700' },
  leaderRank: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  leaderRankText: { fontSize: 14, fontWeight: 'bold', color: '#666' },
  leaderInfo: { flex: 1 },
  leaderName: { fontSize: 16, fontWeight: '600', color: '#333' },
  leaderPoints: { fontSize: 12, color: '#666', marginTop: 2 },
  leaderBadge: { fontSize: 20 },
});