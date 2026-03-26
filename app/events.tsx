import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  Modal, Alert, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Clock, Users, Plus } from 'lucide-react-native';
import { getEvents, registerForEvent, unregisterFromEvent } from '@/lib/services';
import type { Event as EventType } from '@/types/database';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function EventsScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<EventType[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventType | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadEvents = useCallback(async () => {
    try {
      const data = await getEvents({ upcoming: true });
      setEvents(data);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEvents();
  };

  const handleRegister = async (eventId: string, isRegistered: boolean) => {
    try {
      if (isRegistered) {
        await unregisterFromEvent(eventId);
        Alert.alert('Success', 'You have unregistered from this event');
      } else {
        await registerForEvent(eventId);
        Alert.alert('Success', 'You have registered for this event!');
      }
      loadEvents();
    } catch (error) {
      Alert.alert('Error', 'Failed to update registration');
    }
  };
  
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      service: '#FFD700',
      fellowship: '#4D96FF',
      youth: '#9B59B6',
      ministry: '#27AE60',
      special: '#E74C3C',
    };
    return colors[category] || '#666';
  };

  const renderEvent = ({ item }: { item: EventType }) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => {
        setSelectedEvent(item);
        setShowModal(true);
      }}
    >
      <View style={[styles.eventDate, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
        <Text style={[styles.eventDateText, { color: getCategoryColor(item.category) }]}>
          {new Date(item.date).getDate()}
        </Text>
        <Text style={styles.eventMonth}>
          {MONTHS[new Date(item.date).getMonth()].substring(0, 3)}
        </Text>
      </View>
      
      <View style={styles.eventInfo}>
        <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
          <Text style={[styles.categoryText, { color: getCategoryColor(item.category) }]}>
            {item.category}
          </Text>
        </View>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventDesc} numberOfLines={1}>{item.description}</Text>
        <View style={styles.eventMeta}>
          <View style={styles.metaItem}>
            <Clock size={12} color="#666" />
            <Text style={styles.metaText}>{item.start_time}</Text>
          </View>
          <View style={styles.metaItem}>
            <MapPin size={12} color="#666" />
            <Text style={styles.metaText}>{item.location}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.registerBtn, item.is_registered && styles.registeredBtn]}
        onPress={() => handleRegister(item.id, item.is_registered || false)}
      >
        <Text style={[styles.registerText, item.is_registered && styles.registeredText]}>
          {item.is_registered ? 'Registered' : 'Register'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Events</Text>
        <Text style={styles.pageSubtitle}>Upcoming events and activities</Text>
      </View>

      <View style={styles.calendar}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity onPress={prevMonth}>
            <ChevronLeft size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.calendarTitle}>
            {MONTHS[currentMonth]} {currentYear}
          </Text>
          <TouchableOpacity onPress={nextMonth}>
            <ChevronRight size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.daysHeader}>
          {DAYS.map((day) => (
            <Text key={day} style={styles.dayText}>{day}</Text>
          ))}
        </View>
        
        <View style={styles.daysGrid}>
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.dayCell} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const hasEvent = events.some(e => new Date(e.date).getDate() === day);
            return (
              <View key={day} style={[styles.dayCell, hasEvent && styles.dayCellEvent]}>
                <Text style={[styles.dayNumber, hasEvent && styles.dayNumberEvent]}>{day}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEvent}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={() => (
            <Text style={styles.listTitle}>Upcoming Events</Text>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No upcoming events</Text>
            </View>
          }
        />
      )}

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedEvent && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Event Details</Text>
                  <TouchableOpacity onPress={() => setShowModal(false)}>
                    <Text style={styles.closeBtn}>Close</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.modalCategory, { backgroundColor: getCategoryColor(selectedEvent.category) + '20' }]}>
                  <Text style={[styles.modalCategoryText, { color: getCategoryColor(selectedEvent.category) }]}>
                    {selectedEvent.category.toUpperCase()}
                  </Text>
                </View>

                <Text style={styles.modalEventTitle}>{selectedEvent.title}</Text>
                <Text style={styles.modalDesc}>{selectedEvent.description}</Text>

                <View style={styles.modalDetails}>
                  <View style={styles.modalDetail}>
                    <Calendar size={18} color="#FFD700" />
                    <Text style={styles.modalDetailText}>{selectedEvent.date}</Text>
                  </View>
                  <View style={styles.modalDetail}>
                    <Clock size={18} color="#FFD700" />
                    <Text style={styles.modalDetailText}>{selectedEvent.start_time}</Text>
                  </View>
                  <View style={styles.modalDetail}>
                    <MapPin size={18} color="#FFD700" />
                    <Text style={styles.modalDetailText}>{selectedEvent.location}</Text>
                  </View>
                  <View style={styles.modalDetail}>
                    <Users size={18} color="#FFD700" />
                    <Text style={styles.modalDetailText}>{selectedEvent.registrations_count || 0} attending</Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={[styles.modalRegisterBtn, selectedEvent.is_registered && styles.modalRegisteredBtn]}
                  onPress={() => handleRegister(selectedEvent.id, selectedEvent.is_registered || false)}
                >
                  <Text style={[styles.modalRegisterText, selectedEvent.is_registered && styles.modalRegisteredText]}>
                    {selectedEvent.is_registered ? '✓ You are Registered' : 'Register for Event'}
                  </Text>
                </TouchableOpacity>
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
    padding: 40,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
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
  calendar: {
    backgroundColor: '#FFF',
    margin: 16,
    borderRadius: 16,
    padding: 16,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  daysHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCellEvent: {
    backgroundColor: '#FFD70020',
    borderRadius: 8,
  },
  dayNumber: {
    fontSize: 14,
    color: '#333',
  },
  dayNumberEvent: {
    fontWeight: 'bold',
    color: '#FFD700',
  },
  list: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 100,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  eventCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  eventDate: {
    width: 50,
    height: 60,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  eventDateText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  eventMonth: {
    fontSize: 10,
    color: '#666',
  },
  eventInfo: {
    flex: 1,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  eventDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  eventMeta: {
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
  registerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFD700',
  },
  registeredBtn: {
    backgroundColor: '#27AE60',
  },
  registerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  registeredText: {
    color: '#FFF',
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
  modalCategory: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 12,
  },
  modalCategoryText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalEventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  modalDesc: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  modalDetails: {
    marginTop: 24,
    gap: 16,
  },
  modalDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalDetailText: {
    fontSize: 14,
    color: '#333',
  },
  modalRegisterBtn: {
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  modalRegisteredBtn: {
    backgroundColor: '#27AE60',
  },
  modalRegisterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  modalRegisteredText: {
    color: '#FFF',
  },
});
