import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image, Modal, TextInput } from 'react-native';
import { Heart, MessageCircle, Share2, Plus, Send, MessageSquare } from 'lucide-react-native';

type PostType = 'testimony' | 'prayer';

interface SocialPost {
  id: string;
  user: string;
  content: string;
  avatar: string;
  timestamp: string;
  likes: number;
  comments: number;
}

const MOCK_POSTS: Record<PostType, SocialPost[]> = {
  testimony: [],
  prayer: []
};

export default function SocialWall({ type }: { type: PostType }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [newPost, setNewPost] = useState('');

  const renderItem = ({ item }: { item: SocialPost }) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View>
          <Text style={styles.userName}>{item.user}</Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
      </View>
      <Text style={styles.postContent}>{item.content}</Text>
      <View style={styles.postFooter}>
        <TouchableOpacity style={styles.actionButton}>
          <Heart size={18} color="#FF6B6B" />
          <Text style={styles.actionText}>{item.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MessageCircle size={18} color="#4D96FF" />
          <Text style={styles.actionText}>{item.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Share2 size={18} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_POSTS[type]}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <MessageSquare size={48} color="#CCC" />
            <Text style={styles.emptyTitle}>
              No {type === 'testimony' ? 'Testimonies' : 'Prayer Requests'} Yet
            </Text>
            <Text style={styles.emptySubtitle}>
              Be the first to share what God has done{type === 'prayer' ? ' or submit a prayer request' : ''}
            </Text>
          </View>
        )}
        ListHeaderComponent={() => (
          <View style={styles.listHeader}>
            <Text style={styles.title}>{type === 'testimony' ? 'Testimony Wall' : 'Prayer Wall'}</Text>
            <Text style={styles.subtitle}>
              {type === 'testimony' ? 'Share what God has done in your life.' : 'Submit your prayer requests to the community.'}
            </Text>
          </View>
        )}
      />

      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: type === 'testimony' ? '#FFD700' : '#4D96FF' }]}
        onPress={() => setModalVisible(true)}
      >
        <Plus size={24} color={type === 'testimony' ? '#000' : '#FFF'} />
      </TouchableOpacity>

      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New {type === 'testimony' ? 'Testimony' : 'Prayer Request'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtn}>Cancel</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.textInput}
              placeholder={`Write your ${type} here...`}
              multiline
              value={newPost}
              onChangeText={setNewPost}
            />
            <TouchableOpacity style={[styles.submitBtn, { backgroundColor: type === 'testimony' ? '#FFD700' : '#4D96FF' }]}>
              <Text style={[styles.submitBtnText, { color: type === 'testimony' ? '#000' : '#FFF' }]}>Post</Text>
              <Send size={18} color={type === 'testimony' ? '#000' : '#FFF'} />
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
  list: {
    padding: 20,
  },
  listHeader: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  postCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  timestamp: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  postContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#374151',
    marginBottom: 16,
  },
  postFooter: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 14,
    color: '#6B7280',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    height: '80%',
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
    color: '#111827',
  },
  closeBtn: {
    color: '#6B7280',
    fontSize: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 18,
    color: '#1F2937',
    textAlignVertical: 'top',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    gap: 10,
    marginTop: 20,
  },
  submitBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
  },
});
