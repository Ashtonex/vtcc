import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, View, Text, ImageBackground, TouchableOpacity, Dimensions, Linking 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, MapPin, Clock, Calendar, Play } from 'lucide-react-native';
import { CHURCH } from '@/constants/church';
import { getEvents } from '@/lib/services';

const heroImg = CHURCH.heroImage;

const { width } = Dimensions.get('window');

export default function ChurchHero() {
  const insets = useSafeAreaInsets();
  const [nextEvent, setNextEvent] = useState<{ title: string; day: string; time: string } | null>(null);

  useEffect(() => {
    loadNextEvent();
  }, []);

  const loadNextEvent = async () => {
    try {
      const events = await getEvents({ upcoming: true, limit: 1 });
      if (events.length > 0) {
        const event = events[0];
        const date = new Date(event.date);
        setNextEvent({
          title: event.title,
          day: date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
          time: event.start_time || '10:00 AM',
        });
      }
    } catch (error) {
      console.log('Error loading events');
    }
  };

  const openMaps = () => {
    Linking.openURL('https://maps.google.com/?q=Victoria+Tabernacle+City+Church+Harare');
  };

  const openLive = () => {
    if (CHURCH.liveStreamUrl) {
      Linking.openURL(CHURCH.liveStreamUrl);
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={heroImg}
        style={styles.background}
        imageStyle={!heroImg ? styles.placeholderBg : undefined}
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
          style={styles.gradient}
        >
          <View style={[styles.content, { marginTop: insets.top + 40 }]}>
            <Text style={styles.tagline}>{CHURCH.tagline}</Text>
            <Text style={styles.churchName}>{CHURCH.name}</Text>
            <View style={styles.divider} />
            <Text style={styles.bishopName}>{CHURCH.bishop}</Text>
            
            <Text style={styles.description}>
              {CHURCH.vision}
            </Text>

            {nextEvent && (
              <TouchableOpacity style={styles.eventCard}>
                <Calendar size={16} color="#FFD700" />
                <View style={styles.eventInfo}>
                  <Text style={styles.eventLabel}>Next Service</Text>
                  <Text style={styles.eventTitle}>{nextEvent.title}</Text>
                  <Text style={styles.eventDetails}>{nextEvent.day} • {nextEvent.time}</Text>
                </View>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.locationRow} onPress={openMaps}>
              <MapPin size={14} color="#FFD700" />
              <Text style={styles.locationText}>
                {CHURCH.location.address}, {CHURCH.location.city}
              </Text>
            </TouchableOpacity>

            <View style={styles.serviceTimes}>
              {CHURCH.serviceTimes.map((service, i) => (
                <View key={i} style={styles.serviceItem}>
                  <Clock size={12} color="#FFD700" />
                  <Text style={styles.serviceDay}>{service.day}</Text>
                  <Text style={styles.serviceTime}>{service.time}</Text>
                </View>
              ))}
            </View>

            <View style={styles.buttonRow}>
              {CHURCH.isLive ? (
                <TouchableOpacity style={styles.liveButton} onPress={openLive}>
                  <Play size={16} color="#fff" fill="#fff" />
                  <Text style={styles.liveButtonText}>Watch Live</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.button}>
                  <Text style={styles.buttonText}>Get Started</Text>
                  <ChevronRight size={20} color="#fff" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 620,
    width: '100%',
  },
  background: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  placeholderBg: {
    backgroundColor: '#1B1B1B',
  },
  gradient: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    textAlign: 'center',
  },
  tagline: {
    color: '#FFD700',
    fontSize: 14,
    fontFamily: 'SpaceMono',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  churchName: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },
  divider: {
    height: 3,
    width: 60,
    backgroundColor: '#FFD700',
    marginVertical: 16,
  },
  bishopName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  description: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: width * 0.85,
    marginBottom: 20,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    width: width * 0.85,
  },
  eventInfo: {
    marginLeft: 12,
  },
  eventLabel: {
    fontSize: 11,
    color: '#FFD700',
    fontWeight: '600',
  },
  eventTitle: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  eventDetails: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  locationText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginLeft: 6,
  },
  serviceTimes: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 24,
  },
  serviceItem: {
    alignItems: 'center',
  },
  serviceDay: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  serviceTime: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  liveButton: {
    backgroundColor: 'rgba(255,0,0,0.9)',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
