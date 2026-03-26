import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Play, MapPin, Clock, ExternalLink, Bell, Share2 } from 'lucide-react-native';
import { CHURCH } from '@/constants/church';

const { width } = Dimensions.get('window');

export default function LiveScreen() {
  const insets = useSafeAreaInsets();
  const isLive = true;

  return (
    <View style={styles.container}>
      <View style={styles.player}>
        {isLive ? (
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        ) : (
          <View style={styles.offlineState}>
            <Play size={48} color="#FFD700" />
            <Text style={styles.offlineText}>No Live Service</Text>
            <Text style={styles.offlineSubtext}>Join us on Sunday at 10:00 AM</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{CHURCH.name}</Text>
            <Text style={styles.subtitle}>Sunday Service</Text>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn}>
              <Bell size={20} color="#333" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Share2 size={20} color="#333" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.serviceInfo}>
          <View style={styles.infoRow}>
            <Clock size={18} color="#FFD700" />
            <Text style={styles.infoText}>{CHURCH.serviceTimes[0].time}</Text>
          </View>
          <View style={styles.infoRow}>
            <MapPin size={18} color="#9CA3AF" />
            <Text style={styles.infoText}>{CHURCH.location.address}, {CHURCH.location.city}</Text>
          </View>
        </View>

        <View style={styles.socialSection}>
          <Text style={styles.socialTitle}>Follow Us</Text>
          <View style={styles.socialLinks}>
            <TouchableOpacity style={styles.socialBtn}>
              <Text style={styles.socialIcon}>YT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn}>
              <Text style={styles.socialIcon}>X</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn}>
              <Text style={styles.socialIcon}>IG</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn}>
              <Text style={styles.socialIcon}>FB</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  player: {
    width: '100%',
    aspectRatio: 16/9,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'red',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  liveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  offlineState: {
    alignItems: 'center',
    gap: 12,
  },
  offlineText: {
    color: '#666',
    fontSize: 18,
    fontWeight: '600',
  },
  offlineSubtext: {
    color: '#999',
    fontSize: 14,
  },
  info: {
    flex: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceInfo: {
    marginTop: 24,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
  },
  socialSection: {
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  socialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialIcon: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
