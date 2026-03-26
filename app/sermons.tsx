import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, Modal, Image, ScrollView, Share, Alert, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Play, Download, Share2, BookOpen, ChevronRight, Calendar, User, FileText } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getSermons } from '@/lib/services';
import type { Sermon as SermonType } from '@/types/database';

export default function SermonsScreen() {
  const router = useRouter();
  const [sermons, setSermons] = useState<SermonType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSermon, setSelectedSermon] = useState<SermonType | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);

  const loadSermons = useCallback(async () => {
    try {
      const data = await getSermons({ published: true });
      setSermons(data);
    } catch (error) {
      console.error('Error loading sermons:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSermons();
  }, [loadSermons]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSermons();
  };

  const renderSermon = ({ item }: { item: SermonType }) => (
    <TouchableOpacity 
      style={styles.sermonCard}
      onPress={() => {
        setSelectedSermon(item);
        setShowNotesModal(true);
      }}
    >
      <View style={styles.thumbnail}>
        <View style={styles.playOverlay}>
          <Play size={32} color="#FFD700" fill="#FFD700" />
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{item.duration}</Text>
        </View>
      </View>
      
      <View style={styles.sermonInfo}>
        <Text style={styles.seriesName}>{item.series}</Text>
        <Text style={styles.sermonTitle}>{item.title}</Text>
        <View style={styles.sermonMeta}>
          <View style={styles.metaItem}>
            <User size={12} color="#666" />
            <Text style={styles.metaText}>{item.preacher}</Text>
          </View>
          <View style={styles.metaItem}>
            <Calendar size={12} color="#666" />
            <Text style={styles.metaText}>{new Date(item.sermon_date).toLocaleDateString()}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.sermonActions}>
        {item.notes_url && (
          <View style={styles.notesBadge}>
            <FileText size={12} color="#FFD700" />
            <Text style={styles.notesText}>Notes</Text>
          </View>
        )}
        <ChevronRight size={20} color="#CCC" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Sermons</Text>
        <Text style={styles.pageSubtitle}>Watch and listen to past messages</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : (
        <FlatList
          data={sermons}
          renderItem={renderSermon}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={() => (
            <View style={styles.featuredSection}>
              <Text style={styles.sectionTitle}>Latest Message</Text>
              {sermons.length > 0 && (
                <TouchableOpacity style={styles.featuredCard} onPress={() => {
                  setSelectedSermon(sermons[0]);
                  setShowNotesModal(true);
                }}>
                  <View style={styles.featuredThumbnail}>
                    <View style={styles.playOverlay}>
                      <Play size={40} color="#FFD700" fill="#FFD700" />
                    </View>
                    <View style={styles.liveBadge}>
                      <Text style={styles.liveText}>LATEST</Text>
                    </View>
                  </View>
                  <View style={styles.featuredInfo}>
                    <Text style={styles.featuredSeries}>{sermons[0].series}</Text>
                    <Text style={styles.featuredTitle}>{sermons[0].title}</Text>
                    <Text style={styles.featuredPreacher}>{sermons[0].preacher} • {new Date(sermons[0].sermon_date).toLocaleDateString()}</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}

      <Modal visible={showNotesModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedSermon && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Sermon Details</Text>
                  <TouchableOpacity onPress={() => setShowNotesModal(false)}>
                    <Text style={styles.closeBtn}>Close</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.modalSermon}>
                    <Text style={styles.modalSeries}>{selectedSermon.series}</Text>
                    <Text style={styles.modalSermonTitle}>{selectedSermon.title}</Text>
                    <Text style={styles.modalPreacher}>By {selectedSermon.preacher}</Text>
                    <Text style={styles.modalDate}>{new Date(selectedSermon.sermon_date).toLocaleDateString()} • {selectedSermon.duration}</Text>
                  </View>

                  <View style={styles.modalActions}>
                    <TouchableOpacity style={styles.modalActionBtn}>
                      <Play size={20} color="#000" />
                      <Text style={styles.modalActionText}>Watch Now</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.modalActionBtn}>
                      <Download size={20} color="#4D96FF" />
                      <Text style={styles.modalActionText}>Download</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.modalActionBtn}>
                      <Share2 size={20} color="#27AE60" />
                      <Text style={styles.modalActionText}>Share</Text>
                    </TouchableOpacity>
                  </View>

                  {selectedSermon.notes_url && (
                    <View style={styles.notesSection}>
                      <Text style={styles.notesTitle}>Sermon Notes</Text>
                      <View style={styles.notesCard}>
                        <Text style={styles.notesPlaceholder}>
                          Key Points:{'\n'}
                          {'\n'}1. Understanding your divine purpose{'\n'}
                          {'\n'}2. Walking in faith daily{'\n'}
                          {'\n'}3. Kingdom principles for life{'\n'}
                          {'\n'}4. Application for the week
                        </Text>
                      </View>
                      <TouchableOpacity style={styles.downloadNotesBtn}>
                        <Download size={18} color="#000" />
                        <Text style={styles.downloadNotesText}>Download Notes (PDF)</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  list: {
    padding: 20,
    paddingBottom: 100,
  },
  featuredSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  featuredCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  featuredThumbnail: {
    height: 180,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  playOverlay: {
    position: 'absolute',
  },
  liveBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  featuredInfo: {
    padding: 16,
  },
  featuredSeries: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  featuredPreacher: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  sermonCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  thumbnail: {
    width: 100,
    height: 100,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  sermonOverlay: {
    position: 'absolute',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    fontSize: 10,
    color: '#FFF',
  },
  sermonInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  seriesName: {
    fontSize: 11,
    color: '#FFD700',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  sermonTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  sermonMeta: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: '#666',
  },
  sermonActions: {
    justifyContent: 'center',
    paddingRight: 12,
    alignItems: 'flex-end',
  },
  notesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFD70020',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  notesText: {
    fontSize: 10,
    color: '#FFD700',
    fontWeight: '600',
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
    maxHeight: '85%',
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
  modalSermon: {
    marginBottom: 20,
  },
  modalSeries: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  modalSermonTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  modalPreacher: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  modalDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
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
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  notesSection: {
    marginTop: 8,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  notesCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  notesPlaceholder: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  downloadNotesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 16,
  },
  downloadNotesText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
});
