import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, ScrollView, Animated } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ChevronLeft, Users, ShieldCheck, MessageCircle, UserPlus, CheckCircle2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const GROUPS_DATA: any = {
  '1': { name: 'Couples', icon: '💑', color: '#FF6B6B', description: 'Strengthening marriages and relationships through faith-based fellowship and mentorship.', lead: 'Pastor John & Mary Doe' },
  '2': { name: 'Sunday School', icon: '🏫', color: '#4D96FF', description: 'Foundations for our children to grow in the knowledge and love of Christ.', lead: 'Sis. Grace Thompson' },
  '3': { name: 'Men', icon: '👔', color: '#2B2B2B', description: 'Empowering men of God to lead their families and communities with integrity.', lead: 'Elder Mark Wilson' },
  '4': { name: 'Ladies', icon: '👗', color: '#FF74B1', description: 'Nurturing women of faith through study, prayer, and mutual support.', lead: 'Deaconess Sarah Miller' },
  '5': { name: 'Young Adults', icon: '⚡', color: '#6BCB77', description: 'Fellowship and growth for the next generation of church leaders.', lead: 'Min. David Smith' },
  '6': { name: 'Choir', icon: '🎵', color: '#47B5FF', description: 'Praise and worship through song, excellence in musical ministry.', lead: 'Dir. Angela Wright' },
  '7': { name: 'Media', icon: '📸', color: '#84DFFF', description: 'Spreading the word through digital channels, photography, and video.', lead: 'Bro. Steve Jobs' },
  '8': { name: 'Sound', icon: '🔊', color: '#1B1B1B', description: 'Ensuring the word is heard clearly through professional audio management.', lead: 'Bro. Audio King' },
};

export default function GroupDetails() {
  const { id } = useLocalSearchParams();
  const group = GROUPS_DATA[id as string] || GROUPS_DATA['1'];
  const [applied, setApplied] = useState(false);

  const handleApply = () => {
    setApplied(true);
    // In a real app, this would call Supabase to create a membership record
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: group.color }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ChevronLeft size={28} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <View style={styles.iconCircle}>
              <Text style={styles.headerIcon}>{group.icon}</Text>
            </View>
            <Text style={styles.groupName}>{group.name}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this Department</Text>
            <Text style={styles.description}>{group.description}</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Users size={20} color={group.color} />
              <View>
                <Text style={styles.infoLabel}>Department Lead</Text>
                <Text style={styles.infoValue}>{group.lead}</Text>
              </View>
            </View>
          </View>

          <View style={styles.features}>
            <View style={styles.featureItem}>
              <ShieldCheck size={18} color="#666" />
              <Text style={styles.featureText}>Safe & Spiritual Environment</Text>
            </View>
            <View style={styles.featureItem}>
              <MessageCircle size={18} color="#666" />
              <Text style={styles.featureText}>Exclusive Department Fellowship</Text>
            </View>
          </View>

          <View style={styles.actionContainer}>
            {!applied ? (
              <TouchableOpacity style={[styles.applyBtn, { backgroundColor: group.color }]} onPress={handleApply}>
                <UserPlus size={20} color="#FFF" />
                <Text style={styles.applyBtnText}>Apply to Join</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.appliedBanner}>
                <CheckCircle2 size={24} color="#2ECC71" />
                <View>
                  <Text style={styles.appliedText}>Application Sent!</Text>
                  <Text style={styles.appliedSubtext}>The lead will review your request soon.</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 60,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  headerIcon: {
    fontSize: 48,
  },
  groupName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
  },
  infoRow: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  features: {
    gap: 12,
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#6B7280',
  },
  actionContainer: {
    marginTop: 10,
  },
  applyBtn: {
    height: 60,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  applyBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  appliedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#F0FFF4',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C6F6D5',
  },
  appliedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#276749',
  },
  appliedSubtext: {
    fontSize: 14,
    color: '#2F855A',
  },
});
