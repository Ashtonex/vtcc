import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList, Image } from 'react-native';
import { Video, Play, Headphones, ChevronRight } from 'lucide-react-native';

type Sermon = {
  id: string;
  title: string;
  preacher: string;
  series: string;
  date: string;
  thumbnail: string;
  duration: string;
};

const SERMONS: Sermon[] = [];

export default function SermonLibrary() {
  const renderItem = ({ item }: { item: Sermon }) => (
    <TouchableOpacity style={styles.sermonCard}>
      <View style={styles.thumbnail}>
        <View style={styles.playBtn}>
          <Play size={24} color="#FFD700" fill="#FFD700" />
        </View>
        <Text style={styles.duration}>{item.duration}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.series}>{item.series}</Text>
        <Text style={styles.sermonTitle}>{item.title}</Text>
        <Text style={styles.preacher}>{item.preacher} • {item.date}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Video size={20} color="#FFD700" />
          <Text style={styles.title}>Sermon Library</Text>
        </View>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {SERMONS.length === 0 ? (
        <View style={styles.emptyState}>
          <Headphones size={40} color="#CCC" />
          <Text style={styles.emptyTitle}>No Sermons Available</Text>
          <Text style={styles.emptySubtitle}>Sermons will appear here after each service</Text>
        </View>
      ) : (
        <FlatList
          data={SERMONS}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#F9FAFB',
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
  list: {
    gap: 16,
  },
  sermonCard: {
    width: 280,
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 16,
  },
  thumbnail: {
    width: '100%',
    height: 160,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  playBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  duration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    color: '#FFF',
  },
  info: {
    padding: 16,
  },
  series: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  sermonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  preacher: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFF',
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
    textAlign: 'center',
  },
});
