import React from 'react';
import { StyleSheet, FlatList, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Link } from 'expo-router';
import { Users } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const columnWidth = (width - 48) / 2;

const GROUPS: { id: string; name: string; icon: string; color: string }[] = [];

export default function GroupGrid() {
  const renderItem = ({ item }: { item: typeof GROUPS[0] }) => (
    <Link href={`/groups/${item.id}`} asChild>
      <TouchableOpacity style={StyleSheet.flatten([styles.card, { backgroundColor: item.color + '15' }])}>
        <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
          <Text style={styles.icon}>{item.icon}</Text>
        </View>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.subtitle}>View Department</Text>
      </TouchableOpacity>
    </Link>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Church Groups</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>
      
      {GROUPS.length === 0 ? (
        <View style={styles.emptyState}>
          <Users size={40} color="#CCC" />
          <Text style={styles.emptyTitle}>No Groups Yet</Text>
          <Text style={styles.emptySubtitle}>Groups will appear here once added</Text>
        </View>
      ) : (
        <FlatList
          data={GROUPS}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          scrollEnabled={false}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.columnWrapper}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAll: {
    color: '#FFD700',
    fontWeight: '600',
  },
  list: {
    gap: 16,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  card: {
    width: columnWidth,
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
});
