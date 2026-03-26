import React from 'react';
import { StyleSheet, View, Text, ScrollView, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Cake, Sparkles } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const CELEBRANTS: { id: string; name: string; avatar: string }[] = [];

export default function BirthdayBanner() {
  if (CELEBRANTS.length === 0) return null;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFD700', '#FFA500']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <Cake size={20} color="#000" />
            <Text style={styles.title}>Today's Celebrants</Text>
          </View>
          <Sparkles size={16} color="#000" />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {CELEBRANTS.map((person) => (
            <View key={person.id} style={styles.personCard}>
              <Image source={{ uri: person.avatar }} style={styles.avatar} />
              <Text style={styles.name} numberOfLines={1}>{person.name}</Text>
            </View>
          ))}
        </ScrollView>
        
        <Text style={styles.footerText}>Wishing you God's abundant blessings!</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#FFA500',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  gradient: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scrollContent: {
    gap: 12,
    paddingVertical: 4,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 30,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    maxWidth: 120,
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: 'rgba(0,0,0,0.6)',
    marginTop: 12,
    textAlign: 'center',
  },
});
