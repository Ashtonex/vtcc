import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  Modal, Alert, Image 
} from 'react-native';
import { Shield, ChevronRight, UserCheck, UserX, Crown } from 'lucide-react-native';
import AdminLayout from '@/components/AdminLayout';
import { UserRole, ROLE_PERMISSIONS } from '@/constants/church';

type RoleMember = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  lastUpdated: string;
};

const MOCK_ROLE_MEMBERS: RoleMember[] = [
  { id: '1', name: 'Bishop T.E.C Manhanga', email: 'bishop@church.org', avatar: 'https://i.pravatar.cc/150?u=bishop', role: 'admin', lastUpdated: '2024-01-01' },
  { id: '2', name: 'Pastor John Doe', email: 'pastor@church.org', avatar: 'https://i.pravatar.cc/150?u=pastor', role: 'pastor', lastUpdated: '2024-01-05' },
  { id: '3', name: 'Jane Smith', email: 'jane@church.org', avatar: 'https://i.pravatar.cc/150?u=jane3', role: 'leader', lastUpdated: '2024-01-10' },
  { id: '4', name: 'Mike Johnson', email: 'mike@church.org', avatar: 'https://i.pravatar.cc/150?u=mike', role: 'member', lastUpdated: '2024-01-15' },
];

const ROLE_INFO: Record<UserRole, { label: string; color: string; description: string; icon: any }> = {
  admin: { label: 'Administrator', color: '#FFD700', description: 'Full system access', icon: Crown },
  pastor: { label: 'Pastor', color: '#9B59B6', description: 'Content & live stream management', icon: Shield },
  leader: { label: 'Leader', color: '#4D96FF', description: 'Group & member management', icon: UserCheck },
  member: { label: 'Member', color: '#6BCB77', description: 'Basic access', icon: UserX },
};

export default function AdminRoles() {
  const [members, setMembers] = useState(MOCK_ROLE_MEMBERS);
  const [selectedMember, setSelectedMember] = useState<RoleMember | null>(null);
  const [showModal, setShowModal] = useState(false);

  const getRoleInfo = (role: UserRole) => ROLE_INFO[role];

  const handleRoleChange = (newRole: UserRole) => {
    if (selectedMember) {
      setMembers(members.map(m => 
        m.id === selectedMember.id ? { ...m, role: newRole, lastUpdated: new Date().toISOString().split('T')[0] } : m
      ));
      setShowModal(false);
      Alert.alert('Success', `Role updated to ${ROLE_INFO[newRole].label}`);
    }
  };

  const renderMember = ({ item }: { item: RoleMember }) => {
    const roleInfo = getRoleInfo(item.role);
    return (
      <TouchableOpacity 
        style={styles.memberCard}
        onPress={() => {
          setSelectedMember(item);
          setShowModal(true);
        }}
      >
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>{item.name}</Text>
          <Text style={styles.memberEmail}>{item.email}</Text>
        </View>
        <View style={[styles.roleBadge, { backgroundColor: roleInfo.color + '20' }]}>
          <roleInfo.icon size={12} color={roleInfo.color} />
          <Text style={[styles.roleText, { color: roleInfo.color }]}>{roleInfo.label}</Text>
        </View>
        <ChevronRight size={20} color="#CCC" />
      </TouchableOpacity>
    );
  };

  return (
    <AdminLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>Role Management</Text>
            <Text style={styles.pageSubtitle}>Assign and manage user roles</Text>
          </View>
        </View>

        <View style={styles.rolesOverview}>
          {(['admin', 'pastor', 'leader', 'member'] as UserRole[]).map((role) => {
            const info = ROLE_INFO[role];
            const count = members.filter(m => m.role === role).length;
            return (
              <View key={role} style={styles.roleCard}>
                <View style={[styles.roleIcon, { backgroundColor: info.color + '20' }]}>
                  <info.icon size={20} color={info.color} />
                </View>
                <Text style={styles.roleCount}>{count}</Text>
                <Text style={styles.roleLabel}>{info.label}</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>All Members</Text>
        
        <FlatList
          data={members}
          renderItem={renderMember}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />

        <Modal visible={showModal} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedMember && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Change Role</Text>
                    <TouchableOpacity onPress={() => setShowModal(false)}>
                      <Text style={styles.closeBtn}>Cancel</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalMember}>
                    <Image source={{ uri: selectedMember.avatar }} style={styles.modalAvatar} />
                    <Text style={styles.modalName}>{selectedMember.name}</Text>
                    <Text style={styles.modalEmail}>{selectedMember.email}</Text>
                  </View>

                  <Text style={styles.selectLabel}>Select New Role</Text>
                  
                  <View style={styles.roleOptions}>
                    {(['admin', 'pastor', 'leader', 'member'] as UserRole[]).map((role) => {
                      const info = ROLE_INFO[role];
                      const isCurrent = selectedMember.role === role;
                      return (
                        <TouchableOpacity 
                          key={role}
                          style={[styles.roleOption, isCurrent && styles.roleOptionActive]}
                          onPress={() => handleRoleChange(role)}
                        >
                          <View style={[styles.roleOptionIcon, { backgroundColor: info.color + '20' }]}>
                            <info.icon size={20} color={info.color} />
                          </View>
                          <View style={styles.roleOptionInfo}>
                            <Text style={styles.roleOptionLabel}>{info.label}</Text>
                            <Text style={styles.roleOptionDesc}>{info.description}</Text>
                          </View>
                          {isCurrent && (
                            <View style={[styles.currentBadge, { backgroundColor: info.color }]}>
                              <Text style={styles.currentBadgeText}>Current</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    })}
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
  header: {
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
  rolesOverview: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  roleCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  roleCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  roleLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  memberEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  roleText: {
    fontSize: 11,
    fontWeight: 'bold',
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
  modalMember: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 12,
  },
  modalName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  selectLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  roleOptions: {
    gap: 12,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  roleOptionActive: {
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: '#FFF',
  },
  roleOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  roleOptionInfo: {
    flex: 1,
  },
  roleOptionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  roleOptionDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  currentBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
});
