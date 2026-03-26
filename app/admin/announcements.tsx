import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, Modal, Switch, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { Plus, MoreVertical, Pin, Trash2, Edit, Eye, EyeOff } from 'lucide-react-native';
import AdminLayout from '@/components/AdminLayout';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '@/lib/services';
import type { Announcement as AnnouncementType } from '@/types/database';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState<AnnouncementType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'general' | 'urgent' | 'event'>('general');
  const [isPinned, setIsPinned] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    try {
      const data = await getAnnouncements({ active: true });
      setAnnouncements(data);
    } catch (error) {
      console.error('Error loading announcements:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const onRefresh = () => {
    setRefreshing(true);
    loadAnnouncements();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    try {
      if (editingId) {
        await updateAnnouncement(editingId, { title, content, type, is_pinned: isPinned });
        Alert.alert('Success', 'Announcement updated');
      } else {
        await createAnnouncement({ title, content, type, is_pinned: isPinned });
        Alert.alert('Success', 'Announcement created');
      }
      setShowModal(false);
      resetForm();
      loadAnnouncements();
    } catch (error) {
      Alert.alert('Error', 'Failed to save announcement');
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Announcement', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteAnnouncement(id);
        loadAnnouncements();
      }}
    ]);
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setType('general');
    setIsPinned(false);
    setEditingId(null);
  };

  const openEdit = (item: AnnouncementType) => {
    setTitle(item.title);
    setContent(item.content);
    setType(item.type);
    setIsPinned(item.is_pinned);
    setEditingId(item.id);
    setShowModal(true);
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      general: '#4D96FF',
      urgent: '#E74C3C',
      event: '#9B59B6',
    };
    return colors[type] || '#666';
  };

  const renderAnnouncement = ({ item }: { item: AnnouncementType }) => (
    <View style={styles.announcementCard}>
      <View style={styles.announcementHeader}>
        <View style={styles.titleRow}>
          {item.is_pinned && <Pin size={14} color="#FFD700" />}
          <Text style={styles.announcementTitle}>{item.title}</Text>
        </View>
        <TouchableOpacity onPress={() => openEdit(item)}>
          <Edit size={20} color="#999" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.announcementContent} numberOfLines={2}>{item.content}</Text>
      
      <View style={styles.announcementFooter}>
        <View style={[styles.typeBadge, { backgroundColor: getTypeColor(item.type) + '20' }]}>
          <Text style={[styles.typeText, { color: getTypeColor(item.type) }]}>{item.type}</Text>
        </View>
        <Text style={styles.dateText}>{new Date(item.created_at).toLocaleDateString()}</Text>
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <Trash2 size={18} color="#E74C3C" />
        </TouchableOpacity>
      </View>

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>{item.is_active ? 'Active' : 'Inactive'}</Text>
        <Switch 
          value={item.is_active} 
          trackColor={{ true: '#FFD700' }}
          onValueChange={async (value) => {
            await updateAnnouncement(item.id, { is_active: value });
            loadAnnouncements();
          }}
        />
      </View>
    </View>
  );

  return (
    <AdminLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>Announcements</Text>
            <Text style={styles.pageSubtitle}>{announcements.length} total</Text>
          </View>
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={() => {
              setTitle('');
              setContent('');
              setType('general');
              setEditingId(null);
              setShowModal(true);
            }}
          >
            <Plus size={18} color="#000" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={announcements}
          renderItem={renderAnnouncement}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />

        <Modal visible={showModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingId ? 'Edit Announcement' : 'New Announcement'}
                </Text>
                <TouchableOpacity onPress={() => setShowModal(false)}>
                  <Text style={styles.closeBtn}>Cancel</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Title</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Enter title..."
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Content</Text>
                <TextInput 
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter content..."
                  value={content}
                  onChangeText={setContent}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Type</Text>
                <View style={styles.typeButtons}>
                  {(['general', 'urgent', 'event'] as const).map((t) => (
                    <TouchableOpacity 
                      key={t}
                      style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                      onPress={() => setType(t)}
                    >
                      <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.submitBtn}>
                <Text style={styles.submitBtnText}>
                  {editingId ? 'Update' : 'Publish'} Announcement
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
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
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addBtnText: {
    fontWeight: '600',
    color: '#000',
  },
  announcementCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  announcementContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  announcementFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statsText: {
    fontSize: 12,
    color: '#999',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 'auto',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  toggleLabel: {
    fontSize: 14,
    color: '#666',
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
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  typeBtnActive: {
    backgroundColor: '#FFD700',
  },
  typeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  typeBtnTextActive: {
    color: '#000',
  },
  submitBtn: {
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
