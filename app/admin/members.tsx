import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, Modal, Alert, Image, ActivityIndicator, RefreshControl
} from 'react-native';
import { Search, Filter, MoreVertical, Shield, UserPlus, Download } from 'lucide-react-native';
import AdminLayout from '@/components/AdminLayout';
import { getMembers, updateMemberRole, deleteMember, getMinistries } from '@/lib/services';
import type { Profile, Ministry } from '@/types/database';

export default function AdminMembers() {
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<Profile | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [members, setMembers] = useState<Profile[]>([]);
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMembers = useCallback(async () => {
    try {
      const { data, count } = await getMembers({ 
        search: search || undefined,
        role: filterRole || undefined,
        status: 'active'
      });
      setMembers(data);
    } catch (error) {
      console.error('Error loading members:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, filterRole]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  useEffect(() => {
    getMinistries().then(setMinistries);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadMembers();
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    const success = await updateMemberRole(userId, newRole);
    if (success) {
      Alert.alert('Success', 'Member role updated');
      loadMembers();
      setShowModal(false);
    } else {
      Alert.alert('Error', 'Failed to update role');
    }
  };

  const handleDelete = async (userId: string) => {
    Alert.alert(
      'Remove Member',
      'Are you sure you want to remove this member?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: async () => {
          const success = await deleteMember(userId);
          if (success) {
            Alert.alert('Success', 'Member removed');
            loadMembers();
            setShowModal(false);
          }
        }}
      ]
    );
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: '#FFD700',
      pastor: '#9B59B6',
      leader: '#4D96FF',
      member: '#6BCB77',
    };
    return colors[role] || '#666';
  };

  const renderMember = ({ item }: { item: Profile }) => (
    <TouchableOpacity 
      style={styles.memberCard}
      onPress={() => {
        setSelectedMember(item);
        setShowModal(true);
      }}
    >
      <Image source={{ uri: item.avatar_url || 'https://i.pravatar.cc/150' }} style={styles.avatar} />
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{item.full_name}</Text>
        <Text style={styles.memberEmail}>{item.email}</Text>
        <View style={styles.memberMeta}>
          <View style={[styles.roleBadge, { backgroundColor: getRoleBadge(item.role) + '20' }]}>
            <Text style={[styles.roleText, { color: getRoleBadge(item.role) }]}>{item.role}</Text>
          </View>
          <Text style={styles.department}>{item.status}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.moreBtn}>
        <MoreVertical size={20} color="#999" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <AdminLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>Members</Text>
            <Text style={styles.pageSubtitle}>{members.length} total members</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.exportBtn}>
              <Download size={18} color="#666" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBtn}>
              <UserPlus size={18} color="#000" />
              <Text style={styles.addBtnText}>Add Member</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filters}>
          <View style={styles.searchBox}>
            <Search size={18} color="#999" />
            <TextInput 
              style={styles.searchInput}
              placeholder="Search members..."
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <Filter size={18} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.filterTabs}>
          {['all', 'admin', 'pastor', 'leader', 'member'].map((role) => (
            <TouchableOpacity 
              key={role}
              style={[styles.filterTab, filterRole === (role === 'all' ? null : role) && styles.filterTabActive]}
              onPress={() => setFilterRole(role === 'all' ? null : role)}
            >
              <Text style={[styles.filterTabText, filterRole === (role === 'all' ? null : role) && styles.filterTabTextActive]}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4D96FF" />
          </View>
        ) : (
          <FlatList
            data={members}
            renderItem={renderMember}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No members found</Text>
              </View>
            }
          />
        )}

        <Modal visible={showModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedMember && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Member Details</Text>
                    <TouchableOpacity onPress={() => setShowModal(false)}>
                      <Text style={styles.closeBtn}>Close</Text>
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.modalBody}>
                    <Image source={{ uri: selectedMember.avatar_url || 'https://i.pravatar.cc/150' }} style={styles.modalAvatar} />
                    <Text style={styles.modalName}>{selectedMember.full_name}</Text>
                    <View style={[styles.modalRoleBadge, { backgroundColor: getRoleBadge(selectedMember.role) + '20' }]}>
                      <Text style={[styles.modalRoleText, { color: getRoleBadge(selectedMember.role) }]}>
                        {selectedMember.role.toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.modalDetails}>
                      <View style={styles.modalDetail}>
                        <Text style={styles.modalDetailLabel}>Email</Text>
                        <Text style={styles.modalDetailValue}>{selectedMember.email}</Text>
                      </View>
                      <View style={styles.modalDetail}>
                        <Text style={styles.modalDetailLabel}>Phone</Text>
                        <Text style={styles.modalDetailValue}>{selectedMember.phone || 'N/A'}</Text>
                      </View>
                      <View style={styles.modalDetail}>
                        <Text style={styles.modalDetailLabel}>Status</Text>
                        <Text style={styles.modalDetailValue}>{selectedMember.status}</Text>
                      </View>
                      <View style={styles.modalDetail}>
                        <Text style={styles.modalDetailLabel}>Join Date</Text>
                        <Text style={styles.modalDetailValue}>{new Date(selectedMember.created_at).toLocaleDateString()}</Text>
                      </View>
                    </View>

                    <View style={styles.modalActions}>
                      <TouchableOpacity 
                        style={styles.modalActionBtn}
                        onPress={() => {
                          Alert.alert('Change Role', 'Select new role', [
                            { text: 'Admin', onPress: () => handleRoleChange(selectedMember.id, 'admin') },
                            { text: 'Pastor', onPress: () => handleRoleChange(selectedMember.id, 'pastor') },
                            { text: 'Leader', onPress: () => handleRoleChange(selectedMember.id, 'leader') },
                            { text: 'Member', onPress: () => handleRoleChange(selectedMember.id, 'member') },
                            { text: 'Cancel', style: 'cancel' },
                          ]);
                        }}
                      >
                        <Shield size={18} color="#4D96FF" />
                        <Text style={styles.modalActionText}>Change Role</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.modalActionBtn, styles.dangerBtn]}
                        onPress={() => handleDelete(selectedMember.id)}
                      >
                        <Text style={styles.dangerText}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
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
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  exportBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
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
  filters: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
  },
  filterTabActive: {
    backgroundColor: '#FFD700',
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  filterTabTextActive: {
    color: '#000',
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  memberEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  memberMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  department: {
    fontSize: 12,
    color: '#666',
  },
  moreBtn: {
    padding: 8,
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
  modalBody: {
    alignItems: 'center',
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
  },
  modalName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  modalRoleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  },
  modalRoleText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalDetails: {
    width: '100%',
    marginTop: 24,
  },
  modalDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalDetailLabel: {
    fontSize: 14,
    color: '#666',
  },
  modalDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  modalActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  dangerBtn: {
    backgroundColor: '#FEE2E2',
  },
  dangerText: {
    color: '#E74C3C',
    fontWeight: '600',
  },
});
