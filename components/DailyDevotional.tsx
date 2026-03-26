import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { BookOpen, ChevronRight, Sun } from 'lucide-react-native';

type Devotional = {
  id: string;
  title: string;
  verse: string;
  content: string;
  date: string;
};

const TODAY_DEVOTIONAL: Devotional | null = null;

export default function DailyDevotional() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Sun size={20} color="#FFD700" />
          <Text style={styles.title}>Daily Devotional</Text>
        </View>
        <TouchableOpacity>
          <Text style={styles.seeAll}>Archive</Text>
        </TouchableOpacity>
      </View>

      {TODAY_DEVOTIONAL ? (
        <TouchableOpacity style={styles.devotionalCard}>
          <View style={styles.dateBadge}>
            <Text style={styles.dateText}>{TODAY_DEVOTIONAL.date}</Text>
          </View>
          <Text style={styles.devotionalTitle}>{TODAY_DEVOTIONAL.title}</Text>
          <Text style={styles.verse}>{TODAY_DEVOTIONAL.verse}</Text>
          <Text style={styles.preview} numberOfLines={2}>{TODAY_DEVOTIONAL.content}</Text>
          <View style={styles.readMore}>
            <Text style={styles.readMoreText}>Read More</Text>
            <ChevronRight size={16} color="#FFD700" />
          </View>
        </TouchableOpacity>
      ) : (
        <View style={styles.emptyState}>
          <BookOpen size={32} color="#CCC" />
          <Text style={styles.emptyTitle}>Coming Soon</Text>
          <Text style={styles.emptySubtitle}>Daily devotionals will be available soon</Text>
        </View>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  devotionalCard: {
    backgroundColor: '#F9FAFB',
    padding: 20,
    borderRadius: 16,
  },
  dateBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  devotionalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  verse: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    marginBottom: 12,
  },
  preview: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});
