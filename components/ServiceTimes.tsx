import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Clock, MapPin, Navigation } from 'lucide-react-native';
import { CHURCH } from '@/constants/church';

export default function ServiceTimes() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Service Times</Text>
      {CHURCH.serviceTimes.map((service, index) => (
        <View key={index} style={styles.serviceCard}>
          <View style={styles.dayBadge}>
            <Text style={styles.dayText}>{service.day}</Text>
          </View>
          <View style={styles.details}>
            <View style={styles.row}>
              <Clock size={16} color="#FFD700" />
              <Text style={styles.timeText}>{service.time}</Text>
            </View>
            <View style={styles.row}>
              <MapPin size={16} color="#9CA3AF" />
              <Text style={styles.locationText}>{CHURCH.location.address}</Text>
            </View>
          </View>
        </View>
      ))}
      
      <TouchableOpacity style={styles.directionsBtn}>
        <Navigation size={18} color="#FFD700" />
        <Text style={styles.directionsText}>Get Directions</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#F9FAFB',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dayBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 16,
    minWidth: 80,
    alignItems: 'center',
  },
  dayText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  details: {
    flex: 1,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  locationText: {
    fontSize: 14,
    color: '#6B7280',
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#1B1B1B',
    borderRadius: 12,
    marginTop: 8,
  },
  directionsText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
});
