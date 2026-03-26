import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  ScrollView, Image, Dimensions, Modal, TextInput, Alert, Share, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Play, Pause, Heart, MessageCircle, Share2, Users, Camera, Send, Sparkles } from 'lucide-react-native';
import { getMediaPosts, toggleMediaLike, getMinistries } from '@/lib/services';
import type { MediaPost as MediaPostType, Ministry } from '@/types/database';

const { width } = Dimensions.get('window');

const CAROUSEL_ITEMS = [
  { id: '1', title: 'Worship Team', emoji: '🎵', members: 25 },
  { id: '2', title: 'Media Team', emoji: '📹', members: 12 },
  { id: '3', title: 'Ushering', emoji: '🚪', members: 18 },
  { id: '4', title: 'Security', emoji: '🛡️', members: 8 },
  { id: '5', title: 'Children', emoji: '👶', members: 30 },
  { id: '6', title: 'Youth', emoji: '⚡', members: 45 },
];

const AI_FEATURES = [
  { id: 'ask', title: 'Ask the Bible', description: 'AI-powered Bible Q&A', icon: '🤖', color: '#FFD700' },
  { id: 'summary', title: 'Sermon Summary', description: 'AI generated summaries', icon: '📝', color: '#4D96FF' },
  { id: 'prayer', title: 'Prayer Writer', description: 'Generate personalized prayers', icon: '🙏', color: '#9B59B6' },
  { id: 'devotional', title: 'Daily Devotional', description: 'AI personalized message', icon: '✨', color: '#27AE60' },
];

