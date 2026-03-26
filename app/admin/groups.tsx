import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  Modal, TextInput, Alert, ActivityIndicator, RefreshControl
} from 'react-native';
import { Plus, Users, MoreVertical, Edit, Trash2, UserCheck } from 'lucide-react-native';
import AdminLayout from '@/components/AdminLayout';
import { getMinistries, createMinistry, updateMinistry, deleteMinistry, getMembers } from '@/lib/services';
import type { Ministry, Profile } from '@/types/database';

const CATEGORIES = ['Music', 'Youth', 'Women', 'Men', 'Media', 'Children', 'Other'];

export default function AdminGroups() {
  const [groups, setGroups] = useState<Ministry[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Ministry | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [category, setCategory] = useState('Other');

  const loadGroups = useCallback(async () => {
    try {
      const [groupsData, membersData] = await Promise.all([
        getMinistries({ active: true }),
        getMembers({ status: 'active' }),
      ]);
      setGroups(groupsData);
      setMembers(membersData.data);
    } catch (error) {
      console.error('Error loading groups:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const onRefresh = () => {
    setRefreshing(true);
    loadGroups();
  };

  const openModal = (group?: Ministry) => {
    if (group) {
      setEditingGroup(group);
      setName(group.name);
      setDescription(group.description || '');
      setLeaderId(group.leader_id || '');
      setCategory(group.category || 'Other');
    } else {
      setEditingGroup(null);
      setName('');
      setDescription('');
      setLeaderId('');
      setCategory('Other');
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!name) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    try {
      const updates = {
        name,
        description: description || undefined,
        category: category || undefined,
      };
      
      if (editingGroup) {
        await updateMinistry(editingGroup.id, updates);
        Alert.alert('Success', 'Group updated');
      } else {
        await createMinistry(updates);
        Alert.alert('Success', 'Group created');
      }
      setShowModal(false);
      loadGroups();
    } catch (error) {
      Alert.alert('Error', 'Failed to save group');
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Group', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteMinistry(id);
        loadGroups();
      }}
    ]);
  };

  const renderGroup = ({ item }: { item: Ministry }) => (
    <View style={styles.groupCard}>
      <View style={styles.groupHeader}>
        <View style={styles.groupInfo}>
          <Text style={styles.groupName}>{item.name}</Text>
          <Text style={styles.groupCategory}>{item.category}</Text>
        </View>
        <TouchableOpacity onPress={() => openModal(item)}>
          <MoreVertical size={20} color="#999" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.groupDesc} numberOfLines={2}>{item.description}</Text>
      
      <View style={styles.groupMeta}>
        <View style={styles.metaItem}>
          <Users size={14} color="#666" />
          <Text style={styles.metaText}>{item.members_count || 0} members</Text>
        </View>
        <View style={styles.metaItem}>
          <UserCheck size={14} color="#666" />
          <Text style={styles.metaText}>{item.leader?.full_name || 'No leader'}</Text>
        </View>
      </View>

      <View style={styles.groupActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => openModal(item)}>
          <Edit size={16} color="#4D96FF" />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.id)}>
          <Trash2 size={16} color="#E74C3C" />
          <Text style={[styles.actionText, { color: '#E74C3C' }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <AdminLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>Groups</Text>
            <Text style={styles.pageSubtitle}>{groups.length} groups</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => openModal()}>
            <Plus size={18} color="#000" />
            <Text style={styles.addBtnText}>Add Group</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4D96FF" />
          </View>
        ) : (
          <FlatList
            data={groups}
            renderItem={renderGroup}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={<View style={styles.loadingContainer}><Text>No groups found</Text></View>}
          />
        )}

        <Modal visible={showModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingGroup ? 'Edit Group' : 'New Group'}
                </Text>
                <TouchableOpacity onPress={() => setShowModal(false)}>
                  <Text style={styles.closeBtn}>Cancel</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Group Name *</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Enter group name..."
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput 
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter description..."
                  value={description}
                  onChangeText={setDescription}
                  multiline
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Group Leader</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Select from members..."
                  value={leaderId ? members.find(m => m.id === leaderId)?.full_name || '' : ''}
                  editable={false}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categoryGrid}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity 
                      key={cat}
                      style={[styles.categoryBtn, category === cat && styles.categoryBtnActive]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleSave}>
                <Text style={styles.submitBtnText}>
                  {editingGroup ? 'Update' : 'Create'} Group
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
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  pageSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addBtnText: { fontWeight: '600', color: '#000' },
  groupCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  groupInfo: {},
  groupName: { fontSize: 18, fontWeight: '600', color: '#333' },
  groupCategory: { fontSize: 12, color: '#FFD700', fontWeight: '600', marginTop: 4 },
  groupDesc: { fontSize: 14, color: '#666', marginTop: 8 },
  groupMeta: { flexDirection: 'row', gap: 16, marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, color: '#666' },
  groupActions: { flexDirection: 'row', gap: 16, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 12, fontWeight: '600', color: '#333' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  closeBtn: { fontSize: 16, color: '#666' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { backgroundColor: '#F3F4F6', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, fontSize: 14 },
  textArea: { height: 80, textAlignVertical: 'top' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F3F4F6' },
  categoryBtnActive: { backgroundColor: '#FFD700' },
  categoryText: { fontSize: 12, fontWeight: '600', color: '#666' },
  categoryTextActive: { color: '#000' },
  submitBtn: { backgroundColor: '#FFD700', paddingVertical: 16, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  submitBtnText: { fontSize: 16, fontWeight: 'bold', color: '#000' },
});
