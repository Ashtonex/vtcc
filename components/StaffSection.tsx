import React from 'react';
import { StyleSheet, View, Text, Image, ScrollView, Dimensions } from 'react-native';
import { Crown } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const STAFF: { id: string; name: string; role: string; image: string }[] = [];

export default function StaffSection() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Our Leadership</Text>
      
      {STAFF.length === 0 ? (
        <View style={styles.emptyState}>
          <Crown size={40} color="#CCC" />
          <Text style={styles.emptyTitle}>No Leadership Added</Text>
          <Text style={styles.emptySubtitle}>Church leadership will appear here</Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {STAFF.map((staff) => (
            <View key={staff.id} style={styles.card}>
              <Image source={{ uri: staff.image }} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.name}>{staff.name}</Text>
                <Text style={styles.role}>{staff.role}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 32,
    backgroundColor: '#F9F9F9',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  scroll: {
    paddingHorizontal: 16,
    gap: 16,
  },
  card: {
    width: width * 0.7,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  image: {
    width: '100%',
    height: 200,
  },
  info: {
    padding: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  role: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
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
