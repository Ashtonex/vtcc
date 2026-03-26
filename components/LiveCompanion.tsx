import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Play, Maximize, X } from 'lucide-react-native';
import BibleReader from './BibleReader';

const { height } = Dimensions.get('window');

export default function LiveCompanion() {
  const [isLive, setIsLive] = useState(true);

  if (!isLive) return null;

  return (
    <View style={styles.container}>
      {/* Live Stream Section */}
      <View style={styles.streamSection}>
        <View style={styles.videoPlaceholder}>
          <Play size={48} color="rgba(255,255,255,0.5)" />
          <View style={styles.liveTag}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <View style={styles.streamInfo}>
          <Text style={styles.streamTitle}>Sunday Service - Living in Purpose</Text>
          <Text style={styles.streamMetadata}>Bishop T.E.C Manhanga • 1.2k watching</Text>
        </View>
      </View>

      {/* Bible Sidecar */}
      <View style={styles.bibleSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sermon Notes & Bible</Text>
          <TouchableOpacity onPress={() => setIsLive(false)}>
            <X size={20} color="#666" />
          </TouchableOpacity>
        </View>
        <BibleReader />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  streamSection: {
    height: height * 0.35,
    backgroundColor: '#111',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#222',
  },
  liveTag: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E74C3C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFF',
  },
  liveText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  streamInfo: {
    padding: 16,
    backgroundColor: '#1B1B1B',
  },
  streamTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  streamMetadata: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 4,
  },
  bibleSection: {
    flex: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});
