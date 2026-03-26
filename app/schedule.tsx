import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  Modal, TextInput, ScrollView, Alert, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Calendar, Clock, Video, MapPin, Plus, Check } from 'lucide-react-native';
import { getMeetingRequests, createMeetingRequest, getMembers } from '@/lib/services';
import type { MeetingRequest as MeetingRequestType, Profile } from '@/types/database';

export default function ScheduleScreen() {
  const [showModal, setShowModal] = useState(false);
  const [selectedPastor, setSelectedPastor] = useState<Profile | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [meetings, setMeetings] = useState<MeetingRequestType[]>([]);
  const [pastors, setPastors] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [meetingsData, membersData] = await Promise.all([
        getMeetingRequests(),
        getMembers({ status: 'active' }),
      ]);
      setMeetings(meetingsData);
      setPastors(membersData.data.filter(m => m.role === 'pastor' || m.role === 'admin'));
    } catch (error) {
      console.error('Error loading schedule:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSubmit = async () => {
    if (!selectedPastor || !selectedDate || !reason) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    await createMeetingRequest({
      pastor_id: selectedPastor.id,
      requested_date: selectedDate,
      requested_time: selectedTime,
      reason,
    });
    setShowModal(false);
    setSelectedPastor(null);
    setSelectedDate('');
    setSelectedTime('');
    setReason('');
    loadData();
  };

  const dates = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    return date.toISOString().split('T')[0];
  });

  const handleSchedule = async () => {
    if (!selectedPastor || !selectedDate || !reason) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await createMeetingRequest({
        pastor_id: selectedPastor.id,
        requested_date: selectedDate,
        requested_time: selectedTime,
        reason,
      });
      Alert.alert('Success', 'Your meeting request has been submitted');
      setShowModal(false);
      setSelectedPastor(null);
      setSelectedDate('');
      setSelectedTime('');
      setReason('');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit request');
    }
  };

  const renderPastor = ({ item }: { item: Profile }) => (
    <TouchableOpacity 
      style={[styles.pastorCard, selectedPastor?.id === item.id && styles.pastorCardSelected]}
      onPress={() => {
        setSelectedPastor(item);
        setSelectedTime('');
      }}
    >
      <View style={[styles.pastorAvatar, selectedPastor?.id === item.id && styles.pastorAvatarSelected]}>
        <Text style={styles.pastorInitial}>{item.full_name?.charAt(0) || 'U'}</Text>
      </View>
      <Text style={styles.pastorName}>{item.full_name}</Text>
      <Text style={styles.pastorRole}>{item.role}</Text>
      {selectedPastor?.id === item.id && (
        <View style={styles.selectedCheck}>
          <Check size={14} color="#000" />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderMeeting = ({ item }: { item: MeetingRequestType }) => (
    <View style={styles.meetingCard}>
      <View style={styles.meetingHeader}>
        <View style={styles.meetingInfo}>
          <Text style={styles.meetingPastor}>{item.pastor?.full_name || 'Pastor'}</Text>
          <Text style={styles.meetingReason}>{item.reason}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          item.status === 'confirmed' && styles.statusConfirmed,
          item.status === 'pending' && styles.statusPending,
          item.status === 'completed' && styles.statusCompleted,
        ]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.meetingDetails}>
        <View style={styles.meetingDetail}>
          <Calendar size={14} color="#666" />
          <Text style={styles.meetingDetailText}>{item.requested_date}</Text>
        </View>
        <View style={styles.meetingDetail}>
          <Clock size={14} color="#666" />
          <Text style={styles.meetingDetailText}>{item.requested_time}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Schedule Meeting</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Schedule Meeting</Text>
        <Text style={styles.pageSubtitle}>Book time with pastors and leaders</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Meetings</Text>
            <TouchableOpacity style={styles.newBtn} onPress={() => setShowModal(true)}>
              <Plus size={16} color="#000" />
              <Text style={styles.newBtnText}>New</Text>
            </TouchableOpacity>
          </View>
          
          {meetings.length === 0 ? (
            <View style={styles.emptyState}>
              <Calendar size={40} color="#CCC" />
              <Text style={styles.emptyTitle}>No meetings scheduled</Text>
              <Text style={styles.emptySubtitle}>Book a meeting with a pastor</Text>
            </View>
          ) : (
            <FlatList
              data={meetings}
              renderItem={renderMeeting}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>
      </View>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule Meeting</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.closeBtn}>Cancel</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>Select Pastor/Leader</Text>
              <FlatList
                data={pastors}
                renderItem={renderPastor}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.pastorList}
              />

              {selectedPastor && (
                <>
                  <Text style={styles.modalLabel}>Select Date</Text>
                  <View style={styles.datesGrid}>
                    {dates.slice(0, 7).map((date) => (
                      <TouchableOpacity 
                        key={date}
                        style={[styles.dateBtn, selectedDate === date && styles.dateBtnSelected]}
                        onPress={() => setSelectedDate(date)}
                      >
                        <Text style={[styles.dateBtnText, selectedDate === date && styles.dateBtnTextSelected]}>
                          {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Select Time</Text>
                  <View style={styles.timesGrid}>
                    {['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'].map((time) => (
                      <TouchableOpacity 
                        key={time}
                        style={[styles.timeBtn, selectedTime === time && styles.timeBtnSelected]}
                        onPress={() => setSelectedTime(time)}
                      >
                        <Text style={[styles.timeBtnText, selectedTime === time && styles.timeBtnTextSelected]}>
                          {time}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Reason for Meeting</Text>
                  <TextInput 
                    style={styles.reasonInput}
                    placeholder="Briefly describe the purpose..."
                    value={reason}
                    onChangeText={setReason}
                    multiline
                    numberOfLines={3}
                  />
                </>
              )}

              <TouchableOpacity 
                style={[
                  styles.submitBtn,
                  (!selectedPastor || !selectedDate || !selectedTime || !reason) && styles.submitBtnDisabled
                ]}
                onPress={handleSchedule}
                disabled={!selectedPastor || !selectedDate || !selectedTime || !reason}
              >
                <Text style={styles.submitBtnText}>Request Meeting</Text>
              </TouchableOpacity>
            </ScrollView>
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
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  newBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFF',
    borderRadius: 12,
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
  meetingCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  meetingInfo: {
    flex: 1,
  },
  meetingPastor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  meetingReason: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusConfirmed: {
    backgroundColor: '#D1FAE5',
  },
  statusCompleted: {
    backgroundColor: '#E5E7EB',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#666',
    textTransform: 'uppercase',
  },
  meetingDetails: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  meetingDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meetingDetailText: {
    fontSize: 12,
    color: '#666',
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
    maxHeight: '90%',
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
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 16,
  },
  pastorList: {
    marginBottom: 8,
  },
  pastorCard: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginRight: 12,
    width: 100,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  pastorCardSelected: {
    borderColor: '#FFD700',
    backgroundColor: '#FFF9E6',
  },
  pastorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  pastorAvatarSelected: {
    backgroundColor: '#000',
  },
  pastorInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  pastorName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  pastorRole: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  selectedCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  dateBtnSelected: {
    backgroundColor: '#FFD700',
  },
  dateBtnText: {
    fontSize: 12,
    color: '#666',
  },
  dateBtnTextSelected: {
    color: '#000',
    fontWeight: 'bold',
  },
  timesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  timeBtnSelected: {
    backgroundColor: '#FFD700',
  },
  timeBtnText: {
    fontSize: 14,
    color: '#666',
  },
  timeBtnTextSelected: {
    color: '#000',
    fontWeight: 'bold',
  },
  reasonInput: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    fontSize: 14,
    height: 80,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  submitBtnDisabled: {
    backgroundColor: '#F3F4F6',
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