export default function MediaScreen() {
  const [activeTab, setActiveTab] = useState<'feed' | 'teams' | 'create' | 'ai'>('feed');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [posts, setPosts] = useState<MediaPostType[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [postsData, ministriesData] = await Promise.all([
        getMediaPosts({ published: true }),
        getMinistries({ active: true }),
      ]);
      setPosts(postsData);
      setMinistries(ministriesData);
    } catch (error) {
      console.error('Error loading media:', error);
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

  const handleLike = async (postId: string) => {
    await toggleMediaLike(postId);
    loadData();
  };

  const renderFeed = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      );
    }

    return (
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.storiesSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storiesScroll}>
            {CAROUSEL_ITEMS.map((item) => (
              <View key={item.id} style={styles.storyItem}>
                <View style={styles.storyAvatar}>
                  <Text style={styles.storyEmoji}>{item.emoji}</Text>
                </View>
                <Text style={styles.storyName} numberOfLines={1}>{item.title}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {posts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No posts yet</Text>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.postAuthor}>
                  <View style={[styles.postAuthorAvatar, { backgroundColor: '#FFD700' }]}>
                    <Text style={styles.postAuthorInitial}>
                      {post.author?.full_name?.charAt(0) || 'U'}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.postAuthorName}>{post.author?.full_name || 'Unknown'}</Text>
                    <Text style={styles.postMeta}>{new Date(post.created_at).toLocaleDateString()}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.postTitle}>{post.title}</Text>
              <Text style={styles.postDescription}>{post.description}</Text>

              <View style={styles.postActions}>
                <TouchableOpacity style={styles.postAction} onPress={() => handleLike(post.id)}>
                  <Heart size={20} color={post.is_liked ? '#E74C3C' : '#666'} fill={post.is_liked ? '#E74C3C' : 'none'} />
                  <Text style={styles.postActionText}>{post.likes_count}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postAction}>
                  <MessageCircle size={20} color="#666" />
                  <Text style={styles.postActionText}>{post.comments_count}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    );
  };

  const renderTeams = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.teamsHeader}>
        <Text style={styles.teamsTitle}>Ministry Teams</Text>
        <Text style={styles.teamsSubtitle}>Join a team and serve</Text>
      </View>
      {ministries.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No teams yet</Text>
        </View>
      ) : (
        ministries.map((team) => (
          <TouchableOpacity key={team.id} style={styles.teamCard}>
            <View style={styles.teamIcon}>
              <Text style={styles.teamEmoji}>👥</Text>
            </View>
            <View style={styles.teamInfo}>
              <Text style={styles.teamName}>{team.name}</Text>
              <Text style={styles.teamMembers}>{team.members_count || 0} members</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );

  const renderAI = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.aiHeader}>
        <Sparkles size={32} color="#FFD700" />
        <Text style={styles.aiTitle}>AI Features</Text>
        <Text style={styles.aiSubtitle}>Powered by artificial intelligence</Text>
      </View>
      <View style={styles.aiGrid}>
        {AI_FEATURES.map((feature) => (
          <TouchableOpacity key={feature.id} style={styles.aiCard}>
            <Text style={styles.aiIcon}>{feature.icon}</Text>
            <Text style={styles.aiCardTitle}>{feature.title}</Text>
            <Text style={styles.aiCardDesc}>{feature.description}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Media Hub</Text>
        <Text style={styles.pageSubtitle}>Church media and content</Text>
      </View>

      <View style={styles.tabBar}>
        {[
          { key: 'feed', icon: '📷', label: 'Feed' },
          { key: 'teams', icon: '👥', label: 'Teams' },
          { key: 'ai', icon: '✨', label: 'AI' },
        ].map((tab) => (
          <TouchableOpacity key={tab.key} style={[styles.tab, activeTab === tab.key && styles.tabActive]} onPress={() => setActiveTab(tab.key as any)}>
            <Text style={styles.tabEmoji}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {activeTab === 'feed' && renderFeed()}
        {activeTab === 'teams' && renderTeams()}
        {activeTab === 'ai' && renderAI()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { padding: 20, backgroundColor: '#1B1B1B', paddingTop: 60 },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  pageSubtitle: { fontSize: 14, color: '#999', marginTop: 4 },
  tabBar: { flexDirection: 'row', backgroundColor: '#FFF', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  tabActive: {},
  tabEmoji: { fontSize: 20, marginBottom: 4 },
  tabEmojiActive: {},
  tabLabel: { fontSize: 12, color: '#999' },
  tabLabelActive: { color: '#FFD700', fontWeight: '600' },
  content: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 14, color: '#666' },
  storiesSection: { paddingVertical: 12, backgroundColor: '#FFF' },
  storiesScroll: { paddingHorizontal: 16 },
  storyItem: { alignItems: 'center', marginRight: 16, width: 60 },
  storyAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginBottom: 4, borderWidth: 2, borderColor: '#FFD700' },
  storyEmoji: { fontSize: 24 },
  storyName: { fontSize: 11, color: '#333', textAlign: 'center' },
  postCard: { backgroundColor: '#FFF', marginTop: 12, padding: 16 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  postAuthor: { flexDirection: 'row', alignItems: 'center' },
  postAuthorAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  postAuthorInitial: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  postAuthorName: { fontSize: 14, fontWeight: '600', color: '#333' },
  postMeta: { fontSize: 12, color: '#999' },
  postTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  postDescription: { fontSize: 14, color: '#666', marginBottom: 12 },
  postActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  postAction: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  postActionText: { fontSize: 14, color: '#666', marginLeft: 4 },
  teamsHeader: { padding: 20 },
  teamsTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  teamsSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  teamCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', marginHorizontal: 16, marginBottom: 12, padding: 16, borderRadius: 12 },
  teamIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  teamEmoji: { fontSize: 24 },
  teamInfo: { flex: 1 },
  teamName: { fontSize: 16, fontWeight: '600', color: '#333' },
  teamMembers: { fontSize: 12, color: '#666', marginTop: 2 },
  aiHeader: { alignItems: 'center', padding: 20 },
  aiTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 8 },
  aiSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  aiGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  aiCard: { width: (width - 48) / 2, backgroundColor: '#FFF', margin: 8, padding: 16, borderRadius: 12, alignItems: 'center' },
  aiIcon: { fontSize: 32, marginBottom: 8 },
  aiCardTitle: { fontSize: 14, fontWeight: '600', color: '#333' },
  aiCardDesc: { fontSize: 12, color: '#666', marginTop: 4, textAlign: 'center' },
});
