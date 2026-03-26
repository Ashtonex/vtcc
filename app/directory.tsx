import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, Image, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Search, Phone, Mail, MessageSquare, Filter } from 'lucide-react-native';
import * as Linking from 'expo-linking';
import { getMembers } from '@/lib/services';
import type { Profile } from '@/types/database';

const DEPARTMENTS = ['All', 'Leadership', 'Pastoral', 'Music', 'Media', 'Women', 'Men', 'Youth', 'Children', 'Security'];

export default function DirectoryScreen() {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMembers = useCallback(async () => {
    try {
      const { data } = await getMembers({ status: 'active', search: search || undefined });
      setMembers(data);
    } catch (error) {
      console.error('Error loading members:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const onRefresh = () => {
    setRefreshing(true);
    loadMembers();
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      admin: 'Administrator',
      pastor: 'Pastor',
      leader: 'Leader',
      member: 'Member',
    };
    return labels[role] || role;
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = !search || 
      m.full_name?.toLowerCase().includes(search.toLowerCase()) || 
      m.email?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const renderMember = ({ item }: { item: Profile }) => (
    <View style={styles.memberCard}>
      <Image source={{ uri: item.avatar_url || 'https://i.pravatar.cc/150' }} style={styles.avatar} />
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{item.full_name}</Text>
        <Text style={styles.memberRole}>{getRoleLabel(item.role)}</Text>
        <View style={styles.departmentBadge}>
          <Text style={styles.departmentText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.memberActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => item.phone && Linking.openURL(`tel:${item.phone}`)}>
          <Phone size={18} color="#FFD700" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => Linking.openURL(`mailto:${item.email}`)}>
          <Mail size={18} color="#4D96FF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <MessageSquare size={18} color="#27AE60" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Directory</Text>
        <Text style={styles.pageSubtitle}>Connect with church members</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Search size={18} color="#999" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search by name or role..."
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={styles.filterSection}>
        <FlatList
          data={DEPARTMENTS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.filterChip, selectedDept === item && styles.filterChipActive]}
              onPress={() => setSelectedDept(item)}
            >
              <Text style={[styles.filterText, selectedDept === item && styles.filterTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : (
        <FlatList
          data={filteredMembers}
          renderItem={renderMember}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={() => (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No members found</Text>
            </View>
          )}
        />
      )}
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
  searchSection: {
    padding: 16,
    backgroundColor: '#FFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  filterSection: {
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginHorizontal: 4,
  },
  filterChipActive: {
    backgroundColor: '#FFD700',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: '#000',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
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
  memberRole: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  departmentBadge: {
    backgroundColor: '#FFD70020',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  departmentText: {
    fontSize: 10,
    color: '#FFD700',
    fontWeight: '600',
  },
  memberActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});
