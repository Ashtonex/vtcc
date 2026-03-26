import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Bell, ChevronRight } from 'lucide-react-native';
import { Link } from 'expo-router';

const ANNOUNCEMENTS: { id: string; title: string; date: string }[] = [];

export default function Announcements() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Announcements</Text>
        <Link href="/">
          <Text style={styles.seeAll}>See All</Text>
        </Link>
      </View>
      
      {ANNOUNCEMENTS.length === 0 ? (
        <View style={styles.emptyState}>
          <Bell size={32} color="#CCC" />
          <Text style={styles.emptyText}>No announcements yet</Text>
        </View>
      ) : (
        ANNOUNCEMENTS.map((item) => (
          <TouchableOpacity key={item.id} style={styles.announcementCard}>
            <View style={styles.dot} />
            <View style={styles.content}>
              <Text style={styles.announcementTitle}>{item.title}</Text>
              <Text style={styles.announcementDate}>{item.date}</Text>
            </View>
            <ChevronRight size={20} color="#CCC" />
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAll: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  announcementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFD700',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  announcementDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
});
