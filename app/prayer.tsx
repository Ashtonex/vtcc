import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl, Image
} from 'react-native';
import { Heart, Plus, Send, Eye, ThumbsUp, MessageCircle, Lock } from 'lucide-react-native';
import { useAuth } from '@/context/auth';
import { getPrayerRequests, createPrayerRequest, togglePrayerLike } from '@/lib/services';
import type { PrayerRequest as PrayerRequestType } from '@/types/database';

export default function PrayerScreen() {
  const { user } = useAuth();
  const [prayers, setPrayers] = useState<PrayerRequestType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newPrayer, setNewPrayer] = useState({ title: '', content: '', isPrivate: false });

  const loadPrayers = useCallback(async () => {
    try {
      const data = await getPrayerRequests({ status: 'pending', private: false });
      setPrayers(data);
    } catch (error) {
      console.error('Error loading prayers:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPrayers();
  }, [loadPrayers]);

  const onRefresh = () => {
    setRefreshing(true);
    loadPrayers();
  };

  const handleSubmit = async () => {
    if (!newPrayer.title || !newPrayer.content) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await createPrayerRequest({
        title: newPrayer.title,
        content: newPrayer.content,
        is_private: newPrayer.isPrivate,
      });
      setNewPrayer({ title: '', content: '', isPrivate: false });
      setShowModal(false);
      Alert.alert('Success', 'Your prayer request has been submitted');
      loadPrayers();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit prayer request');
    }
  };

  const handleLike = async (prayerId: string) => {
    await togglePrayerLike(prayerId);
    loadPrayers();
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

  const renderPrayer = ({ item }: { item: PrayerRequestType }) => (
    <View style={styles.prayerCard}>
      <View style={styles.prayerHeader}>
        <View style={styles.userInfo}>
          <Image 
            source={{ uri: item.user?.avatar_url || 'https://i.pravatar.cc/150' }} 
            style={styles.avatar}
          />
          <View>
            <View style={styles.nameRow}>
              <Text style={styles.userName}>{item.user?.full_name || 'Anonymous'}</Text>
              {item.is_private && <Lock size={12} color="#999" />}
            </View>
            <Text style={styles.prayerDate}>{formatTimeAgo(item.created_at)}</Text>
          </View>
        </View>
        {item.status === 'answered' && (
          <View style={styles.answeredBadge}>
            <Text style={styles.answeredText}>ANSWERED</Text>
          </View>
        )}
      </View>

      <Text style={styles.prayerTitle}>{item.title}</Text>
      <Text style={styles.prayerContent}>{item.content}</Text>

      <View style={styles.prayerActions}>
        <TouchableOpacity 
          style={[styles.actionBtn, item.is_liked && styles.actionBtnActive]}
          onPress={() => handleLike(item.id)}
        >
          <ThumbsUp size={16} color={item.is_liked ? '#FFD700' : '#666'} />
          <Text style={[styles.actionText, item.is_liked && styles.actionTextActive]}>{item.likes_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Eye size={16} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Prayer Wall</Text>
        <Text style={styles.pageSubtitle}>Submit and pray for each other</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : (
        <FlatList
          data={prayers}
          renderItem={renderPrayer}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No Prayer Requests</Text>
              <Text style={styles.emptyText}>Be the first to share a prayer request</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowModal(true)}
      >
        <Plus size={24} color="#000" />
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Prayer Request</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.closeBtn}>Cancel</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput 
                style={styles.input}
                placeholder="What are you praying for?"
                value={newPrayer.title}
                onChangeText={(text) => setNewPrayer(prev => ({ ...prev, title: text }))}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Details</Text>
              <TextInput 
                style={[styles.input, styles.textArea]}
                placeholder="Share more details..."
                value={newPrayer.content}
                onChangeText={(text) => setNewPrayer(prev => ({ ...prev, content: text }))}
                multiline
                numberOfLines={4}
              />
            </View>

            <TouchableOpacity 
              style={styles.privateToggle}
              onPress={() => setNewPrayer(prev => ({ ...prev, isPrivate: !prev.isPrivate }))}
            >
              <Lock size={18} color={newPrayer.isPrivate ? '#FFD700' : '#666'} />
              <Text style={[styles.privateText, newPrayer.isPrivate && styles.privateTextActive]}>
                Private request (only leaders can see)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              <Send size={18} color="#000" />
              <Text style={styles.submitBtnText}>Submit Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#1B1B1B',
    paddingTop: 60,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  list: {
    padding: 20,
    paddingBottom: 100,
  },
  prayerCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  prayerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  prayerDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  answeredBadge: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  answeredText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  prayerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  prayerContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  prayerActions: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  actionBtnActive: {
    backgroundColor: '#FFF9E6',
  },
  actionTextActive: {
    color: '#FFD700',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeBtn: {
    fontSize: 16,
    color: '#666',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    fontSize: 14,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  privateToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  privateText: {
    fontSize: 14,
    color: '#666',
  },
  privateTextActive: {
    color: '#FFD700',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 8,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
